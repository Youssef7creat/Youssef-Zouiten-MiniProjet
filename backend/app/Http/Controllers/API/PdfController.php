<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Grade;
use App\Models\SchoolClass;
use App\Models\Student;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;

class PdfController extends Controller
{
    /**
     * Relevé de notes d'un étudiant
     */
    public function studentGrades(Student $student)
    {
        $grades = Grade::where('student_id', $student->id)->with('module')->get();

        $byModule = $grades->groupBy('module_id')->map(function ($moduleGrades) {
            $module = $moduleGrades->first()->module;
            $avg    = $moduleGrades->avg('grade');
            return [
                'module'      => $module->title,
                'code'        => $module->code,
                'coefficient' => $module->coefficient,
                'average'     => round($avg, 2),
                'grades'      => $moduleGrades,
            ];
        })->values();

        $totalPoints = 0;
        $totalCoeff  = 0;
        foreach ($byModule as $item) {
            $totalPoints += $item['average'] * $item['coefficient'];
            $totalCoeff  += $item['coefficient'];
        }
        $generalAverage = $totalCoeff > 0 ? round($totalPoints / $totalCoeff, 2) : 'N/A';

        $student->load('schoolClass');

        $pdf = Pdf::loadView('pdf.student-grades', compact('student', 'byModule', 'generalAverage'));
        $pdf->setPaper('A4', 'portrait');

        return $pdf->download('releve-notes-' . $student->matricule . '.pdf');
    }

    /**
     * Emploi du temps d'une classe
     */
    public function classSchedule(SchoolClass $class)
    {
        $schedules = $class->schedules()->with(['module', 'teacher'])->get();

        $dayOrder = ['Lundi' => 1, 'Mardi' => 2, 'Mercredi' => 3, 'Jeudi' => 4, 'Vendredi' => 5, 'Samedi' => 6];
        $schedules = $schedules->sortBy(fn($s) => [$dayOrder[$s->day_of_week] ?? 7, $s->start_time])->values();

        $pdf = Pdf::loadView('pdf.class-schedule', compact('class', 'schedules'));
        $pdf->setPaper('A4', 'landscape');

        return $pdf->download('emploi-du-temps-' . $class->name . '.pdf');
    }

    /**
     * Liste des étudiants
     */
    public function studentsList(Request $request)
    {
        $query = Student::with(['user', 'schoolClass']);

        if ($request->has('class_id')) {
            $query->where('class_id', $request->class_id);
        }

        $students = $query->orderBy('last_name')->get();
        $className = $request->has('class_id')
            ? SchoolClass::find($request->class_id)?->name
            : 'Tous les étudiants';

        $pdf = Pdf::loadView('pdf.students-list', compact('students', 'className'));
        $pdf->setPaper('A4', 'portrait');

        return $pdf->download('liste-etudiants.pdf');
    }
}
