<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AcademicLevel extends Model
{
    use HasFactory;

    protected $fillable = ['name', 'branch_id'];

    public function branch()
    {
        return $this->belongsTo(Branch::class);
    }

    public function academicYears()
    {
        return $this->hasMany(AcademicYear::class);
    }

    /**
     * Get valid year names for this level.
     */
    public function getAvailableYears(): array
    {
        return $this->name === 'Licence' ? ['L1', 'L2', 'L3'] : ['M1', 'M2'];
    }
}
