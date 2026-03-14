<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Branch;
use Illuminate\Http\Request;

class BranchController extends Controller
{
    public function index(Request $request)
    {
        $query = Branch::with('department', 'academicLevels');
        if ($request->has('department_id')) {
            $query->where('department_id', $request->department_id);
        }

        if ($request->user() && $request->user()->role === 'teacher' && $request->user()->teacher) {
            $teacherId = $request->user()->teacher->id;
            $query->whereHas('academicLevels.academicYears.modules', function ($q) use ($teacherId) {
                $q->where('teacher_id', $teacherId);
            });
        }

        return $query->get();
    }

    public function show(Branch $branch)
    {
        return $branch->load('department', 'academicLevels.academicYears');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name'          => 'required|string|max:255',
            'code'          => 'nullable|string|max:20',
            'department_id' => 'required|exists:departments,id',
        ]);
        return Branch::create($validated);
    }

    public function update(Request $request, Branch $branch)
    {
        $validated = $request->validate([
            'name'          => 'required|string|max:255',
            'code'          => 'nullable|string|max:20',
            'department_id' => 'required|exists:departments,id',
        ]);
        $branch->update($validated);
        return $branch;
    }

    public function destroy(Branch $branch)
    {
        $branch->delete();
        return response()->noContent();
    }

    public function levels(Request $request, Branch $branch)
    {
        $query = $branch->academicLevels();

        if ($request->user() && $request->user()->role === 'teacher' && $request->user()->teacher) {
            $teacherId = $request->user()->teacher->id;
            $query->whereHas('academicYears.modules', function ($q) use ($teacherId) {
                $q->where('teacher_id', $teacherId);
            });
        }

        return $query->get();
    }
}
