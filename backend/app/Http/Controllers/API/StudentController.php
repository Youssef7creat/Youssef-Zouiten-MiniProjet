<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Student;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class StudentController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Student::with(['user', 'department', 'branch', 'academicYear.academicLevel']);

        if ($request->has('search')) {
            $s = $request->search;
            $query->where(function ($q) use ($s) {
                $q->where('first_name', 'like', "%$s%")
                  ->orWhere('last_name', 'like', "%$s%")
                  ->orWhere('matricule', 'like', "%$s%");
            });
        }

        if ($request->has('academic_year_id')) {
            $query->where('academic_year_id', $request->academic_year_id);
        }

        if ($request->user() && $request->user()->role === 'teacher' && $request->user()->teacher) {
            $teacherId = $request->user()->teacher->id;
            // Teacher can see students in any academic year where they teach a module
            $query->whereHas('academicYear.modules', function ($q) use ($teacherId) {
                $q->where('teacher_id', $teacherId);
            });
        }

        $students = $query->orderBy('last_name')->paginate(15);
        return response()->json($students);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'first_name'       => 'required|string|max:100',
            'last_name'        => 'required|string|max:100',
            'email'            => 'required|email|unique:users,email',
            'password'         => 'required|string|min:6',
            'matricule'        => 'required|string|unique:students,matricule',
            'date_of_birth'    => 'nullable|date',
            'phone'            => 'nullable|string|max:20',
            'address'          => 'nullable|string',
            'academic_year_id' => 'nullable|exists:academic_years,id',
            'department_id'    => 'nullable|exists:departments,id',
            'branch_id'        => 'nullable|exists:branches,id',
        ]);

        $user = User::create([
            'name'     => $data['first_name'] . ' ' . $data['last_name'],
            'email'    => $data['email'],
            'password' => Hash::make($data['password']),
            'role'     => 'student',
        ]);

        $student = Student::create([
            'user_id'          => $user->id,
            'matricule'        => $data['matricule'],
            'first_name'       => $data['first_name'],
            'last_name'        => $data['last_name'],
            'date_of_birth'    => $data['date_of_birth'] ?? null,
            'phone'            => $data['phone'] ?? null,
            'address'          => $data['address'] ?? null,
            'academic_year_id' => $data['academic_year_id'] ?? null,
            'department_id'    => $data['department_id'] ?? null,
            'branch_id'        => $data['branch_id'] ?? null,
        ]);

        return response()->json($student->load(['user', 'department', 'branch', 'academicYear.academicLevel']), 201);
    }

    public function show(Request $request, Student $student): JsonResponse
    {
        if ($request->user() && $request->user()->role === 'teacher' && $request->user()->teacher) {
            $teacherId = $request->user()->teacher->id;
            $hasAccess = \App\Models\Module::where('academic_year_id', $student->academic_year_id)
                ->where('teacher_id', $teacherId)
                ->exists();
            if (!$hasAccess) {
                return response()->json(['message' => 'Non autorisé.'], 403);
            }
        }
        return response()->json($student->load(['user', 'department', 'branch', 'academicYear.academicLevel', 'grades.module']));
    }

    public function update(Request $request, Student $student): JsonResponse
    {
        $data = $request->validate([
            'first_name'       => 'sometimes|string|max:100',
            'last_name'        => 'sometimes|string|max:100',
            'email'            => 'sometimes|email|unique:users,email,' . $student->user_id,
            'matricule'        => 'sometimes|string|unique:students,matricule,' . $student->id,
            'date_of_birth'    => 'sometimes|nullable|date',
            'phone'            => 'sometimes|nullable|string|max:20',
            'address'          => 'sometimes|nullable|string',
            'academic_year_id' => 'sometimes|nullable|exists:academic_years,id',
            'department_id'    => 'sometimes|nullable|exists:departments,id',
            'branch_id'        => 'sometimes|nullable|exists:branches,id',
        ]);

        if (isset($data['email'])) {
            $student->user->update(['email' => $data['email']]);
        }

        if (isset($data['first_name']) || isset($data['last_name'])) {
            $student->user->update(['name' => ($data['first_name'] ?? $student->first_name) . ' ' . ($data['last_name'] ?? $student->last_name)]);
        }

        $student->update($data);
        return response()->json($student->load(['user', 'department', 'branch', 'academicYear.academicLevel']));
    }

    public function destroy(Student $student): JsonResponse
    {
        $student->user()->delete();
        return response()->json(['message' => 'Étudiant supprimé avec succès.']);
    }
}
