<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LabResult extends Model
{
    use HasFactory;

    protected $fillable = [
        'patient_id',
        'lab_id',
        'specimen_type',
        'collection_date_time',
        'requested_by',
        'department',
        'received_in_lab',
        'clinical_history',
        'tests',
        'general_comments',
        'test_done_by',
        'result_reviewed_by'
    ];

    protected $casts = [
        'tests' => 'array',
    ];

    /**
     * Get the patient that owns the lab result.
     */
    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class);
    }
}
