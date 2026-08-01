<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\ScrapingService;
use Illuminate\Http\Request;

class ScrapingController extends Controller
{
    public function run(Request $request, ScrapingService $scraper)
    {
        $data = $request->validate([
            'query' => ['required', 'string', 'max:255'],
            'location' => ['nullable', 'string', 'max:255'],
            'max_results' => ['nullable', 'integer', 'min:1', 'max:20'],
        ]);

        if (! config('services.serpapi.api_key')) {
            return response()->json([
                'message' => 'SERPAPI_API_KEY is not configured. Add it to .env to enable prospect scraping.',
            ], 422);
        }

        try {
            $summary = $scraper->run($data, $request->user());
        } catch (\InvalidArgumentException $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        } catch (\RuntimeException $e) {
            return response()->json(['message' => $e->getMessage()], 502);
        }

        return response()->json($summary);
    }
}
