<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CompanyResource extends JsonResource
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
            'name' => $this->name,
            'website' => $this->website,
            'sector' => $this->sector,
            'size' => $this->size,
            'city' => $this->city,
            'country' => $this->country,
            'linkedin_url' => $this->linkedin_url,
            'custom_attributes' => $this->custom_attributes,
            'contacts_count' => $this->whenCounted('prospects'),
            'deals_count' => $this->whenCounted('deals'),
            'open_pipeline_total' => $this->when(
                $this->relationLoaded('deals'),
                fn () => (float) $this->deals->where('status', 'open')->sum('amount')
            ),
            'contacts' => ProspectResource::collection($this->whenLoaded('prospects')),
            'deals' => DealResource::collection($this->whenLoaded('deals')),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
