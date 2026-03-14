<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Schedule;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ScheduleController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Schedule::with(['academicYear.academicLevel.branch.department', 'module', 'teacher']);

        if ($request->has('academic_year_id')) $query->where('academic_year_id', $request->academic_year_id);
        
        if ($request->user() && $request->user()->role === 'teacher' && $request->user()->teacher) {
            $query->where('teacher_id', $request->user()->teacher->id);
        } elseif ($request->user() && $request->user()->role === 'student' && $request->user()->student) {
            $query->where('academic_year_id', $request->user()->student->academic_year_id);
        } else {
            if ($request->has('teacher_id')) $query->where('teacher_id', $request->teacher_id);
        }

        $dayOrder = ['Lundi' => 1, 'Mardi' => 2, 'Mercredi' => 3, 'Jeudi' => 4, 'Vendredi' => 5, 'Samedi' => 6];

        $schedules = $query->get()->sortBy([
            fn($a, $b) => ($dayOrder[$a->day_of_week] ?? 7) <=> ($dayOrder[$b->day_of_week] ?? 7),
            fn($a, $b) => $a->start_time <=> $b->start_time,
        ])->values();

        return response()->json($schedules);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'academic_year_id' => 'required|exists:academic_years,id',
            'module_id'        => 'required|exists:modules,id',
            'teacher_id'       => 'required|exists:teachers,id',
            'room'             => 'required|string|max:100',
            'day_of_week'      => 'required|in:Lundi,Mardi,Mercredi,Jeudi,Vendredi,Samedi',
            'start_time'       => 'required|date_format:H:i',
            'end_time'         => 'required|date_format:H:i|after:start_time',
        ]);

        $schedule = Schedule::create($data);
        return response()->json($schedule->load(['academicYear.academicLevel.branch.department', 'module', 'teacher']), 201);
    }

    public function show(Schedule $schedule): JsonResponse
    {
        return response()->json($schedule->load(['academicYear.academicLevel.branch.department', 'module', 'teacher']));
    }

    public function update(Request $request, Schedule $schedule): JsonResponse
    {
        $data = $request->validate([
            'academic_year_id' => 'sometimes|exists:academic_years,id',
            'module_id'        => 'sometimes|exists:modules,id',
            'teacher_id'       => 'sometimes|exists:teachers,id',
            'room'             => 'sometimes|string|max:100',
            'day_of_week'      => 'sometimes|in:Lundi,Mardi,Mercredi,Jeudi,Vendredi,Samedi',
            'start_time'       => 'sometimes|date_format:H:i',
            'end_time'         => 'sometimes|date_format:H:i',
        ]);

        $schedule->update($data);
        return response()->json($schedule->load(['academicYear.academicLevel.branch.department', 'module', 'teacher']));
    }

    public function destroy(Schedule $schedule): JsonResponse
    {
        $schedule->delete();
        return response()->json(['message' => 'Créneau supprimé avec succès.']);
    }
}
