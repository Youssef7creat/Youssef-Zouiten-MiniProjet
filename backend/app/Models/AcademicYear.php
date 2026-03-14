<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AcademicYear extends Model
{
    use HasFactory;

    protected $fillable = ['name', 'academic_level_id'];

    public function academicLevel()
    {
        return $this->belongsTo(AcademicLevel::class);
    }

    public function students()
    {
        return $this->hasMany(Student::class);
    }

    public function modules()
    {
        return $this->hasMany(Module::class);
    }

    public function schedules()
    {
        return $this->hasMany(Schedule::class);
    }

    /**
     * Get the full hierarchy label: Dept > Branch > Level > Year
     */
    public function getFullLabelAttribute(): string
    {
        $level = $this->academicLevel;
        $branch = $level?->branch;
        $dept = $branch?->department;
        return implode(' › ', array_filter([
            $dept?->name, $branch?->name, $level?->name, $this->name
        ]));
    }
}
