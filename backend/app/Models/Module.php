<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Module extends Model
{
    use HasFactory;

    protected $fillable = [
        'title', 'code', 'coefficient', 'semester', 'teacher_id', 'academic_year_id'
    ];

    public function teacher()
    {
        return $this->belongsTo(Teacher::class);
    }

    public function academicYear()
    {
        return $this->belongsTo(AcademicYear::class);
    }

    public function grades()
    {
        return $this->hasMany(Grade::class);
    }

    public function documents()
    {
        return $this->hasMany(Document::class);
    }

    public function schedules()
    {
        return $this->hasMany(Schedule::class);
    }
}
