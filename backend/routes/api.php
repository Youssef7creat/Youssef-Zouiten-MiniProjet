<?php

use App\Http\Controllers\API\AcademicLevelController;
use App\Http\Controllers\API\AcademicYearController;
use App\Http\Controllers\API\AuthController;
use App\Http\Controllers\API\BranchController;
use App\Http\Controllers\API\DepartmentController;
use App\Http\Controllers\API\DashboardController;
use App\Http\Controllers\API\DocumentController;
use App\Http\Controllers\API\GradeController;
use App\Http\Controllers\API\ModuleController;
use App\Http\Controllers\API\PdfController;
use App\Http\Controllers\API\ScheduleController;
use App\Http\Controllers\API\StudentController;
use App\Http\Controllers\API\TeacherController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// Auth (public)
Route::post('/login', [AuthController::class, 'login']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {

    // Auth
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/profile', [AuthController::class, 'profile']);
    Route::put('/profile', [AuthController::class, 'updateProfile']);

    // Dashboard (all roles)
    Route::get('/dashboard', [DashboardController::class, 'index']);

    // ---- Hierarchy cascade selects (read-only, all authenticated roles) ----
    Route::get('departments', [DepartmentController::class, 'index']);
    Route::get('departments/{department}/branches', [DepartmentController::class, 'branches']);
    Route::get('branches/{branch}/levels', [BranchController::class, 'levels']);
    Route::get('academic-levels/{academicLevel}/years', [AcademicLevelController::class, 'years']);

    // ---- Admin only ----
    Route::middleware('role:admin')->group(function () {
        Route::apiResource('students', StudentController::class);
        Route::apiResource('teachers', TeacherController::class);
        Route::apiResource('modules', ModuleController::class);
        Route::apiResource('schedules', ScheduleController::class);
        Route::apiResource('grades', GradeController::class);
        Route::apiResource('documents', DocumentController::class)->except(['index', 'show', 'download']);

        // Hierarchy admin management
        Route::apiResource('departments', DepartmentController::class)->except(['index']);
        Route::apiResource('branches', BranchController::class);
        Route::apiResource('academic-levels', AcademicLevelController::class);
        Route::apiResource('academic-years', AcademicYearController::class);
    });

    // ---- Teacher: can read most + manage their own ----
    Route::middleware('role:admin,teacher')->group(function () {
        Route::get('students', [StudentController::class, 'index']);
        Route::get('students/{student}', [StudentController::class, 'show']);
        Route::get('modules/{module}', [ModuleController::class, 'show']);
        Route::get('schedules', [ScheduleController::class, 'index']);
        Route::get('grades/{grade}', [GradeController::class, 'show']);
        Route::post('grades', [GradeController::class, 'store']);
        Route::put('grades/{grade}', [GradeController::class, 'update']);
        Route::delete('grades/{grade}', [GradeController::class, 'destroy']);
        Route::post('documents', [DocumentController::class, 'store']);
        Route::put('documents/{document}', [DocumentController::class, 'update']);
        Route::delete('documents/{document}', [DocumentController::class, 'destroy']);
        // List branches and years for form selects
        Route::get('branches', [BranchController::class, 'index']);
        Route::get('academic-levels', [AcademicLevelController::class, 'index']);
        Route::get('academic-years', [AcademicYearController::class, 'index']);
    });

    // ---- Student: read-only ----
    Route::middleware('role:admin,teacher,student')->group(function () {
        Route::get('documents', [DocumentController::class, 'index']);
        Route::get('documents/{document}', [DocumentController::class, 'show']);
        Route::get('documents/{document}/download', [DocumentController::class, 'download']);
        Route::get('grades', [GradeController::class, 'index']);
        Route::get('grades/student/{student}/average', [GradeController::class, 'averageByStudent']);
        Route::get('modules', [ModuleController::class, 'index']);
        Route::get('schedules', [ScheduleController::class, 'index']);
        Route::get('teachers', [TeacherController::class, 'index']);
        Route::get('branches', [BranchController::class, 'index']);
        Route::get('academic-levels', [AcademicLevelController::class, 'index']);
        Route::get('academic-years', [AcademicYearController::class, 'index']);
    });

    // ---- PDF generation (admin + teacher) ----
    Route::middleware('role:admin,teacher')->prefix('pdf')->group(function () {
        Route::get('/students/{student}/grades', [PdfController::class, 'studentGrades']);
        Route::get('/academic-years/{academicYear}/schedule', [PdfController::class, 'classSchedule']);
        Route::get('/students', [PdfController::class, 'studentsList']);
    });
});
