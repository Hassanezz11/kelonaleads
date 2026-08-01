<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DealStageHistoryResource extends JsonResource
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
            'from_stage' => $this->whenLoaded('fromStage', fn () => $this->fromStage?->name),
            'to_stage' => $this->whenLoaded('toStage', fn () => $this->toStage->name),
            'amount' => (float) $this->amount,
            'user' => $this->whenLoaded('user', fn () => $this->user->name),
            'created_at' => $this->created_at,
        ];
    }
}
