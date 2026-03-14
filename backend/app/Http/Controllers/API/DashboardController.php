<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\AcademicYear;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\Module;
use App\Models\Document;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        if ($user->isAdmin()) {
            return $this->adminDashboard();
        } elseif ($user->isTeacher()) {
            return $this->teacherDashboard($user);
        } else {
            return $this->studentDashboard($user);
        }
    }

    private function adminDashboard(): JsonResponse
    {
        return response()->json([
            'role' => 'admin',
            'stats' => [
                'students'  => Student::count(),
                'teachers'  => Teacher::count(),
                'classes'   => AcademicYear::count(),
                'modules'   => Module::count(),
                'documents' => Document::count(),
            ],
            'recent_students' => Student::with('academicYear')->latest()->take(5)->get(),
            'recent_documents' => Document::with(['module', 'teacher'])->latest()->take(5)->get(),
        ]);
    }

    private function teacherDashboard($user): JsonResponse
    {
        $teacher = $user->teacher()->with(['modules.academicYear', 'schedules.academicYear', 'schedules.module'])->first();

        return response()->json([
            'role'    => 'teacher',
            'teacher' => $teacher,
            'stats'   => [
                'modules'   => $teacher?->modules->count() ?? 0,
                'documents' => Document::where('teacher_id', $teacher?->id)->count(),
                'schedules' => $teacher?->schedules->count() ?? 0,
            ],
        ]);
    }

    private function studentDashboard($user): JsonResponse
    {
        $student = $user->student()->with([
            'academicYear',
            'grades.module',
            'academicYear.schedules.module',
            'academicYear.schedules.teacher',
        ])->first();

        $avgGrade = null;
        if ($student && $student->grades->isNotEmpty()) {
            $totalPoints = 0;
            $totalCoeff  = 0;
            foreach ($student->grades->groupBy('module_id') as $moduleGrades) {
                $module = $moduleGrades->first()->module;
                if ($module) {
                    $avg = $moduleGrades->avg('grade');
                    $totalPoints += $avg * $module->coefficient;
                    $totalCoeff  += $module->coefficient;
                }
            }
            $avgGrade = $totalCoeff > 0 ? round($totalPoints / $totalCoeff, 2) : null;
        }

        return response()->json([
            'role'      => 'student',
            'student'   => $student,
            'avg_grade' => $avgGrade,
            'stats'     => [
                'grades'     => $student?->grades->count() ?? 0,
                'modules'    => $student?->academicYear?->modules->count() ?? 0,
                'schedules'  => $student?->academicYear?->schedules->count() ?? 0,
                'documents'  => $student?->academicYear
                    ? \App\Models\Document::whereHas('module', fn($q) => $q->where('academic_year_id', $student->academicYear->id))->count()
                    : 0,
            ],
        ]);

    }
}
