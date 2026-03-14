<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\AcademicLevel;
use Illuminate\Http\Request;

class AcademicLevelController extends Controller
{
    public function index(Request $request)
    {
        $query = AcademicLevel::with('branch.department', 'academicYears');
        if ($request->has('branch_id')) {
            $query->where('branch_id', $request->branch_id);
        }

        if ($request->user() && $request->user()->role === 'teacher' && $request->user()->teacher) {
            $teacherId = $request->user()->teacher->id;
            $query->whereHas('academicYears.modules', function ($q) use ($teacherId) {
                $q->where('teacher_id', $teacherId);
            });
        }

        return $query->get();
    }

    public function show(AcademicLevel $academicLevel)
    {
        return $academicLevel->load('branch.department', 'academicYears');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name'      => 'required|in:Licence,Master',
            'branch_id' => 'required|exists:branches,id',
        ]);
        return AcademicLevel::create($validated);
    }

    public function update(Request $request, AcademicLevel $academicLevel)
    {
        $validated = $request->validate([
            'name'      => 'required|in:Licence,Master',
            'branch_id' => 'required|exists:branches,id',
        ]);
        $academicLevel->update($validated);
        return $academicLevel;
    }

    public function destroy(AcademicLevel $academicLevel)
    {
        $academicLevel->delete();
        return response()->noContent();
    }

    public function years(Request $request, AcademicLevel $academicLevel)
    {
        $query = $academicLevel->academicYears();

        if ($request->user() && $request->user()->role === 'teacher' && $request->user()->teacher) {
            $teacherId = $request->user()->teacher->id;
            $query->whereHas('modules', function ($q) use ($teacherId) {
                $q->where('teacher_id', $teacherId);
            });
        }

        return $query->get();
    }
}
