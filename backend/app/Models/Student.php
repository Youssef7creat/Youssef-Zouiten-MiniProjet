<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Student extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id', 'matricule', 'first_name', 'last_name',
        'date_of_birth', 'phone', 'address', 'academic_year_id',
        'department_id', 'branch_id'
    ];

    protected $casts = [
        'date_of_birth' => 'date',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function department()
    {
        return $this->belongsTo(Department::class);
    }

    public function branch()
    {
        return $this->belongsTo(Branch::class);
    }

    public function academicYear()
    {
        return $this->belongsTo(AcademicYear::class);
    }

    public function grades()
    {
        return $this->hasMany(Grade::class);
    }

    public function getFullNameAttribute(): string
    {
        return $this->first_name . ' ' . $this->last_name;
    }

    public function getAverageGradeAttribute(): ?float
    {
        if ($this->grades->isEmpty()) return null;

        $totalPoints = 0;
        $totalCoeff = 0;

        foreach ($this->grades->groupBy('module_id') as $moduleGrades) {
            $module = Module::find($moduleGrades->first()->module_id);
            if ($module) {
                $avg = $moduleGrades->avg('grade');
                $totalPoints += $avg * $module->coefficient;
                $totalCoeff += $module->coefficient;
            }
        }

        return $totalCoeff > 0 ? round($totalPoints / $totalCoeff, 2) : null;
    }
}
