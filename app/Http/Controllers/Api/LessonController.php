<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\Lesson;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LessonController extends Controller
{
    /**
     * Store a newly created lesson under a specific course (Instructor of the course only).
     */
    public function store(Request $request, int $courseId): JsonResponse
    {
        $course = Course::findOrFail($courseId);
        $user = $request->user();

        if ($user->id !== $course->instructor_id && !$user->isAdmin()) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        $validated = $request->validate([
            'module_title' => ['required', 'string', 'max:255'],
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'content' => ['nullable', 'string'],
            'video_url' => ['nullable', 'string', 'url', 'max:2048'],
            'duration' => ['required', 'integer', 'min:0'],
            'sort_order' => ['required', 'integer', 'min:0'],
        ]);

        $lesson = $course->lessons()->create($validated);

        return response()->json([
            'message' => 'Lesson created successfully.',
            'lesson' => $lesson
        ], 201);
    }

    /**
     * Update the specified lesson.
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $lesson = Lesson::with('course')->findOrFail($id);
        $user = $request->user();

        if ($user->id !== $lesson->course->instructor_id && !$user->isAdmin()) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        $validated = $request->validate([
            'module_title' => ['required', 'string', 'max:255'],
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'content' => ['nullable', 'string'],
            'video_url' => ['nullable', 'string', 'url', 'max:2048'],
            'duration' => ['required', 'integer', 'min:0'],
            'sort_order' => ['required', 'integer', 'min:0'],
        ]);

        $lesson->update($validated);

        return response()->json([
            'message' => 'Lesson updated successfully.',
            'lesson' => $lesson
        ]);
    }

    /**
     * Delete the specified lesson.
     */
    public function destroy(Request $request, int $id): JsonResponse
    {
        $lesson = Lesson::with('course')->findOrFail($id);
        $user = $request->user();

        if ($user->id !== $lesson->course->instructor_id && !$user->isAdmin()) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        $lesson->delete();

        return response()->json(['message' => 'Lesson deleted successfully.']);
    }
}
