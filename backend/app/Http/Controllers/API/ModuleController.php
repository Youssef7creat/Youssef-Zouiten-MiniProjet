<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Module;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ModuleController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Module::with(['teacher', 'academicYear.academicLevel.branch.department']);

        if ($request->has('search')) {
            $s = $request->search;
            $query->where(function ($q) use ($s) {
                $q->where('title', 'like', "%$s%")
                  ->orWhere('code', 'like', "%$s%");
            });
        }

        if ($request->has('academic_year_id')) $query->where('academic_year_id', $request->academic_year_id);
        
        if ($request->user() && $request->user()->role === 'teacher' && $request->user()->teacher) {
            $query->where('teacher_id', $request->user()->teacher->id);
        } elseif ($request->user() && $request->user()->role === 'student' && $request->user()->student) {
            $query->where('academic_year_id', $request->user()->student->academic_year_id);
        } else {
            if ($request->has('teacher_id')) $query->where('teacher_id', $request->teacher_id);
        }

        if ($request->has('semester'))         $query->where('semester', $request->semester);

        return response()->json($query->orderBy('title')->paginate(15));
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'title'            => 'required|string|max:150',
            'code'             => 'required|string|max:20|unique:modules,code',
            'coefficient'      => 'required|numeric|min:0.5|max:10',
            'semester'         => 'required|in:S1,S2,S3,S4,S5,S6',
            'teacher_id'       => 'nullable|exists:teachers,id',
            'academic_year_id' => 'nullable|exists:academic_years,id',
        ]);

        $module = Module::create($data);
        return response()->json($module->load(['teacher', 'academicYear.academicLevel.branch.department']), 201);
    }

    public function show(Module $module): JsonResponse
    {
        return response()->json($module->load(['teacher', 'academicYear.academicLevel.branch.department', 'grades', 'documents', 'schedules']));
    }

    public function update(Request $request, Module $module): JsonResponse
    {
        $data = $request->validate([
            'title'            => 'sometimes|string|max:150',
            'code'             => 'sometimes|string|max:20|unique:modules,code,' . $module->id,
            'coefficient'      => 'sometimes|numeric|min:0.5|max:10',
            'semester'         => 'sometimes|in:S1,S2,S3,S4,S5,S6',
            'teacher_id'       => 'sometimes|nullable|exists:teachers,id',
            'academic_year_id' => 'sometimes|nullable|exists:academic_years,id',
        ]);

        $module->update($data);
        return response()->json($module->load(['teacher', 'academicYear.academicLevel.branch.department']));
    }

    public function destroy(Module $module): JsonResponse
    {
        $module->delete();
        return response()->json(['message' => 'Module supprimé avec succès.']);
    }
}
