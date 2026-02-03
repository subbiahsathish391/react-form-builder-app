<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Models\Form;
use App\Models\FormResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class FormResponseController
{
    public function submit(Request $request, Form $form): JsonResponse
    {
        if (!$form->isPublished()) {
            return response()->json(['message' => 'Form is not available'], 403);
        }

        try {
            $rules = [];
            foreach ($form->fields as $field) {
                $rules = array_merge($rules, $field->getValidationRules());
            }

            $validated = $request->validate($rules);

            $response = $form->responses()->create([
                'data' => $validated,
                'user_id' => auth()->id(),
                'ip_address' => $request->ip(),
                'user_agent' => $request->userAgent(),
            ]);

            return response()->json([
                'message' => 'Form submitted successfully',
                'data' => $response,
            ], 201);
        } catch (ValidationException $e) {
            return response()->json(['errors' => $e->errors()], 422);
        }
    }

    public function getResponses(Request $request, Form $form): JsonResponse
    {
        if (!auth()->check()) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        if ($form->user_id !== auth()->id()) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $responses = $form->responses()
            ->with('user')
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($responses);
    }

    public function showResponse(Form $form, FormResponse $response): JsonResponse
    {
        if (!auth()->check()) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        if ($form->user_id !== auth()->id()) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        if ($response->form_id !== $form->id) {
            return response()->json(['message' => 'Response not found'], 404);
        }

        return response()->json($response->load('user'));
    }

    public function getStatistics(Request $request, Form $form): JsonResponse
    {
        if (!auth()->check()) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        if ($form->user_id !== auth()->id()) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $totalResponses = $form->responses()->count();
        $responsesByDay = $form->responses()
            ->selectRaw('DATE(submitted_at) as date, COUNT(*) as count')
            ->groupBy('date')
            ->orderBy('date', 'desc')
            ->take(30)
            ->get();

        return response()->json([
            'total_responses' => $totalResponses,
            'responses_by_day' => $responsesByDay,
        ]);
    }

    public function exportResponses(Form $form): \Symfony\Component\HttpFoundation\StreamedResponse
    {
        if (!auth()->check()) {
            abort(401, 'Unauthorized');
        }

        if ($form->user_id !== auth()->id()) {
            abort(403, 'Forbidden');
        }

        $responses = $form->responses()->get();

        $filename = "form_{$form->id}_responses_" . now()->format('Y-m-d-H-i-s') . '.csv';

        return response()->streamDownload(function () use ($form, $responses): void {
            $output = fopen('php://output', 'w');

            $fields = $form->fields->pluck('name')->toArray();
            $headers = array_merge(['id', 'user_id', 'submitted_at'], $fields);
            fputcsv($output, $headers);

            foreach ($responses as $response) {
                $row = [
                    $response->id,
                    $response->user_id,
                    $response->submitted_at,
                ];

                foreach ($fields as $field) {
                    $row[] = $response->data[$field] ?? '';
                }

                fputcsv($output, $row);
            }

            fclose($output);
        }, $filename, [
            'Content-Type' => 'text/csv',
        ]);
    }
}
