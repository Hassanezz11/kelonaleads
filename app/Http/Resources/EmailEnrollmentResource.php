<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EmailEnrollmentResource extends JsonResource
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
            'status' => $this->status,
            'current_step' => $this->current_step,
            'enrolled_at' => $this->enrolled_at,
            'next_send_at' => $this->next_send_at,
            'replied_at' => $this->replied_at,
            'prospect' => $this->whenLoaded('prospect', fn () => [
                'id' => $this->prospect->id,
                'full_name' => $this->prospect->full_name,
                'email' => $this->prospect->email,
            ]),
        ];
    }
}
