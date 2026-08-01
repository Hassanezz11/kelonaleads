<?php

namespace App\Services;

use App\Models\Company;
use App\Models\Prospect;
use Illuminate\Support\Collection;

class DuplicateDetectionService
{
    private const NAME_SIMILARITY_THRESHOLD = 85.0;

    /**
     * Find prospects in $existing that look like the same contact as $candidate,
     * matching on exact email, normalized phone, or fuzzy full-name similarity.
     *
     * @param  Collection<int, Prospect>  $existing
     * @return Collection<int, Prospect>
     */
    public function match(Collection $existing, array $candidate): Collection
    {
        $email = isset($candidate['email']) && $candidate['email'] !== null
            ? strtolower(trim($candidate['email']))
            : null;
        $phone = isset($candidate['phone']) && $candidate['phone'] !== null
            ? preg_replace('/\D+/', '', $candidate['phone'])
            : null;
        $fullName = trim(($candidate['first_name'] ?? '').' '.($candidate['last_name'] ?? ''));

        return $existing->filter(function (Prospect $prospect) use ($email, $phone, $fullName) {
            if ($email && $prospect->email && strtolower($prospect->email) === $email) {
                return true;
            }

            if ($phone && $prospect->phone) {
                $prospectPhone = preg_replace('/\D+/', '', $prospect->phone);
                if ($prospectPhone !== '' && $prospectPhone === $phone) {
                    return true;
                }
            }

            if ($fullName !== '' && $prospect->full_name !== '') {
                similar_text(strtolower($fullName), strtolower($prospect->full_name), $percent);
                if ($percent >= self::NAME_SIMILARITY_THRESHOLD) {
                    return true;
                }
            }

            return false;
        })->values();
    }

    /**
     * Find companies in $existing that look like the same organization as $candidate,
     * matching on normalized website domain or fuzzy name similarity.
     *
     * @param  Collection<int, Company>  $existing
     * @return Collection<int, Company>
     */
    public function matchCompanies(Collection $existing, array $candidate): Collection
    {
        $domain = $this->normalizeDomain($candidate['website'] ?? null);
        $name = trim((string) ($candidate['name'] ?? ''));

        return $existing->filter(function (Company $company) use ($domain, $name) {
            if ($domain && $this->normalizeDomain($company->website) === $domain) {
                return true;
            }

            if ($name !== '' && $company->name !== '') {
                similar_text(strtolower($name), strtolower($company->name), $percent);
                if ($percent >= self::NAME_SIMILARITY_THRESHOLD) {
                    return true;
                }
            }

            return false;
        })->values();
    }

    private function normalizeDomain(?string $url): ?string
    {
        if (! $url) {
            return null;
        }

        $host = parse_url(str_contains($url, '://') ? $url : "https://{$url}", PHP_URL_HOST) ?: $url;

        return strtolower(preg_replace('/^www\./', '', trim($host)));
    }
}
