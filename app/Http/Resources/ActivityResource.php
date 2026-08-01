<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ActivityResource extends JsonResource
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
            'prospect_id' => $this->prospect_id,
            'type' => $this->type,
            'description' => $this->description,
            'prospect' => $this->whenLoaded('prospect', fn () => [
                'id' => $this->prospect->id,
                'first_name' => $this->prospect->first_name,
                'last_name' => $this->prospect->last_name,
                'company_name' => $this->prospect->company_name,
            ]),
            'user' => $this->whenLoaded('user', fn () => $this->user->name),
            'created_at' => $this->created_at,
        ];
    }
}
