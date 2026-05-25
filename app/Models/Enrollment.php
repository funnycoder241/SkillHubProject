<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Enrollment extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'course_id',
        'price_paid',
        'completed_at',
    ];

    protected $casts = [
        'completed_at' => 'datetime',
    ];

    // Relationships
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function course(): BelongsTo
    {
        return $this->belongsTo(Course::class);
    }

    public function progress(): HasMany
    {
        return $this->hasMany(Progress::class);
    }

    // Appended custom attributes
    protected $appends = ['progress_percent'];

    public function getProgressPercentAttribute(): float
    {
        $totalLessons = $this->course ? $this->course->lessons()->count() : 0;
        if ($totalLessons === 0) {
            return 0.0;
        }

        $completedLessons = $this->progress()->count();
        return round(($completedLessons / $totalLessons) * 100, 1);
    }
}
