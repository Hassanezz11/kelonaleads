<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class EmailSend extends Model
{
    protected $fillable = [
        'user_id',
        'enrollment_id',
        'sequence_step_id',
        'prospect_id',
        'template_id',
        'subject',
        'body_html',
        'status',
        'sent_at',
        'opened_at',
        'first_clicked_at',
        'replied_at',
    ];

    protected function casts(): array
    {
        return [
            'sent_at' => 'datetime',
            'opened_at' => 'datetime',
            'first_clicked_at' => 'datetime',
            'replied_at' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (EmailSend $send) {
            $send->tracking_token ??= (string) Str::uuid();
        });
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function enrollment()
    {
        return $this->belongsTo(EmailSequenceEnrollment::class, 'enrollment_id');
    }

    public function prospect()
    {
        return $this->belongsTo(Prospect::class);
    }

    public function template()
    {
        return $this->belongsTo(EmailTemplate::class, 'template_id');
    }

    public function clicks()
    {
        return $this->hasMany(EmailClick::class);
    }

    public function scopeVisibleTo(Builder $query, User $user): Builder
    {
        return $user->canViewAllData() ? $query : $query->where('user_id', $user->id);
    }
}
