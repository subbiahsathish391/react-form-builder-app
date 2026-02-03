<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Models\Form;
use App\Models\FormField;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class FormBuilderController
{
    public function index(Request $request): JsonResponse
    {
        if (!auth()->check()) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        $forms = Form::query()
            ->with('fields')
            ->withCount('responses')
            ->where('user_id', auth()->id())
            ->orderBy('created_at', 'desc')
            ->paginate(15);

        return response()->json($forms);
    }

    public function store(Request $request): JsonResponse
    {
        if (!auth()->check()) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        try {
            $validated = $request->validate([
                'title' => 'required|string|max:255',
                'description' => 'nullable|string',
                'settings' => 'nullable|json',
                'status' => 'nullable|in:draft,published,archived',
            ]);

            $status = $validated['status'] ?? 'draft';

            $form = Form::create([
                ...$validated,
                'slug' => $this->generateSlug($validated['title']),
                'user_id' => auth()->id(),
                'status' => $status,
                'published_at' => $status === 'published' ? now() : null,
            ]);

            return response()->json($form, 201);
        } catch (ValidationException $e) {
            return response()->json(['errors' => $e->errors()], 422);
        }
    }

    public function show(Form $form): JsonResponse
    {
        if (!auth()->check()) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        if ($form->user_id !== auth()->id()) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        return response()->json($form->load('fields'));
    }

    public function update(Request $request, Form $form): JsonResponse
    {
        if (!auth()->check()) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        if ($form->user_id !== auth()->id()) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        try {
            $validated = $request->validate([
                'title' => 'sometimes|string|max:255',
                'description' => 'nullable|string',
                'settings' => 'nullable|json',
                'status' => 'sometimes|in:draft,published,archived',
            ]);

            if (isset($validated['status']) && $validated['status'] === 'published') {
                $validated['published_at'] = now();
            }

            $form->update($validated);

            return response()->json($form);
        } catch (ValidationException $e) {
            return response()->json(['errors' => $e->errors()], 422);
        }
    }

    public function destroy(Form $form): JsonResponse
    {
        if (!auth()->check()) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        if ($form->user_id !== auth()->id()) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $form->delete();

        return response()->json(['message' => 'Form deleted successfully']);
    }

    public function getField(Form $form, FormField $field): JsonResponse
    {
        if (!auth()->check()) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        if ($form->user_id !== auth()->id()) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        if ($field->form_id !== $form->id) {
            return response()->json(['message' => 'Field not found'], 404);
        }

        return response()->json($field);
    }

    public function addField(Request $request, Form $form): JsonResponse
    {
        if (!auth()->check()) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        if ($form->user_id !== auth()->id()) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        try {
            $validated = $request->validate([
                'name' => 'required|string|unique:form_fields,name,NULL,id,form_id,' . $form->id,
                'label' => 'required|string',
                'type' => 'required|in:text,email,password,number,textarea,select,radio,checkbox,date,time,file,hidden',
                'description' => 'nullable|string',
                'options' => 'nullable|json',
                'validation_rules' => 'nullable|json',
                'required' => 'boolean',
                'placeholder' => 'nullable|string',
                'order' => 'nullable|integer',
            ]);

            $validated['order'] = $validated['order'] ?? $form->fields()->count();

            $field = $form->fields()->create($validated);

            return response()->json($field, 201);
        } catch (ValidationException $e) {
            return response()->json(['errors' => $e->errors()], 422);
        }
    }

    public function updateField(Request $request, Form $form, FormField $field): JsonResponse
    {
        if (!auth()->check()) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        if ($form->user_id !== auth()->id()) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        if ($field->form_id !== $form->id) {
            return response()->json(['message' => 'Field not found'], 404);
        }

        try {
            $validated = $request->validate([
                'label' => 'sometimes|string',
                'type' => 'sometimes|in:text,email,password,number,textarea,select,radio,checkbox,date,time,file,hidden',
                'description' => 'nullable|string',
                'options' => 'nullable|json',
                'validation_rules' => 'nullable|json',
                'required' => 'sometimes|boolean',
                'placeholder' => 'nullable|string',
                'order' => 'sometimes|integer',
            ]);

            $field->update($validated);

            return response()->json($field);
        } catch (ValidationException $e) {
            return response()->json(['errors' => $e->errors()], 422);
        }
    }

    public function deleteField(Form $form, FormField $field): JsonResponse
    {
        if (!auth()->check()) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        if ($form->user_id !== auth()->id()) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        if ($field->form_id !== $form->id) {
            return response()->json(['message' => 'Field not found'], 404);
        }

        $field->delete();

        return response()->json(['message' => 'Field deleted successfully']);
    }

    public function reorderFields(Request $request, Form $form): JsonResponse
    {
        if (!auth()->check()) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        if ($form->user_id !== auth()->id()) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        try {
            $validated = $request->validate([
                'fields' => 'required|array',
                'fields.*.id' => 'required|exists:form_fields,id',
                'fields.*.order' => 'required|integer',
            ]);

            foreach ($validated['fields'] as $fieldData) {
                FormField::where('id', $fieldData['id'])
                    ->where('form_id', $form->id)
                    ->update(['order' => $fieldData['order']]);
            }

            return response()->json(['message' => 'Fields reordered successfully']);
        } catch (ValidationException $e) {
            return response()->json(['errors' => $e->errors()], 422);
        }
    }

    private function generateSlug(string $title): string
    {
        $slug = str_replace(' ', '-', strtolower($title));
        $slug = preg_replace('/[^a-z0-9\-]/', '', $slug);
        $slug = preg_replace('/-+/', '-', $slug);
        $slug = trim($slug, '-');

        return $slug . '-' . uniqid();
    }
}
