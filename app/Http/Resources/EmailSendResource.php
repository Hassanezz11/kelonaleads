<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EmailSendResource extends JsonResource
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
            'subject' => $this->subject,
            'status' => $this->status,
            'sent_at' => $this->sent_at,
            'opened_at' => $this->opened_at,
            'first_clicked_at' => $this->first_clicked_at,
            'replied_at' => $this->replied_at,
            'click_count' => $this->whenCounted('clicks'),
            'prospect' => $this->whenLoaded('prospect', fn () => $this->prospect ? [
                'id' => $this->prospect->id,
                'full_name' => $this->prospect->full_name,
                'email' => $this->prospect->email,
            ] : null),
            'created_at' => $this->created_at,
        ];
    }
}
