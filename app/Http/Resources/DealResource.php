<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DealResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'uuid' => $this->uuid,
            'title' => $this->title,
            'amount' => (float) $this->amount,
            'currency' => $this->currency,
            'expected_close_date' => $this->expected_close_date,
            'status' => $this->status,
            'closed_at' => $this->closed_at,
            'last_activity_at' => $this->last_activity_at,
            'is_stale' => $this->status === 'open'
                && ($this->last_activity_at === null || $this->last_activity_at->lt(now()->subDays(14))),
            'pipeline_id' => $this->pipeline_id,
            'stage' => $this->whenLoaded('stage', fn () => [
                'id' => $this->stage->id,
                'name' => $this->stage->name,
                'color' => $this->stage->color,
                'win_probability' => $this->stage->win_probability,
                'is_won' => $this->stage->is_won,
                'is_lost' => $this->stage->is_lost,
            ]),
            'prospect' => $this->whenLoaded('prospect', fn () => $this->prospect ? [
                'id' => $this->prospect->id,
                'full_name' => $this->prospect->full_name,
                'email' => $this->prospect->email,
            ] : null),
            'company' => $this->whenLoaded('company', fn () => $this->company ? [
                'id' => $this->company->id,
                'name' => $this->company->name,
            ] : null),
            'stage_history' => DealStageHistoryResource::collection($this->whenLoaded('stageHistory')),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
