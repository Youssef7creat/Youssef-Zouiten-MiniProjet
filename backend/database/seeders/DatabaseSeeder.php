<?php

namespace Database\Seeders;

use App\Models\AcademicLevel;
use App\Models\AcademicYear;
use App\Models\Branch;
use App\Models\Department;
use App\Models\Grade;
use App\Models\Module;
use App\Models\Schedule;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // ----------------------------------------------------------------
        // Admin
        // ----------------------------------------------------------------
        User::create([
            'name'     => 'Administrateur',
            'email'    => 'admin@school.com',
            'password' => Hash::make('password'),
            'role'     => 'admin',
        ]);

        // ----------------------------------------------------------------
        // Academic Hierarchy: Département → Branche → Niveau → Année
        // ----------------------------------------------------------------

        // Dept 1 — Informatique
        $deptInfo = Department::create(['name' => 'Informatique', 'code' => 'INFO', 'description' => 'Département des sciences informatiques']);

        $branchGL   = Branch::create(['name' => 'Génie Logiciel',      'code' => 'GL',  'department_id' => $deptInfo->id]);
        $branchRS   = Branch::create(['name' => 'Réseaux & Systèmes',  'code' => 'RS',  'department_id' => $deptInfo->id]);

        // GL — Licence
        $glLicence  = AcademicLevel::create(['name' => 'Licence', 'branch_id' => $branchGL->id]);
        $glL1       = AcademicYear::create(['name' => 'L1', 'academic_level_id' => $glLicence->id]);
        $glL2       = AcademicYear::create(['name' => 'L2', 'academic_level_id' => $glLicence->id]);
        $glL3       = AcademicYear::create(['name' => 'L3', 'academic_level_id' => $glLicence->id]);

        // GL — Master
        $glMaster   = AcademicLevel::create(['name' => 'Master', 'branch_id' => $branchGL->id]);
        $glM1       = AcademicYear::create(['name' => 'M1', 'academic_level_id' => $glMaster->id]);
        $glM2       = AcademicYear::create(['name' => 'M2', 'academic_level_id' => $glMaster->id]);

        // RS — Licence
        $rsLicence  = AcademicLevel::create(['name' => 'Licence', 'branch_id' => $branchRS->id]);
        $rsL3       = AcademicYear::create(['name' => 'L3', 'academic_level_id' => $rsLicence->id]);

        // RS — Master
        $rsMaster   = AcademicLevel::create(['name' => 'Master', 'branch_id' => $branchRS->id]);
        $rsM1       = AcademicYear::create(['name' => 'M1', 'academic_level_id' => $rsMaster->id]);

        // Dept 2 — Mathématiques
        $deptMath = Department::create(['name' => 'Mathématiques', 'code' => 'MATH', 'description' => 'Département des mathématiques']);

        $branchMA   = Branch::create(['name' => 'Mathématiques Appliquées', 'code' => 'MA', 'department_id' => $deptMath->id]);

        $maLicence  = AcademicLevel::create(['name' => 'Licence', 'branch_id' => $branchMA->id]);
        $maL1       = AcademicYear::create(['name' => 'L1', 'academic_level_id' => $maLicence->id]);
        $maL2       = AcademicYear::create(['name' => 'L2', 'academic_level_id' => $maLicence->id]);

        // ----------------------------------------------------------------
        // Teachers
        // ----------------------------------------------------------------
        $u1 = User::create(['name' => 'Ahmed Benali',  'email' => 'teacher@school.com', 'password' => Hash::make('password'), 'role' => 'teacher']);
        $u2 = User::create(['name' => 'Fatima Zahra',  'email' => 'fatima@school.com',  'password' => Hash::make('password'), 'role' => 'teacher']);
        $u3 = User::create(['name' => 'Karim Oussama', 'email' => 'karim@school.com',   'password' => Hash::make('password'), 'role' => 'teacher']);

        $t1 = Teacher::create(['user_id' => $u1->id, 'first_name' => 'Ahmed',  'last_name' => 'Benali',  'specialty' => 'Algorithmique & BDD',    'phone' => '0601000001']);
        $t2 = Teacher::create(['user_id' => $u2->id, 'first_name' => 'Fatima', 'last_name' => 'Zahra',   'specialty' => 'Mathématiques',           'phone' => '0601000002']);
        $t3 = Teacher::create(['user_id' => $u3->id, 'first_name' => 'Karim',  'last_name' => 'Oussama', 'specialty' => 'Réseaux & Sécurité',     'phone' => '0601000003']);

        // ----------------------------------------------------------------
        // Modules (liés à des academic_years)
        // ----------------------------------------------------------------
        $m1 = Module::create(['title' => 'Algorithmique',    'code' => 'ALG201', 'coefficient' => 3, 'semester' => 'S1', 'teacher_id' => $t1->id, 'academic_year_id' => $glL2->id]);
        $m2 = Module::create(['title' => 'Base de données',  'code' => 'BDD301', 'coefficient' => 4, 'semester' => 'S1', 'teacher_id' => $t1->id, 'academic_year_id' => $glL3->id]);
        $m3 = Module::create(['title' => 'Analyse numérique','code' => 'ANA201', 'coefficient' => 3, 'semester' => 'S1', 'teacher_id' => $t2->id, 'academic_year_id' => $maL2->id]);
        $m4 = Module::create(['title' => 'Réseaux avancés',  'code' => 'RES401', 'coefficient' => 4, 'semester' => 'S1', 'teacher_id' => $t3->id, 'academic_year_id' => $rsM1->id]);
        $m5 = Module::create(['title' => 'Programmation Web', 'code' => 'WEB301', 'coefficient' => 3, 'semester' => 'S2', 'teacher_id' => $t1->id, 'academic_year_id' => $glL3->id]);

        // ----------------------------------------------------------------
        // Students (liés à des academic_years)
        // ----------------------------------------------------------------
        $su1 = User::create(['name' => 'Mohamed Tazi',    'email' => 'student@school.com', 'password' => Hash::make('password'), 'role' => 'student']);
        $su2 = User::create(['name' => 'Sara El Amrani',  'email' => 'sara@school.com',    'password' => Hash::make('password'), 'role' => 'student']);
        $su3 = User::create(['name' => 'Youssef Ouali',   'email' => 'youssef@school.com', 'password' => Hash::make('password'), 'role' => 'student']);
        $su4 = User::create(['name' => 'Nadia Benmoussa', 'email' => 'nadia@school.com',   'password' => Hash::make('password'), 'role' => 'student']);
        $su5 = User::create(['name' => 'Omar Cherkaoui',  'email' => 'omar@school.com',    'password' => Hash::make('password'), 'role' => 'student']);

        $s1 = Student::create(['user_id' => $su1->id, 'matricule' => 'ETU2024001', 'first_name' => 'Mohamed',  'last_name' => 'Tazi',      'date_of_birth' => '2001-03-15', 'phone' => '0700000001', 'address' => 'Casablanca', 'academic_year_id' => $glL3->id]);
        $s2 = Student::create(['user_id' => $su2->id, 'matricule' => 'ETU2024002', 'first_name' => 'Sara',     'last_name' => 'El Amrani', 'date_of_birth' => '2002-07-22', 'phone' => '0700000002', 'address' => 'Rabat',      'academic_year_id' => $glL3->id]);
        $s3 = Student::create(['user_id' => $su3->id, 'matricule' => 'ETU2024003', 'first_name' => 'Youssef',  'last_name' => 'Ouali',     'date_of_birth' => '2001-11-08', 'phone' => '0700000003', 'address' => 'Fès',        'academic_year_id' => $glL2->id]);
        $s4 = Student::create(['user_id' => $su4->id, 'matricule' => 'ETU2024004', 'first_name' => 'Nadia',    'last_name' => 'Benmoussa', 'date_of_birth' => '2003-05-30', 'phone' => '0700000004', 'address' => 'Marrakech',  'academic_year_id' => $maL2->id]);
        $s5 = Student::create(['user_id' => $su5->id, 'matricule' => 'ETU2024005', 'first_name' => 'Omar',     'last_name' => 'Cherkaoui', 'date_of_birth' => '2000-09-12', 'phone' => '0700000005', 'address' => 'Agadir',     'academic_year_id' => $rsM1->id]);

        // ----------------------------------------------------------------
        // Grades
        // ----------------------------------------------------------------
        $grades = [
            [$s1->id, $m2->id, 'CC',     14.5, 'S1'],
            [$s1->id, $m2->id, 'Examen', 16.0, 'S1'],
            [$s1->id, $m5->id, 'CC',     12.0, 'S2'],
            [$s1->id, $m5->id, 'Examen', 13.5, 'S2'],
            [$s2->id, $m2->id, 'CC',     11.0, 'S1'],
            [$s2->id, $m2->id, 'Examen', 15.5, 'S1'],
            [$s2->id, $m5->id, 'CC',     17.0, 'S2'],
            [$s2->id, $m5->id, 'Examen', 18.5, 'S2'],
            [$s3->id, $m1->id, 'CC',     9.5,  'S1'],
            [$s3->id, $m1->id, 'Examen', 11.0, 'S1'],
            [$s4->id, $m3->id, 'CC',     13.0, 'S1'],
            [$s4->id, $m3->id, 'Examen', 14.0, 'S1'],
            [$s5->id, $m4->id, 'CC',     16.5, 'S1'],
            [$s5->id, $m4->id, 'Examen', 17.0, 'S1'],
        ];

        foreach ($grades as [$sid, $mid, $type, $grade, $sem]) {
            Grade::create(['student_id' => $sid, 'module_id' => $mid, 'exam_type' => $type, 'grade' => $grade, 'semester' => $sem]);
        }

        // ----------------------------------------------------------------
        // Schedules (liés à academic_years)
        // ----------------------------------------------------------------
        Schedule::create(['academic_year_id' => $glL3->id, 'module_id' => $m2->id, 'teacher_id' => $t1->id, 'room' => 'Salle A101',  'day_of_week' => 'Lundi',    'start_time' => '08:00', 'end_time' => '10:00']);
        Schedule::create(['academic_year_id' => $glL3->id, 'module_id' => $m5->id, 'teacher_id' => $t1->id, 'room' => 'Salle B202',  'day_of_week' => 'Mercredi', 'start_time' => '10:00', 'end_time' => '12:00']);
        Schedule::create(['academic_year_id' => $maL2->id, 'module_id' => $m3->id, 'teacher_id' => $t2->id, 'room' => 'Salle C303',  'day_of_week' => 'Mardi',    'start_time' => '14:00', 'end_time' => '16:00']);
        Schedule::create(['academic_year_id' => $rsM1->id, 'module_id' => $m4->id, 'teacher_id' => $t3->id, 'room' => 'Labo Réseau', 'day_of_week' => 'Jeudi',    'start_time' => '09:00', 'end_time' => '11:00']);
        Schedule::create(['academic_year_id' => $glL2->id, 'module_id' => $m1->id, 'teacher_id' => $t1->id, 'room' => 'Salle D404',  'day_of_week' => 'Vendredi', 'start_time' => '08:00', 'end_time' => '10:00']);
    }
}
