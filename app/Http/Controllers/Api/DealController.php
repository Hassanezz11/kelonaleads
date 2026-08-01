<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreDealRequest;
use App\Http\Requests\UpdateDealRequest;
use App\Http\Resources\DealResource;
use App\Models\Activity;
use App\Models\Deal;
use App\Models\Pipeline;
use App\Models\PipelineStage;
use Illuminate\Http\Request;

class DealController extends Controller
{
    public function index(Request $request)
    {
        $this->authorize('viewAny', Deal::class);

        $query = Deal::query()->visibleTo($request->user())->with(['stage', 'prospect', 'company']);

        if ($request->filled('pipeline_id')) {
            $query->where('pipeline_id', $request->integer('pipeline_id'));
        }

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        if ($request->boolean('stale')) {
            $query->stale();
        }

        $deals = $query->orderByDesc('created_at')->get();

        return DealResource::collection($deals);
    }

    public function store(StoreDealRequest $request)
    {
        $data = $request->validated();
        $stage = PipelineStage::findOrFail($data['stage_id']);

        $deal = Deal::create([
            ...$data,
            'user_id' => $request->user()->id,
            'status' => $stage->is_won ? 'won' : ($stage->is_lost ? 'lost' : 'open'),
        ]);

        if ($deal->prospect_id) {
            Activity::create([
                'prospect_id' => $deal->prospect_id,
                'user_id' => $request->user()->id,
                'type' => 'note',
                'description' => "Deal \"{$deal->title}\" created.",
            ]);
        }

        return (new DealResource($deal->load(['stage', 'prospect', 'company'])))->response()->setStatusCode(201);
    }

    public function show(Request $request, Deal $deal)
    {
        $this->authorize('view', $deal);

        return new DealResource($deal->load(['stage', 'prospect', 'company', 'stageHistory.fromStage', 'stageHistory.toStage', 'stageHistory.user']));
    }

    public function update(UpdateDealRequest $request, Deal $deal)
    {
        $deal->update($request->validated());
        $deal->touchActivity();

        return new DealResource($deal->load(['stage', 'prospect', 'company']));
    }

    public function destroy(Request $request, Deal $deal)
    {
        $this->authorize('delete', $deal);

        $deal->delete();

        return response()->json(['message' => 'Deal deleted.']);
    }

    public function move(Request $request, Deal $deal)
    {
        $this->authorize('update', $deal);

        $data = $request->validate([
            'stage_id' => ['required', 'integer', 'exists:pipeline_stages,id'],
        ]);

        $stage = PipelineStage::where('pipeline_id', $deal->pipeline_id)->findOrFail($data['stage_id']);

        $deal->moveToStage($stage, $request->user());

        if ($deal->prospect_id) {
            Activity::create([
                'prospect_id' => $deal->prospect_id,
                'user_id' => $request->user()->id,
                'type' => 'stage_change',
                'description' => "Deal \"{$deal->title}\" moved to {$stage->name}.",
            ]);
        }

        return new DealResource($deal->load(['stage', 'prospect', 'company']));
    }

    public function forecast(Request $request)
    {
        $query = Deal::query()->visibleTo($request->user())->where('status', 'open')->with('stage');

        if ($request->filled('pipeline_id')) {
            $query->where('pipeline_id', $request->integer('pipeline_id'));
        }

        $openDeals = $query->get();

        $expected = $openDeals->sum(fn (Deal $deal) => $deal->amount * ($deal->stage->win_probability / 100));
        $bestCase = $openDeals->sum('amount');
        $worstCase = $openDeals->filter(fn (Deal $deal) => $deal->stage->win_probability >= 80)->sum('amount');

        return response()->json([
            'expected' => round((float) $expected, 2),
            'best_case' => round((float) $bestCase, 2),
            'worst_case' => round((float) $worstCase, 2),
            'open_count' => $openDeals->count(),
            'stale_count' => (clone $query)->stale()->count(),
        ]);
    }

    public function markStale(Request $request)
    {
        $deals = Deal::query()->visibleTo($request->user())->stale()->with(['stage', 'prospect', 'company'])->get();

        return DealResource::collection($deals);
    }
}
