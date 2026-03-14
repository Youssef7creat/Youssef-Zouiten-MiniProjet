<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function login(Request $request): JsonResponse
    {
        $request->validate([
            'email'    => 'required|email',
            'password' => 'required|string',
        ]);

        $user = User::where('email', $request->email)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['Les identifiants sont incorrects.'],
            ]);
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        // Load related profile
        $profile = null;
        if ($user->isTeacher()) {
            $profile = $user->teacher;
        } elseif ($user->isStudent()) {
            $profile = $user->student()->with('academicYear.academicLevel.branch.department')->first();
        }

        return response()->json([
            'message' => 'Connexion réussie.',
            'user'    => $user,
            'profile' => $profile,
            'token'   => $token,
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Déconnexion réussie.']);
    }

    public function profile(Request $request): JsonResponse
    {
        $user = $request->user();
        $profile = null;

        if ($user->isTeacher()) {
            $profile = $user->teacher()->with(['modules.academicYear.academicLevel.branch.department'])->first();
        } elseif ($user->isStudent()) {
            $profile = $user->student()->with(['academicYear.academicLevel.branch.department', 'grades.module'])->first();
        }

        return response()->json([
            'user'    => $user,
            'profile' => $profile,
        ]);
    }

    public function updateProfile(Request $request): JsonResponse
    {
        $user = $request->user();

        $request->validate([
            'name'  => 'sometimes|string|max:255',
            'email' => 'sometimes|email|unique:users,email,' . $user->id,
            'phone' => 'sometimes|nullable|string|max:20',
            'password' => 'sometimes|string|min:8|confirmed',
        ]);

        if ($request->has('name'))  $user->name  = $request->name;
        if ($request->has('email')) $user->email = $request->email;
        if ($request->has('password')) $user->password = Hash::make($request->password);

        $user->save();

        if ($request->has('phone')) {
            if ($user->teacher) {
                $user->teacher->update(['phone' => $request->phone]);
            } elseif ($user->student) {
                $user->student->update(['phone' => $request->phone]);
            }
        }

        return response()->json(['message' => 'Profil mis à jour.', 'user' => $user]);
    }
}
