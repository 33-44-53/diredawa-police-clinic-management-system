<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Patient extends Model
{
    use HasFactory;

    protected $fillable = [
        'medical_record_no',
        'name',
        'sex',
        'age',
        'designation',
        'address',
        'region',
        'subcity',
        'kebele',
        'phone_number',
        'ketena',
        'house_number',
        'faculty',
        'date_of_registration',
        'email'
    ];

    protected $casts = [
        'age' => 'integer',
        'date_of_registration' => 'datetime',
    ];

    protected $appends = ['medicalRecordNo', 'phoneNumber'];

    public function getMedicalRecordNoAttribute()
    {
        return $this->attributes['medical_record_no'] ?? null;
    }

    public function getPhoneNumberAttribute()
    {
        return $this->attributes['phone_number'] ?? null;
    }

    /**
     * Get the visit summaries for the patient.
     */
    public function visitSummaries(): HasMany
    {
        return $this->hasMany(VisitSummary::class);
    }

    /**
     * Get the lab results for the patient.
     */
    public function labResults(): HasMany
    {
        return $this->hasMany(LabResult::class);
    }
}
