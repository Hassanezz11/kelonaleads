<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EmailSequenceResource extends JsonResource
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
            'name' => $this->name,
            'is_active' => $this->is_active,
            'steps' => $this->whenLoaded('steps', fn () => $this->steps->map(fn ($step) => [
                'id' => $step->id,
                'step_order' => $step->step_order,
                'delay_days' => $step->delay_days,
                'template_id' => $step->template_id,
                'template_name' => $step->template?->name,
                'use_ai_generation' => $step->use_ai_generation,
                'tone' => $step->tone,
            ])),
            'stats' => $this->when($this->relationLoaded('enrollments'), fn () => [
                'enrolled' => $this->enrollments->count(),
                'active' => $this->enrollments->where('status', 'active')->count(),
                'replied' => $this->enrollments->where('status', 'replied')->count(),
                'completed' => $this->enrollments->where('status', 'completed')->count(),
            ]),
            'created_at' => $this->created_at,
        ];
    }
}
