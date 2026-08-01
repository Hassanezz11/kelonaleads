<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class EmailSequenceStep extends Model
{
    protected $fillable = [
        'sequence_id',
        'step_order',
        'delay_days',
        'template_id',
        'use_ai_generation',
        'tone',
    ];

    protected function casts(): array
    {
        return [
            'step_order' => 'integer',
            'delay_days' => 'integer',
            'use_ai_generation' => 'boolean',
        ];
    }

    public function sequence()
    {
        return $this->belongsTo(EmailSequence::class, 'sequence_id');
    }

    public function template()
    {
        return $this->belongsTo(EmailTemplate::class, 'template_id');
    }
}
