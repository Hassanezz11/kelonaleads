<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;

/**
 * Searches Google Maps business listings via SerpApi's Google Maps engine
 * (see serpapi.com/google-maps-api). Location is folded into the free-text
 * query rather than passed as `ll` coordinates, since we only have a
 * free-text place name here, not lat/lng.
 */
class SerpApiMapsService
{
    private const ENDPOINT = 'https://serpapi.com/search';

    /**
     * @return array<int, array{
     *     place_id: ?string, name: ?string, address: ?string, phone: ?string,
     *     website: ?string, rating: ?float, types: array
     * }>
     */
    public function textSearch(string $query, ?string $location = null, int $maxResults = 20): array
    {
        $apiKey = config('services.serpapi.api_key');

        if (! $apiKey) {
            throw new \RuntimeException('SerpApi credentials are not configured.');
        }

        $searchTerm = $location ? "{$query} in {$location}" : $query;

        $response = Http::timeout(30)->get(self::ENDPOINT, [
            'engine' => 'google_maps',
            'type' => 'search',
            'q' => $searchTerm,
            'api_key' => $apiKey,
        ]);

        if ($response->failed()) {
            throw new \RuntimeException(
                'SerpApi request failed: '.($response->json('error') ?? $response->status())
            );
        }

        $results = $response->json('local_results', []);

        if (! is_array($results)) {
            return [];
        }

        return collect($results)
            ->take($maxResults)
            ->filter(fn ($item) => is_array($item))
            ->map(fn (array $item) => $this->mapResult($item))
            ->filter(fn (array $item) => $item['name'] !== null)
            ->values()
            ->all();
    }

    private function mapResult(array $item): array
    {
        return [
            'place_id' => $item['place_id'] ?? null,
            'name' => $item['title'] ?? null,
            'address' => $item['address'] ?? null,
            'phone' => $item['phone'] ?? null,
            'website' => $item['website'] ?? null,
            'rating' => $item['rating'] ?? null,
            'types' => array_values(array_filter([$item['type'] ?? null])),
        ];
    }
}
