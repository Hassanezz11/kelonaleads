<?php

namespace App\Services;

use App\Models\Prospect;

class EmailPersonalizationService
{
    /**
     * Replace {{placeholder}} tokens with prospect/company data.
     */
    public function render(string $content, Prospect $prospect): string
    {
        $replacements = [
            'first_name' => $prospect->first_name,
            'last_name' => $prospect->last_name,
            'full_name' => $prospect->full_name,
            'company' => $prospect->company_name ?? ($prospect->company?->name ?? ''),
            'company_name' => $prospect->company_name ?? ($prospect->company?->name ?? ''),
            'job_title' => $prospect->job_title ?? '',
            'poste' => $prospect->job_title ?? '',
            'entreprise' => $prospect->company_name ?? ($prospect->company?->name ?? ''),
            'nom' => $prospect->full_name,
        ];

        return preg_replace_callback('/\{\{\s*([a-zA-Z_]+)\s*\}\}/', function ($matches) use ($replacements) {
            $key = strtolower($matches[1]);

            return $replacements[$key] ?? $matches[0];
        }, $content);
    }
}
