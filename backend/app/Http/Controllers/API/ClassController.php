<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\SchoolClass;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ClassController extends Controller
{
    public function index(): JsonResponse
    {
        $classes = SchoolClass::withCount('students')->orderBy('name')->get();
        return response()->json($classes);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name'  => 'required|string|max:100',
            'level' => 'required|string|max:100',
            'field' => 'required|string|max:150',
        ]);

        $class = SchoolClass::create($data);
        return response()->json($class, 201);
    }

    public function show(SchoolClass $class): JsonResponse
    {
        return response()->json($class->load(['students.user', 'modules.teacher', 'schedules.module', 'schedules.teacher']));
    }

    public function update(Request $request, SchoolClass $class): JsonResponse
    {
        $data = $request->validate([
            'name'  => 'sometimes|string|max:100',
            'level' => 'sometimes|string|max:100',
            'field' => 'sometimes|string|max:150',
        ]);

        $class->update($data);
        return response()->json($class);
    }

    public function destroy(SchoolClass $class): JsonResponse
    {
        $class->delete();
        return response()->json(['message' => 'Classe supprimée avec succès.']);
    }
}
