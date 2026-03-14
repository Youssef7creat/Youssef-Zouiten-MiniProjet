<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\AcademicLevel;
use App\Models\AcademicYear;
use Illuminate\Http\Request;

class AcademicYearController extends Controller
{
    public function index(Request $request)
    {
        $query = AcademicYear::with('academicLevel.branch.department');
        
        if ($request->has('academic_level_id')) {
            $query->where('academic_level_id', $request->academic_level_id);
        }

        if ($request->user() && $request->user()->role === 'teacher' && $request->user()->teacher) {
            $teacherId = $request->user()->teacher->id;
            $query->whereHas('modules', function ($q) use ($teacherId) {
                $q->where('teacher_id', $teacherId);
            });
        }

        return $query->get()->map(function ($year) {
            $year->full_label = $year->full_label;
            return $year;
        });
    }

    public function show(AcademicYear $academicYear)
    {
        $academicYear->load('academicLevel.branch.department');
        $academicYear->full_label = $academicYear->full_label;
        return $academicYear;
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name'              => 'required|in:L1,L2,L3,M1,M2',
            'academic_level_id' => 'required|exists:academic_levels,id',
        ]);

        // Validate year is compatible with level
        $level = AcademicLevel::findOrFail($validated['academic_level_id']);
        $allowed = $level->getAvailableYears();
        if (!in_array($validated['name'], $allowed)) {
            return response()->json([
                'message' => "L'année {$validated['name']} n'est pas compatible avec le niveau {$level->name}. Années autorisées : " . implode(', ', $allowed),
            ], 422);
        }

        return AcademicYear::create($validated);
    }

    public function update(Request $request, AcademicYear $academicYear)
    {
        $validated = $request->validate([
            'name'              => 'required|in:L1,L2,L3,M1,M2',
            'academic_level_id' => 'required|exists:academic_levels,id',
        ]);

        $level = AcademicLevel::findOrFail($validated['academic_level_id']);
        $allowed = $level->getAvailableYears();
        if (!in_array($validated['name'], $allowed)) {
            return response()->json([
                'message' => "L'année {$validated['name']} n'est pas compatible avec le niveau {$level->name}.",
            ], 422);
        }

        $academicYear->update($validated);
        return $academicYear;
    }

    public function destroy(AcademicYear $academicYear)
    {
        $academicYear->delete();
        return response()->noContent();
    }
}
