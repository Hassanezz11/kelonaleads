<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreProspectRequest;
use App\Http\Requests\UpdateProspectRequest;
use App\Http\Resources\ProspectResource;
use App\Models\Activity;
use App\Models\Prospect;
use App\Services\DuplicateDetectionService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use PhpOffice\PhpSpreadsheet\Cell\Coordinate;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;

class ProspectController extends Controller
{
    public function __construct(private readonly DuplicateDetectionService $duplicates)
    {
    }

    public function index(Request $request)
    {
        $this->authorize('viewAny', Prospect::class);

        $query = Prospect::query()->visibleTo($request->user())->with('tags');

        $query->search($request->string('q')->toString() ?: null);

        if ($request->filled('stage')) {
            $query->whereIn('stage', $this->toArray($request->input('stage')));
        }

        if ($request->filled('source')) {
            $query->whereIn('source', $this->toArray($request->input('source')));
        }

        if ($request->filled('gdpr_consent')) {
            $query->where('gdpr_consent', filter_var($request->input('gdpr_consent'), FILTER_VALIDATE_BOOLEAN));
        }

        $query->scoreBetween(
            $request->filled('score_min') ? (int) $request->input('score_min') : null,
            $request->filled('score_max') ? (int) $request->input('score_max') : null,
        );

        $sortBy = in_array($request->input('sort_by'), [
            'created_at', 'score', 'first_name', 'company_name', 'stage',
        ]) ? $request->input('sort_by') : 'created_at';
        $sortDir = $request->input('sort_dir') === 'asc' ? 'asc' : 'desc';

        $prospects = $query->orderBy($sortBy, $sortDir)
            ->paginate($request->integer('per_page', 25))
            ->withQueryString();

        return ProspectResource::collection($prospects);
    }

    public function store(StoreProspectRequest $request)
    {
        $data = $request->validated();
        unset($data['force'], $data['tags']);

        if (! $request->boolean('force')) {
            $existing = Prospect::query()->visibleTo($request->user())->get();
            $matches = $this->duplicates->match($existing, $data);

            if ($matches->isNotEmpty()) {
                return response()->json([
                    'message' => 'Possible duplicate contact(s) found.',
                    'duplicates' => ProspectResource::collection($matches),
                ], 409);
            }
        }

        $prospect = Prospect::create([
            ...$data,
            'user_id' => $request->user()->id,
        ]);

        if ($request->filled('tags')) {
            $prospect->syncTagNames($request->input('tags'));
        }

        Activity::create([
            'prospect_id' => $prospect->id,
            'user_id' => $request->user()->id,
            'type' => 'note',
            'description' => 'Prospect created.',
        ]);

        return (new ProspectResource($prospect))->response()->setStatusCode(201);
    }

    public function show(Request $request, Prospect $prospect)
    {
        $this->authorize('view', $prospect);

        return new ProspectResource($prospect->load(['activities.user', 'user', 'tags']));
    }

    public function update(UpdateProspectRequest $request, Prospect $prospect)
    {
        $originalStage = $prospect->stage;
        $data = $request->validated();
        unset($data['tags']);

        $prospect->update($data);

        if ($request->has('tags')) {
            $prospect->syncTagNames($request->input('tags', []));
        }

        if ($request->filled('stage') && $request->input('stage') !== $originalStage) {
            Activity::create([
                'prospect_id' => $prospect->id,
                'user_id' => $request->user()->id,
                'type' => 'stage_change',
                'description' => "Stage changed from {$originalStage} to {$prospect->stage}.",
            ]);
        }

        return new ProspectResource($prospect->load('tags'));
    }

    public function destroy(Request $request, Prospect $prospect)
    {
        $this->authorize('delete', $prospect);

        $prospect->delete();

        return response()->json(['message' => 'Prospect deleted.']);
    }

