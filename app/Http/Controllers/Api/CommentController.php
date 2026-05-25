<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Comment;
use App\Models\Lesson;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CommentController extends Controller
{
    /**
     * Fetch nested comment threads for a specific lesson.
     */
    public function index(int $lessonId): JsonResponse
    {
        $lesson = Lesson::findOrFail($lessonId);
        // Returns root comments eager loaded with users and nested replies
        return response()->json($lesson->comments);
    }

    /**
     * Post a comment or reply to a lesson discussion.
     */
    public function store(Request $request, int $lessonId): JsonResponse
    {
        $request->validate([
            'comment_text' => ['required', 'string', 'max:1500'],
            'parent_id' => ['nullable', 'exists:comments,id'],
        ]);

        $lesson = Lesson::findOrFail($lessonId);

        $comment = Comment::create([
            'lesson_id' => $lesson->id,
            'user_id' => $request->user()->id,
            'parent_id' => $request->input('parent_id'),
            'comment_text' => $request->input('comment_text')
        ]);

        return response()->json($comment->load('user'), 201);
    }
}
