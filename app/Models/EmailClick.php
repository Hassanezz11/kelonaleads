<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class EmailClick extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'email_send_id',
        'url',
        'clicked_at',
    ];

    protected function casts(): array
    {
        return [
            'clicked_at' => 'datetime',
        ];
    }

    public function send()
    {
        return $this->belongsTo(EmailSend::class, 'email_send_id');
    }
}
