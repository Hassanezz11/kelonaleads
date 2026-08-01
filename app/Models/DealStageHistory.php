<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DealStageHistory extends Model
{
    protected $fillable = [
        'deal_id',
        'from_stage_id',
        'to_stage_id',
        'amount',
        'user_id',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
        ];
    }

    public function deal()
    {
        return $this->belongsTo(Deal::class);
    }

    public function fromStage()
    {
        return $this->belongsTo(PipelineStage::class, 'from_stage_id');
    }

    public function toStage()
    {
        return $this->belongsTo(PipelineStage::class, 'to_stage_id');
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
