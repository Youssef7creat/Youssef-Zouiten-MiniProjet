<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Document;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class DocumentController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Document::with(['module', 'teacher']);

        if ($request->user() && $request->user()->role === 'teacher' && $request->user()->teacher) {
            $query->where('teacher_id', $request->user()->teacher->id);
        } else {
            if ($request->has('teacher_id')) $query->where('teacher_id', $request->teacher_id);
        }

        // Students can only see documents for their modules
        if ($request->user() && $request->user()->role === 'student') {
            $studentYearId = $request->user()->student->academic_year_id;
            $query->whereHas('module', function ($q) use ($studentYearId) {
                $q->where('academic_year_id', $studentYearId);
            });
        }

        if ($request->has('academic_year_id')) {
            $query->whereHas('module', function ($q) use ($request) {
                $q->where('academic_year_id', $request->academic_year_id);
            });
        }

        if ($request->has('module_id'))  $query->where('module_id', $request->module_id);

        return response()->json($query->latest()->paginate(15));
    }

    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'title'       => 'required|string|max:200',
            'description' => 'nullable|string',
            'file'        => 'required|file|max:20480', // 20 MB max
            'module_id'   => 'required|exists:modules,id',
        ]);

        $teacherId = null;
        if ($request->user() && $request->user()->role === 'teacher' && $request->user()->teacher) {
            $teacherId = $request->user()->teacher->id;
            $module = \App\Models\Module::find($request->module_id);
            if ($module->teacher_id !== $teacherId) {
                return response()->json(['message' => 'Non autorisé à ajouter un document pour ce module.'], 403);
            }
        } else {
            // Admin can set any teacher, or default to module's teacher
            $module = \App\Models\Module::find($request->module_id);
            $teacherId = $request->teacher_id ?? $module->teacher_id;
        }

        $file     = $request->file('file');
        $fileName = time() . '_' . clone $file->getClientOriginalName();
        $path     = $file->storeAs('documents', $fileName, 'public');

        $document = Document::create([
            'title'       => $request->title,
            'description' => $request->description,
            'file_path'   => $path,
            'file_name'   => clone $file->getClientOriginalName(),
            'file_type'   => $file->getClientMimeType(),
            'module_id'   => $request->module_id,
            'teacher_id'  => $teacherId,
        ]);

        return response()->json($document->load(['module', 'teacher']), 201);
    }

    public function show(Document $document): JsonResponse
    {
        return response()->json($document->load(['module', 'teacher']));
    }

    public function update(Request $request, Document $document): JsonResponse
    {
        $data = $request->validate([
            'title'       => 'sometimes|string|max:200',
            'description' => 'sometimes|nullable|string',
            'module_id'   => 'sometimes|nullable|exists:modules,id',
        ]);

        if ($request->user() && $request->user()->role === 'teacher' && $request->user()->teacher) {
            if ($document->teacher_id !== $request->user()->teacher->id) {
                return response()->json(['message' => 'Non autorisé à modifier ce document.'], 403);
            }
            if (isset($data['module_id'])) {
                $module = \App\Models\Module::find($data['module_id']);
                if ($module->teacher_id !== $request->user()->teacher->id) {
                     return response()->json(['message' => 'Non autorisé à associer à ce module.'], 403);
                }
            }
        }

        $document->update($data);
        return response()->json($document->load(['module', 'teacher']));
    }

    public function destroy(Request $request, Document $document): JsonResponse
    {
        if ($request->user() && $request->user()->role === 'teacher' && $request->user()->teacher) {
            if ($document->teacher_id !== $request->user()->teacher->id) {
                return response()->json(['message' => 'Non autorisé à supprimer ce document.'], 403);
            }
        }

        Storage::disk('public')->delete($document->file_path);
        $document->delete();
        return response()->json(['message' => 'Document supprimé avec succès.']);
    }

    public function download(Request $request, Document $document)
    {
        if ($request->user() && $request->user()->role === 'student') {
             $studentYearId = $request->user()->student->academic_year_id;
             if ($document->module->academic_year_id !== $studentYearId) {
                 return response()->json(['message' => 'Non autorisé à télécharger ce document.'], 403);
             }
        }

        $path = Storage::disk('public')->path($document->file_path);

        if (!file_exists($path)) {
            return response()->json(['message' => 'Fichier introuvable.'], 404);
        }

        return response()->download($path, clone $document->file_name);
    }
}
