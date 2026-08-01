<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Activity;
use App\Models\Prospect;
use App\Services\DuplicateDetectionService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use PhpOffice\PhpSpreadsheet\IOFactory;

class ProspectImportController extends Controller
{
    private const IMPORTABLE_FIELDS = [
        'first_name', 'last_name', 'email', 'phone', 'job_title',
        'company_name', 'company_website', 'linkedin_url', 'source', 'score', 'stage', 'gdpr_consent', 'tags',
    ];

    private const FIELD_ALIASES = [
        'first_name' => ['first name', 'firstname', 'first'],
        'last_name' => ['last name', 'lastname', 'last', 'surname'],
        'email' => ['email address', 'e-mail'],
        'phone' => ['phone number', 'mobile', 'telephone'],
        'job_title' => ['title', 'position', 'role'],
        'company_name' => ['company', 'organization', 'organisation'],
        'company_website' => ['website', 'url', 'domain'],
        'linkedin_url' => ['linkedin', 'linkedin url', 'linkedin profile'],
        'source' => ['lead source'],
        'score' => ['lead score'],
        'stage' => ['lead stage', 'status'],
        'gdpr_consent' => ['consent', 'gdpr'],
        'tags' => ['tag', 'labels'],
    ];

    public function __construct(private readonly DuplicateDetectionService $duplicates)
    {
    }

    public function preview(Request $request)
    {
        $request->validate([
            'file' => ['required', 'file', 'mimes:csv,txt,xlsx,xls', 'max:10240'],
        ]);

        $file = $request->file('file');
        $extension = strtolower($file->getClientOriginalExtension()) === 'xlsx' || strtolower($file->getClientOriginalExtension()) === 'xls'
            ? strtolower($file->getClientOriginalExtension())
            : 'csv';

        $rows = $this->readRows($file->getRealPath(), $extension);

        if (empty($rows)) {
            throw ValidationException::withMessages(['file' => 'The file appears to be empty.']);
        }

        $headers = array_map('trim', $rows[0]);
        $sampleRows = array_slice($rows, 1, 5);

        $importId = (string) Str::uuid();
        $path = "imports/{$importId}.{$extension}";
        Storage::disk('local')->put($path, file_get_contents($file->getRealPath()));

        return response()->json([
            'import_id' => $importId,
            'headers' => $headers,
            'sample_rows' => $sampleRows,
            'suggested_mapping' => $this->suggestMapping($headers),
            'total_rows' => count($rows) - 1,
        ]);
    }

    public function import(Request $request)
    {
        $data = $request->validate([
            'import_id' => ['required', 'uuid'],
            'mapping' => ['required', 'array'],
            'mapping.*' => ['nullable', 'string', 'in:'.implode(',', self::IMPORTABLE_FIELDS)],
            'default_source' => ['nullable', 'in:'.implode(',', Prospect::SOURCES)],
        ]);

        $path = $this->resolveStoredPath($data['import_id']);

        if (! $path) {
            throw ValidationException::withMessages(['import_id' => 'Import session expired. Please re-upload the file.']);
        }

        $extension = pathinfo($path, PATHINFO_EXTENSION);
        $rows = $this->readRows(Storage::disk('local')->path($path), $extension);
        $headers = array_map('trim', $rows[0]);
        $dataRows = array_slice($rows, 1);

        $mapping = $data['mapping'];
        $imported = 0;
        $duplicatesSkipped = 0;
        $errors = [];

        $existing = Prospect::query()->visibleTo($request->user())->get();

        foreach ($dataRows as $index => $row) {
            $record = [];

            foreach ($headers as $columnIndex => $header) {
                $field = $mapping[$header] ?? null;

                if ($field) {
                    $record[$field] = trim((string) ($row[$columnIndex] ?? ''));
                }
            }

            if (empty($record['first_name']) && empty($record['last_name'])) {
                $errors[] = 'Row '.($index + 2).': missing first and last name.';

                continue;
            }

            if ($this->duplicates->match($existing, $record)->isNotEmpty()) {
                $duplicatesSkipped++;

                continue;
            }

            $prospect = Prospect::create([
                'user_id' => $request->user()->id,
                'first_name' => $record['first_name'] ?? '',
                'last_name' => $record['last_name'] ?? '',
                'email' => $record['email'] ?? null,
                'phone' => $record['phone'] ?? null,
                'job_title' => $record['job_title'] ?? null,
                'company_name' => $record['company_name'] ?? null,
                'company_website' => $record['company_website'] ?? null,
                'linkedin_url' => $record['linkedin_url'] ?? null,
                'source' => in_array($record['source'] ?? null, Prospect::SOURCES)
                    ? $record['source']
                    : ($data['default_source'] ?? 'import'),
                'score' => is_numeric($record['score'] ?? null) ? min(100, max(0, (int) $record['score'])) : 0,
                'stage' => in_array($record['stage'] ?? null, Prospect::STAGES)
                    ? $record['stage']
                    : 'lead',
                'gdpr_consent' => filter_var($record['gdpr_consent'] ?? false, FILTER_VALIDATE_BOOLEAN),
            ]);

            if (! empty($record['tags'])) {
                $prospect->syncTagNames(preg_split('/[,;]/', $record['tags']));
            }

            Activity::create([
                'prospect_id' => $prospect->id,
                'user_id' => $request->user()->id,
                'type' => 'import',
                'description' => 'Prospect imported into the system.',
            ]);

            $existing->push($prospect);
            $imported++;
        }

        Storage::disk('local')->delete($path);

        return response()->json([
            'imported' => $imported,
            'skipped' => count($errors),
            'duplicates_skipped' => $duplicatesSkipped,
            'errors' => $errors,
        ]);
    }

    private function resolveStoredPath(string $importId): ?string
    {
        foreach (['csv', 'xlsx', 'xls'] as $extension) {
            $path = "imports/{$importId}.{$extension}";

            if (Storage::disk('local')->exists($path)) {
                return $path;
            }
        }

        return null;
    }

    private function readRows(string $path, string $extension): array
    {
        if ($extension === 'xlsx' || $extension === 'xls') {
            return $this->readSpreadsheet($path);
        }

        return $this->readCsv($path);
    }

    private function readCsv(string $path): array
    {
        $rows = [];
        $handle = fopen($path, 'r');

        if ($handle === false) {
            return $rows;
        }

        while (($row = fgetcsv($handle)) !== false) {
            $rows[] = $row;
        }

        fclose($handle);

        return $rows;
    }

    private function readSpreadsheet(string $path): array
    {
        $spreadsheet = IOFactory::load($path);
        $sheet = $spreadsheet->getActiveSheet();

        $rows = [];

        foreach ($sheet->toArray(null, true, true, false) as $row) {
            if (array_filter($row, fn ($cell) => $cell !== null && $cell !== '')) {
                $rows[] = array_map(fn ($cell) => $cell === null ? '' : (string) $cell, $row);
            }
        }

        return $rows;
    }

    private function suggestMapping(array $headers): array
    {
        $mapping = [];

        foreach ($headers as $header) {
            $normalized = Str::of($header)->lower()->trim()->toString();
            $matched = null;

            foreach (self::IMPORTABLE_FIELDS as $field) {
                $fieldLabel = str_replace('_', ' ', $field);
                $aliases = array_merge([$fieldLabel, $field], self::FIELD_ALIASES[$field] ?? []);

                if (in_array($normalized, $aliases)) {
                    $matched = $field;

                    break;
                }
            }

            $mapping[$header] = $matched;
        }

        return $mapping;
    }
}
