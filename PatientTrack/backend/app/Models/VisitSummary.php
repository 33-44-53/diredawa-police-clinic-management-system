<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class VisitSummary extends Model
{
    use HasFactory;

    protected $fillable = [
        'patient_id',
        'date',
        'serial_number',
        'diagnosis',
        'description'
    ];

    protected $casts = [
        'date' => 'date',
    ];

    /**
     * Get the patient that owns the visit summary.
     */
    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class);
    }
}
