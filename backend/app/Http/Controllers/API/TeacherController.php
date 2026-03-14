<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Teacher;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class TeacherController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Teacher::with(['user', 'department']);

        if ($request->has('search')) {
            $s = $request->search;
            $query->where(function ($q) use ($s) {
                $q->where('first_name', 'like', "%$s%")
                  ->orWhere('last_name', 'like', "%$s%")
                  ->orWhere('specialty', 'like', "%$s%");
            });
        }

        return response()->json($query->orderBy('last_name')->paginate(15));
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'first_name' => 'required|string|max:100',
            'last_name'  => 'required|string|max:100',
            'email'      => 'required|email|unique:users,email',
            'password'   => 'required|string|min:6',
            'specialty'     => 'required|string|max:150',
            'phone'         => 'nullable|string|max:20',
            'department_id' => 'nullable|exists:departments,id',
        ]);

        $user = User::create([
            'name'     => $data['first_name'] . ' ' . $data['last_name'],
            'email'    => $data['email'],
            'password' => Hash::make($data['password']),
            'role'     => 'teacher',
        ]);

        $teacher = Teacher::create([
            'user_id'    => $user->id,
            'first_name' => $data['first_name'],
            'last_name'  => $data['last_name'],
            'specialty'     => $data['specialty'],
            'phone'         => $data['phone'] ?? null,
            'department_id' => $data['department_id'] ?? null,
        ]);

        return response()->json($teacher->load(['user', 'department']), 201);
    }

    public function show(Teacher $teacher): JsonResponse
    {
        return response()->json($teacher->load(['user', 'department', 'modules.schoolClass', 'schedules.schoolClass', 'schedules.module']));
    }

    public function update(Request $request, Teacher $teacher): JsonResponse
    {
        $data = $request->validate([
            'first_name' => 'sometimes|string|max:100',
            'last_name'  => 'sometimes|string|max:100',
            'email'      => 'sometimes|email|unique:users,email,' . $teacher->user_id,
            'specialty'     => 'sometimes|string|max:150',
            'phone'         => 'sometimes|nullable|string|max:20',
            'department_id' => 'sometimes|nullable|exists:departments,id',
        ]);

        if (isset($data['email'])) {
            $teacher->user->update(['email' => $data['email']]);
        }

        if (isset($data['first_name']) || isset($data['last_name'])) {
            $teacher->user->update(['name' => ($data['first_name'] ?? $teacher->first_name) . ' ' . ($data['last_name'] ?? $teacher->last_name)]);
        }

        $teacher->update($data);

        return response()->json($teacher->load(['user', 'department']));
    }

    public function destroy(Teacher $teacher): JsonResponse
    {
        $teacher->user()->delete();
        return response()->json(['message' => 'Enseignant supprimé avec succès.']);
    }
}
