<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Grade;
use App\Models\Student;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class GradeController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Grade::with(['student', 'module']);

        if ($request->has('student_id')) $query->where('student_id', $request->student_id);
        if ($request->has('module_id'))  $query->where('module_id', $request->module_id);
        if ($request->has('semester'))   $query->where('semester', $request->semester);
        
        if ($request->has('academic_year_id')) {
            $query->whereHas('student', function ($q) use ($request) {
                $q->where('academic_year_id', $request->academic_year_id);
            });
        }

        if ($request->user() && $request->user()->role === 'teacher' && $request->user()->teacher) {
            $query->whereHas('module', function ($q) use ($request) {
                $q->where('teacher_id', $request->user()->teacher->id);
            });
        }

        if ($request->user() && $request->user()->role === 'student' && $request->user()->student) {
            $query->where('student_id', $request->user()->student->id);
        }

        $grades = $query->orderBy('created_at', 'desc')->paginate(20);
        return response()->json($grades);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'student_id' => 'required|exists:students,id',
            'module_id'  => 'required|exists:modules,id',
            'exam_type'  => 'required|string|max:50',
            'grade'      => 'required|numeric|min:0|max:20',
            'semester'   => 'required|in:S1,S2,S3,S4,S5,S6',
        ]);

        if ($request->user() && $request->user()->role === 'teacher' && $request->user()->teacher) {
            $module = \App\Models\Module::find($data['module_id']);
            if ($module && $module->teacher_id !== $request->user()->teacher->id) {
                return response()->json(['message' => 'Non autorisé à noter ce module.'], 403);
            }
        }

        $grade = Grade::create($data);
        return response()->json($grade->load(['student', 'module']), 201);
    }

    public function show(Grade $grade): JsonResponse
    {
        return response()->json($grade->load(['student', 'module']));
    }

    public function update(Request $request, Grade $grade): JsonResponse
    {
        $data = $request->validate([
            'exam_type' => 'sometimes|string|max:50',
            'grade'     => 'sometimes|numeric|min:0|max:20',
            'semester'  => 'sometimes|in:S1,S2,S3,S4,S5,S6',
        ]);

        if ($request->user() && $request->user()->role === 'teacher' && $request->user()->teacher) {
            if ($grade->module->teacher_id !== $request->user()->teacher->id) {
                return response()->json(['message' => 'Non autorisé à modifier cette note.'], 403);
            }
        }

        $grade->update($data);
        return response()->json($grade->load(['student', 'module']));
    }

    public function destroy(Request $request, Grade $grade): JsonResponse
    {
        if ($request->user() && $request->user()->role === 'teacher' && $request->user()->teacher) {
            if ($grade->module->teacher_id !== $request->user()->teacher->id) {
                return response()->json(['message' => 'Non autorisé à supprimer cette note.'], 403);
            }
        }

        $grade->delete();
        return response()->json(['message' => 'Note supprimée avec succès.']);
    }

    public function averageByStudent(Student $student): JsonResponse
    {
        $grades = Grade::where('student_id', $student->id)->with('module')->get();

        $byModule = $grades->groupBy('module_id')->map(function ($moduleGrades) {
            $module = $moduleGrades->first()->module;
            $avg    = $moduleGrades->avg('grade');
            return [
                'module'  => $module->title,
                'code'    => $module->code,
                'coefficient' => $module->coefficient,
                'average' => round($avg, 2),
                'grades'  => $moduleGrades,
            ];
        })->values();

        $totalPoints = 0;
        $totalCoeff  = 0;
        foreach ($byModule as $item) {
            $totalPoints += $item['average'] * $item['coefficient'];
            $totalCoeff  += $item['coefficient'];
        }

        $generalAverage = $totalCoeff > 0 ? round($totalPoints / $totalCoeff, 2) : null;

        return response()->json([
            'student'         => $student->load('academicYear'),
            'modules'         => $byModule,
            'general_average' => $generalAverage,
        ]);
    }
}