    public function bulkDestroy(Request $request)
    {
        $data = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer'],
        ]);

        $prospects = Prospect::query()->visibleTo($request->user())
            ->whereIn('id', $data['ids'])
            ->get();

        $prospects->each(fn (Prospect $prospect) => $this->authorize('delete', $prospect));

        Prospect::query()->whereIn('id', $prospects->pluck('id'))->delete();

        return response()->json(['message' => "{$prospects->count()} prospect(s) deleted."]);
    }

    public function bulkUpdateStage(Request $request)
    {
        $data = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer'],
            'stage' => ['required', 'in:'.implode(',', Prospect::STAGES)],
        ]);

        $prospects = Prospect::query()->visibleTo($request->user())
            ->whereIn('id', $data['ids'])
            ->get();

        $prospects->each(fn (Prospect $prospect) => $this->authorize('update', $prospect));

        DB::transaction(function () use ($prospects, $data, $request) {
            foreach ($prospects as $prospect) {
                if ($prospect->stage === $data['stage']) {
                    continue;
                }

                $originalStage = $prospect->stage;
                $prospect->update(['stage' => $data['stage']]);

                Activity::create([
                    'prospect_id' => $prospect->id,
                    'user_id' => $request->user()->id,
                    'type' => 'stage_change',
                    'description' => "Stage changed from {$originalStage} to {$data['stage']}.",
                ]);
            }
        });

        return response()->json(['message' => "{$prospects->count()} prospect(s) updated."]);
    }

    public function export(Request $request)
    {
        $this->authorize('viewAny', Prospect::class);

        $query = Prospect::query()->visibleTo($request->user());

        if ($request->filled('ids')) {
            $query->whereIn('id', $this->toArray($request->input('ids')));
        }

        $prospects = $query->orderBy('created_at', 'desc')->get();

        $columns = [
            'first_name', 'last_name', 'email', 'phone', 'job_title',
            'company_name', 'company_website', 'linkedin_url', 'source', 'score', 'stage',
            'gdpr_consent', 'created_at',
        ];

        $format = $request->input('format') === 'xlsx' ? 'xlsx' : 'csv';
        $filename = 'prospects-export-'.now()->format('Y-m-d');

        if ($format === 'xlsx') {
            return $this->exportXlsx($prospects, $columns, $filename);
        }

        return response()->streamDownload(function () use ($prospects, $columns) {
            $handle = fopen('php://output', 'w');
            fputcsv($handle, $columns);

            foreach ($prospects as $prospect) {
                fputcsv($handle, array_map(function ($column) use ($prospect) {
                    $value = $prospect->{$column};

                    return is_bool($value) ? ($value ? 'Yes' : 'No') : $value;
                }, $columns));
            }

            fclose($handle);
        }, "{$filename}.csv", [
            'Content-Type' => 'text/csv',
        ]);
    }

    private function exportXlsx($prospects, array $columns, string $filename)
    {
        $spreadsheet = new Spreadsheet();
        $sheet = $spreadsheet->getActiveSheet();

        foreach ($columns as $index => $column) {
            $cell = Coordinate::stringFromColumnIndex($index + 1).'1';
            $sheet->setCellValue($cell, ucwords(str_replace('_', ' ', $column)));
        }

        foreach ($prospects as $rowIndex => $prospect) {
            foreach ($columns as $colIndex => $column) {
                $value = $prospect->{$column};
                $cell = Coordinate::stringFromColumnIndex($colIndex + 1).($rowIndex + 2);
                $sheet->setCellValue($cell, is_bool($value) ? ($value ? 'Yes' : 'No') : (string) $value);
            }
        }

        return response()->streamDownload(function () use ($spreadsheet) {
            (new Xlsx($spreadsheet))->save('php://output');
        }, "{$filename}.xlsx", [
            'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        ]);
    }

    private function toArray(mixed $value): array
    {
        return is_array($value) ? $value : explode(',', (string) $value);
    }
}
