<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\Notification;
use App\Models\Quiz;
use App\Models\QuizQuestion;
use App\Models\QuizAttempt;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class QuizController extends Controller
{
    /**
     * Display a listing of course quizzes (hiding correct answers for students).
     */
    public function index(Request $request, int $courseId): JsonResponse
    {
        $course = Course::findOrFail($courseId);
        
        $quizzes = Quiz::where('course_id', $course->id)
            ->with(['questions'])
            ->get();

        // Security check: Hide correct_option_index from student payloads
        if (!$request->user()->isInstructor() && !$request->user()->isAdmin()) {
            $quizzes->each(function ($quiz) {
                $quiz->questions->each(function ($question) {
                    $question->makeHidden(['correct_option_index']);
                });
            });
        }

        // Get past student attempts for this course's quizzes
        $attempts = QuizAttempt::where('user_id', $request->user()->id)
            ->whereIn('quiz_id', $quizzes->pluck('id'))
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'quizzes' => $quizzes,
            'past_attempts' => $attempts
        ]);
    }

    /**
     * Submit a quiz attempt and calculate score.
     */
    public function attempt(Request $request, int $id): JsonResponse
    {
        $quiz = Quiz::with('questions')->findOrFail($id);
        $user = $request->user();

        $validated = $request->validate([
            'answers' => ['required', 'array'], // Array of chosen indexes keyed by question ID: [question_id => selected_index]
        ]);

        $answers = $validated['answers'];
        $totalQuestions = $quiz->questions->count();
        
        if ($totalQuestions === 0) {
            return response()->json(['message' => 'This quiz has no questions.'], 400);
        }

        $correctCount = 0;
        $evaluations = [];

        foreach ($quiz->questions as $question) {
            $submittedIndex = $answers[$question->id] ?? null;
            $isCorrect = $submittedIndex !== null && (int)$submittedIndex === (int)$question->correct_option_index;

            if ($isCorrect) {
                $correctCount++;
            }

            $evaluations[] = [
                'question_id' => $question->id,
                'question_text' => $question->question_text,
                'options' => $question->options,
                'submitted_index' => $submittedIndex,
                'correct_index' => $question->correct_option_index, // Reveal correct answers upon submission evaluation
                'is_correct' => $isCorrect
            ];
        }

        $score = round(($correctCount / $totalQuestions) * 100);
        $passed = $score >= $quiz->passing_score;

        // Save Attempt
        $attempt = QuizAttempt::create([
            'user_id' => $user->id,
            'quiz_id' => $quiz->id,
            'score' => $score,
            'passed' => $passed
        ]);

        // Send Student Notification
        $statusText = $passed ? 'PASSED' : 'FAILED';
        Notification::create([
            'user_id' => $user->id,
            'title' => "Quiz Completed: {$quiz->title}",
            'message' => "You scored {$score}% on this quiz ({$statusText}).",
            'type' => 'info'
        ]);

        return response()->json([
            'attempt' => $attempt,
            'score' => $score,
            'passed' => $passed,
            'correct_count' => $correctCount,
            'total_questions' => $totalQuestions,
            'evaluations' => $evaluations
        ]);
    }

    /**
     * Store a newly created quiz and its questions (Instructor only).
     */
    public function store(Request $request): JsonResponse
    {
        $user = $request->user();
        if (!$user->isInstructor() && !$user->isAdmin()) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        $validated = $request->validate([
            'course_id' => ['required', 'exists:courses,id'],
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'passing_score' => ['required', 'integer', 'min:1', 'max:100'],
            'questions' => ['required', 'array', 'min:1'],
            'questions.*.question_text' => ['required', 'string'],
            'questions.*.options' => ['required', 'array', 'min:2'],
            'questions.*.correct_option_index' => ['required', 'integer', 'min:0'],
        ]);

        $course = Course::findOrFail($validated['course_id']);
        if ($course->instructor_id !== $user->id && !$user->isAdmin()) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        // Create Quiz
        $quiz = Quiz::create([
            'course_id' => $course->id,
            'title' => $validated['title'],
            'description' => $validated['description'] ?? null,
            'passing_score' => $validated['passing_score'],
        ]);

        // Create Questions
        foreach ($validated['questions'] as $qData) {
            $quiz->questions()->create([
                'question_text' => $qData['question_text'],
                'options' => $qData['options'],
                'correct_option_index' => $qData['correct_option_index'],
            ]);
        }

        return response()->json([
            'message' => 'Quiz created successfully.',
            'quiz' => $quiz->load('questions')
        ], 201);
    }
}
