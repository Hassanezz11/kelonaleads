<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class EmailSequenceEnrollment extends Model
{
    protected $fillable = [
        'sequence_id',
        'prospect_id',
        'status',
        'current_step',
        'enrolled_at',
        'next_send_at',
        'completed_at',
        'replied_at',
    ];

    protected function casts(): array
    {
        return [
            'current_step' => 'integer',
            'enrolled_at' => 'datetime',
            'next_send_at' => 'datetime',
            'completed_at' => 'datetime',
            'replied_at' => 'datetime',
        ];
    }

    public function sequence()
    {
        return $this->belongsTo(EmailSequence::class, 'sequence_id');
    }

    public function prospect()
    {
        return $this->belongsTo(Prospect::class);
    }

    public function sends()
    {
        return $this->hasMany(EmailSend::class, 'enrollment_id');
    }

    public function scopeDueForSend(Builder $query): Builder
    {
        return $query->where('status', 'active')
            ->where(function (Builder $q) {
                $q->whereNull('next_send_at')->orWhere('next_send_at', '<=', now());
            });
    }
}
