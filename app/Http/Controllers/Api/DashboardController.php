<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ActivityResource;
use App\Models\Activity;
use App\Models\Prospect;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $base = Prospect::query()->visibleTo($user);

        $now = Carbon::now();
        $thisWeekStart = $now->copy()->subDays(7);
        $lastWeekStart = $now->copy()->subDays(14);

        $totalLeads = (clone $base)->count();
        $leadsThisWeek = (clone $base)->where('created_at', '>=', $thisWeekStart)->count();
        $leadsLastWeek = (clone $base)->whereBetween('created_at', [$lastWeekStart, $thisWeekStart])->count();

        // "Qualified" is score-based rather than tied to a single pipeline stage,
        // since a prospect can be a strong match before reaching negotiation/client.
        $qualifiedProspects = (clone $base)->where('score', '>=', 60)->count();
        $avgScore = (float) (clone $base)->avg('score');

        $convertedThisWeek = (clone $base)->where('stage', 'client')->where('created_at', '>=', $thisWeekStart)->count();
        $convertedLastWeek = (clone $base)->where('stage', 'client')->whereBetween('created_at', [$lastWeekStart, $thisWeekStart])->count();

        $conversionRateThisWeek = $leadsThisWeek > 0 ? ($convertedThisWeek / $leadsThisWeek) * 100 : 0;
        $conversionRateLastWeek = $leadsLastWeek > 0 ? ($convertedLastWeek / $leadsLastWeek) * 100 : 0;

        return response()->json([
            'metrics' => [
                'total_leads' => [
                    'value' => $totalLeads,
                    'change_percent' => $this->percentChange($leadsLastWeek, $leadsThisWeek),
                ],
                'qualified_prospects' => [
                    'value' => $qualifiedProspects,
                ],
                'avg_score' => [
                    'value' => round($avgScore, 1),
                ],
                'conversion_rate' => [
                    'value' => round($conversionRateThisWeek, 1),
                    'change_percent' => $this->percentChange($conversionRateLastWeek, $conversionRateThisWeek),
                ],
            ],
            'lead_velocity' => $this->leadVelocity($base, $now),
            'source_breakdown' => $this->sourceBreakdown($base),
            'recent_activity' => ActivityResource::collection(
                Activity::query()
                    ->whereHas('prospect', fn ($q) => $q->visibleTo($user))
                    ->with(['prospect:id,first_name,last_name,company_name', 'user:id,name'])
                    ->latest()
                    ->limit(10)
                    ->get()
            ),
        ]);
    }

    private function leadVelocity($base, Carbon $now): array
    {
        $start = $now->copy()->subDays(29)->startOfDay();

        $counts = (clone $base)
            ->where('created_at', '>=', $start)
            ->selectRaw('DATE(created_at) as date, COUNT(*) as count')
            ->groupBy('date')
            ->pluck('count', 'date');

        $series = [];
        for ($day = $start->copy(); $day->lte($now); $day->addDay()) {
            $key = $day->toDateString();
            $series[] = ['date' => $key, 'count' => (int) ($counts[$key] ?? 0)];
        }

        return $series;
    }

    private function sourceBreakdown($base): array
    {
        return (clone $base)
            ->select('source', DB::raw('COUNT(*) as count'))
            ->groupBy('source')
            ->orderByDesc('count')
            ->get()
            ->map(fn ($row) => ['source' => $row->source, 'count' => (int) $row->count])
            ->all();
    }

    private function percentChange(float $previous, float $current): float
    {
        if ($previous <= 0) {
            return $current > 0 ? 100.0 : 0.0;
        }

        return round((($current - $previous) / $previous) * 100, 1);
    }
}
