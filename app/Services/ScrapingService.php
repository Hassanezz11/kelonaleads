<?php

namespace App\Services;

use App\Models\Activity;
use App\Models\Company;
use App\Models\Prospect;
use App\Models\User;

/**
 * Finds businesses via SerpApi's Google Maps engine (see
 * SerpApiMapsService) matching a search query, and turns each into a
 * Company + a placeholder Prospect.
 *
 * Google Maps returns business-level data only — no named contact or
 * email — so the resulting Prospect represents "this business, not yet
 * a specific person there" (gdpr_consent is always false for these: no
 * consent was obtained, since nobody has been contacted yet).
 */
class ScrapingService
{
    public function __construct(
        private readonly SerpApiMapsService $places,
        private readonly DuplicateDetectionService $duplicates,
    ) {
    }

    /**
     * @return array{companies_created: int, prospects_created: int, skipped_duplicates: int, results: array}
     */
    public function run(array $config, User $user): array
    {
        $query = trim((string) ($config['query'] ?? ''));
        $location = trim((string) ($config['location'] ?? '')) ?: null;
        $maxResults = (int) ($config['max_results'] ?? 20);

        if ($query === '') {
            throw new \InvalidArgumentException('A search query is required.');
        }

        $places = $this->places->textSearch($query, $location, $maxResults);

        $existingCompanies = Company::query()->visibleTo($user)->get();
        $existingProspects = Prospect::query()->visibleTo($user)->get();

        $companiesCreated = 0;
        $prospectsCreated = 0;
        $skipped = 0;
        $results = [];

        foreach ($places as $place) {
            if ($place['place_id'] && $this->findByPlaceId($existingCompanies, $place['place_id'])) {
                $skipped++;

                continue;
            }

            $companyMatches = $this->duplicates->matchCompanies($existingCompanies, [
                'name' => $place['name'],
                'website' => $place['website'],
            ]);

            $company = $companyMatches->first();

            if (! $company) {
                [$city, $country] = $this->splitAddress($place['address']);

                $company = Company::create([
                    'uuid' => (string) \Illuminate\Support\Str::uuid(),
                    'user_id' => $user->id,
                    'name' => $place['name'],
                    'website' => $place['website'],
                    'city' => $city,
                    'country' => $country,
                    'custom_attributes' => [
                        'serpapi_place_id' => $place['place_id'],
                        'address' => $place['address'],
                        'phone' => $place['phone'],
                        'category' => $place['types'][0] ?? null,
                        'rating' => $place['rating'],
                    ],
                ]);
                $existingCompanies->push($company);
                $companiesCreated++;
            }

            $prospectCandidate = [
                'first_name' => $place['name'],
                'last_name' => '',
                'phone' => $place['phone'],
            ];

            if ($this->duplicates->match($existingProspects, $prospectCandidate)->isNotEmpty()) {
                $skipped++;
                $results[] = ['name' => $place['name'], 'status' => 'duplicate'];

                continue;
            }

            $prospect = Prospect::create([
                'uuid' => (string) \Illuminate\Support\Str::uuid(),
                'user_id' => $user->id,
                'company_id' => $company->id,
                'first_name' => $place['name'],
                'last_name' => '',
                'phone' => $place['phone'],
                'company_name' => $place['name'],
                'company_website' => $place['website'],
                'source' => 'scraped',
                'stage' => 'lead',
                'score' => 20,
                'gdpr_consent' => false,
                'custom_attributes' => [
                    'serpapi_place_id' => $place['place_id'],
                    'address' => $place['address'],
                    'category' => $place['types'][0] ?? null,
                    'rating' => $place['rating'],
                ],
            ]);
            $existingProspects->push($prospect);

            Activity::create([
                'prospect_id' => $prospect->id,
                'user_id' => $user->id,
                'type' => 'import',
                'description' => "Found via SerpApi Google Maps search for \"{$query}\".",
            ]);

            $prospectsCreated++;
            $results[] = ['name' => $place['name'], 'status' => 'created'];
        }

        return [
            'companies_created' => $companiesCreated,
            'prospects_created' => $prospectsCreated,
            'skipped_duplicates' => $skipped,
            'results' => $results,
        ];
    }

    private function findByPlaceId($companies, string $placeId): ?Company
    {
        return $companies->first(fn (Company $c) => ($c->custom_attributes['serpapi_place_id'] ?? null) === $placeId);
    }

    /**
     * @return array{0: ?string, 1: ?string} [city, country]
     */
    private function splitAddress(?string $address): array
    {
        if (! $address) {
            return [null, null];
        }

        $parts = array_map('trim', explode(',', $address));
        $country = count($parts) > 0 ? end($parts) : null;
        $city = count($parts) > 1 ? $parts[count($parts) - 2] : null;

        return [$city, $country];
    }
}
