<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\PipelineResource;
use App\Models\Pipeline;
use App\Models\PipelineStage;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PipelineController extends Controller
{
    private const DEFAULT_STAGES = [
        ['name' => 'Prospect', 'win_probability' => 10, 'color' => 'blue'],
        ['name' => 'Devis', 'win_probability' => 35, 'color' => 'amber'],
        ['name' => 'Négociation', 'win_probability' => 60, 'color' => 'amber'],
        ['name' => 'Gagnée', 'win_probability' => 100, 'color' => 'green', 'is_won' => true],
        ['name' => 'Perdue', 'win_probability' => 0, 'color' => 'red', 'is_lost' => true],
    ];

    public function index(Request $request)
    {
        $pipelines = Pipeline::query()->visibleTo($request->user())
            ->with(['stages' => fn ($q) => $q->withCount('deals')])
            ->orderByDesc('is_default')
            ->orderBy('name')
            ->get();

        if ($pipelines->isEmpty()) {
            $pipelines = collect([$this->createWithDefaultStages($request->user(), 'Sales Pipeline', true)]);
        }

        return PipelineResource::collection($pipelines);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
        ]);

        $pipeline = $this->createWithDefaultStages($request->user(), $data['name'], false);

        return (new PipelineResource($pipeline))->response()->setStatusCode(201);
    }

    public function update(Request $request, Pipeline $pipeline)
    {
        $this->authorizePipeline($request, $pipeline);

        $data = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
        ]);

        $pipeline->update($data);

        return new PipelineResource($pipeline->load('stages'));
    }

    public function destroy(Request $request, Pipeline $pipeline)
    {
        $this->authorizePipeline($request, $pipeline);

        if ($pipeline->deals()->exists()) {
            return response()->json(['message' => 'Cannot delete a pipeline that still has deals.'], 422);
        }

        $pipeline->delete();

        return response()->json(['message' => 'Pipeline deleted.']);
    }

    public function storeStage(Request $request, Pipeline $pipeline)
    {
        $this->authorizePipeline($request, $pipeline);

        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'win_probability' => ['required', 'integer', 'min:0', 'max:100'],
            'color' => ['nullable', 'string', 'max:20'],
            'is_won' => ['nullable', 'boolean'],
            'is_lost' => ['nullable', 'boolean'],
        ]);

        $stage = $pipeline->stages()->create([
            ...$data,
            'position' => ($pipeline->stages()->max('position') ?? -1) + 1,
        ]);

        return response()->json(['data' => $stage]);
    }

    public function updateStage(Request $request, Pipeline $pipeline, PipelineStage $stage)
    {
        $this->authorizePipeline($request, $pipeline);
        abort_if($stage->pipeline_id !== $pipeline->id, 404);

        $data = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'win_probability' => ['sometimes', 'integer', 'min:0', 'max:100'],
            'color' => ['nullable', 'string', 'max:20'],
            'is_won' => ['nullable', 'boolean'],
            'is_lost' => ['nullable', 'boolean'],
        ]);

        $stage->update($data);

        return response()->json(['data' => $stage]);
    }

    public function destroyStage(Request $request, Pipeline $pipeline, PipelineStage $stage)
    {
        $this->authorizePipeline($request, $pipeline);
        abort_if($stage->pipeline_id !== $pipeline->id, 404);

        if ($stage->deals()->exists()) {
            return response()->json(['message' => 'Cannot delete a stage that still has deals.'], 422);
        }

        $stage->delete();

        return response()->json(['message' => 'Stage deleted.']);
    }

    public function reorderStages(Request $request, Pipeline $pipeline)
    {
        $this->authorizePipeline($request, $pipeline);

        $data = $request->validate([
            'stage_ids' => ['required', 'array'],
            'stage_ids.*' => ['integer', 'exists:pipeline_stages,id'],
        ]);

        DB::transaction(function () use ($data, $pipeline) {
            foreach ($data['stage_ids'] as $position => $stageId) {
                PipelineStage::query()
                    ->where('id', $stageId)
                    ->where('pipeline_id', $pipeline->id)
                    ->update(['position' => $position]);
            }
        });

        return new PipelineResource($pipeline->load('stages'));
    }

    private function createWithDefaultStages($user, string $name, bool $isDefault): Pipeline
    {
        $pipeline = Pipeline::create([
            'user_id' => $user->id,
            'name' => $name,
            'is_default' => $isDefault,
        ]);

        foreach (self::DEFAULT_STAGES as $position => $stage) {
            $pipeline->stages()->create([...$stage, 'position' => $position]);
        }

        return $pipeline->load('stages');
    }

    private function authorizePipeline(Request $request, Pipeline $pipeline): void
    {
        abort_unless(!$request->user()->isReadOnly() && ($request->user()->canViewAllData() || $pipeline->user_id === $request->user()->id), 403);
    }
}
