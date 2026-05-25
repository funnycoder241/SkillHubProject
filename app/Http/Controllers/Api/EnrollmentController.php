<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Bookmark;
use App\Models\Certificate;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Lesson;
use App\Models\Notification;
use App\Models\Progress;
use App\Models\Review;
use App\Models\QuizAttempt;
use App\Models\Comment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class EnrollmentController extends Controller
{
    /**
     * Enroll in a course.
     */
    public function enroll(Request $request, int $courseId): JsonResponse
    {
        $user = $request->user();
        if (!$user->isStudent()) {
            return response()->json(['message' => 'Only students can enroll in courses.'], 403);
        }

        $course = Course::where('status', 'published')->findOrFail($courseId);

        // Check if already enrolled
        $existing = Enrollment::where('user_id', $user->id)
            ->where('course_id', $course->id)
            ->first();

        if ($existing) {
            return response()->json(['message' => 'You are already enrolled in this course.'], 400);
        }

        $enrollment = Enrollment::create([
            'user_id' => $user->id,
            'course_id' => $course->id,
            'price_paid' => $course->price,
        ]);

        // Send student notification
        Notification::create([
            'user_id' => $user->id,
            'title' => 'Enrolled Successfully',
            'message' => "You successfully enrolled in \"{$course->title}\". Access your curriculum from your dashboard.",
            'type' => 'enrollment',
        ]);

        // Send instructor notification
        Notification::create([
            'user_id' => $course->instructor_id,
            'title' => 'New Student Enrolled',
            'message' => "{$user->name} has enrolled in your course \"{$course->title}\".",
            'type' => 'enrollment',
        ]);

        return response()->json([
            'message' => 'Enrolled successfully.',
            'enrollment' => $enrollment->load('course')
        ], 201);
    }

    /**
     * Toggle lesson completion progress.
     */
    public function toggleProgress(Request $request, int $lessonId): JsonResponse
    {
        $user = $request->user();
        $lesson = Lesson::findOrFail($lessonId);

        // Get enrollment
        $enrollment = Enrollment::where('user_id', $user->id)
            ->where('course_id', $lesson->course_id)
            ->firstOrFail();

        $progress = Progress::where('enrollment_id', $enrollment->id)
            ->where('lesson_id', $lesson->id)
            ->first();

        $completed = false;

        if ($progress) {
            // Mark as incomplete
            $progress->delete();
            
            // Remove completion flag from enrollment if set
            if ($enrollment->completed_at) {
                $enrollment->update(['completed_at' => null]);
                
                // Delete certificate
                Certificate::where('user_id', $user->id)
                    ->where('course_id', $lesson->course_id)
                    ->delete();
            }
        } else {
            // Mark as complete
            Progress::create([
                'enrollment_id' => $enrollment->id,
                'lesson_id' => $lesson->id,
                'completed_at' => now(),
            ]);
            $completed = true;

            // Check if course is fully completed (100% progress)
            $totalLessons = $lesson->course->lessons()->count();
            $completedLessons = $enrollment->progress()->count();

            if ($totalLessons > 0 && $totalLessons === $completedLessons) {
                $enrollment->update(['completed_at' => now()]);

                // Generate certificate if not exists
                $certCode = 'CERT-' . strtoupper(Str::random(4)) . '-' . strtoupper(Str::random(4));
                Certificate::firstOrCreate(
                    ['user_id' => $user->id, 'course_id' => $lesson->course_id],
                    [
                        'certificate_code' => $certCode,
                        'issued_at' => now(),
                    ]
                );

                // Notify student
                Notification::create([
                    'user_id' => $user->id,
                    'title' => 'Course Completed!',
                    'message' => "Congratulations! You completed \"{$lesson->course->title}\" and earned a completion certificate.",
                    'type' => 'info',
                ]);
            }
        }

        return response()->json([
            'completed' => $completed,
            'progress_percent' => $enrollment->fresh()->progress_percent,
        ]);
    }

    /**
     * Fetch student dashboard data.
     */
    public function studentDashboard(Request $request): JsonResponse
    {
        $user = $request->user();

        // Enrolled courses
        $enrollments = Enrollment::where('user_id', $user->id)
            ->with(['course.instructor', 'course.category'])
            ->get();

        // Bookmarked courses
        $bookmarks = Bookmark::where('user_id', $user->id)
            ->with(['course.instructor', 'course.category'])
            ->get();

        // Certificates
        $certificates = Certificate::where('user_id', $user->id)
            ->with('course')
            ->get();

        // Unread notifications
        $notifications = Notification::where('user_id', $user->id)
            ->orderBy('created_at', 'desc')
            ->take(10)
            ->get();

        // Activity Timeline
        $timeline = collect();

        // Enrollments & completions
        foreach ($enrollments as $enrollment) {
            if ($enrollment->course) {
                $timeline->push([
                    'id' => 'enrollment_' . $enrollment->id,
                    'type' => 'enrollment',
                    'title' => 'Enrolled in ' . $enrollment->course->title,
                    'description' => 'Started your learning journey.',
                    'date' => $enrollment->created_at->toIso8601String(),
                    'timestamp' => $enrollment->created_at->timestamp,
                ]);

                if ($enrollment->completed_at) {
                    $timeline->push([
                        'id' => 'completion_' . $enrollment->id,
                        'type' => 'completion',
                        'title' => 'Completed ' . $enrollment->course->title,
                        'description' => 'Finished all course curriculum.',
                        'date' => $enrollment->completed_at->toIso8601String(),
                        'timestamp' => $enrollment->completed_at->timestamp,
                    ]);
                }
            }
        }

        // Certificates
        foreach ($certificates as $certificate) {
            if ($certificate->course) {
                $timeline->push([
                    'id' => 'certificate_' . $certificate->id,
                    'type' => 'certificate',
                    'title' => 'Earned Certificate',
                    'description' => 'Issued certificate ' . $certificate->certificate_code . ' for ' . $certificate->course->title,
                    'date' => $certificate->issued_at->toIso8601String(),
                    'timestamp' => $certificate->issued_at->timestamp,
                ]);
            }
        }

        // Quiz Attempts
        $quizAttempts = QuizAttempt::where('user_id', $user->id)
            ->with('quiz')
            ->orderBy('created_at', 'desc')
            ->take(10)
            ->get();

        foreach ($quizAttempts as $attempt) {
            if ($attempt->quiz) {
                $timeline->push([
                    'id' => 'quiz_' . $attempt->id,
                    'type' => 'quiz',
                    'title' => ($attempt->passed ? 'Passed Quiz: ' : 'Failed Quiz: ') . $attempt->quiz->title,
                    'description' => 'Scored ' . $attempt->score . '% (Passing score: ' . $attempt->quiz->passing_score . '%)',
                    'date' => $attempt->created_at->toIso8601String(),
                    'timestamp' => $attempt->created_at->timestamp,
                ]);
            }
        }

        // Reviews
        $reviews = Review::where('user_id', $user->id)
            ->with('course')
            ->orderBy('created_at', 'desc')
            ->take(10)
            ->get();

        foreach ($reviews as $review) {
            if ($review->course) {
                $timeline->push([
                    'id' => 'review_' . $review->id,
                    'type' => 'review',
                    'title' => 'Reviewed ' . $review->course->title,
                    'description' => 'Rated ' . $review->rating . ' stars: "' . Str::limit($review->review_text, 40) . '"',
                    'date' => $review->created_at->toIso8601String(),
                    'timestamp' => $review->created_at->timestamp,
                ]);
            }
        }

        // Comments
        $comments = Comment::where('user_id', $user->id)
            ->with('lesson')
            ->orderBy('created_at', 'desc')
            ->take(10)
            ->get();

        foreach ($comments as $comment) {
            if ($comment->lesson) {
                $timeline->push([
                    'id' => 'comment_' . $comment->id,
                    'type' => 'comment',
                    'title' => 'Posted in Discussion',
                    'description' => 'Replied in lesson ' . $comment->lesson->title . ': "' . Str::limit($comment->comment_text, 40) . '"',
                    'date' => $comment->created_at->toIso8601String(),
                    'timestamp' => $comment->created_at->timestamp,
                ]);
            }
        }

        // Sort by timestamp desc and take top 10
        $sortedTimeline = $timeline->sortByDesc('timestamp')->values()->take(10)->all();

        // AI Skill Recommendations
        $profile = $user->profile;
        $enrolledCategoryIds = $enrollments->pluck('course.category_id')->unique()->filter()->toArray();
        $excludeCourseIds = $enrollments->pluck('course_id')->toArray();

        $recommendationsQuery = Course::where('status', 'published')
            ->whereNotIn('id', $excludeCourseIds)
            ->with(['instructor', 'category']);

        if (!empty($enrolledCategoryIds)) {
            // Raw order expression safe for MySQL
            $catIdsString = implode(',', $enrolledCategoryIds);
            $recommendationsQuery->orderByRaw("CASE WHEN category_id IN ($catIdsString) THEN 0 ELSE 1 END");
        }

        $recommendedCourses = $recommendationsQuery->take(4)->get();

        $aiRecommendations = $recommendedCourses->map(function ($course) use ($enrolledCategoryIds, $profile) {
            $reason = 'Trending course in ' . ($course->category->name ?? 'General');
            if (!empty($enrolledCategoryIds) && in_array($course->category_id, $enrolledCategoryIds)) {
                $reason = 'Based on your interest in ' . $course->category->name;
            } elseif ($profile && !empty($profile->skills)) {
                foreach ($profile->skills as $skill) {
                    if (stripos($course->title, $skill) !== false || stripos($course->description, $skill) !== false) {
                        $reason = 'Matches your profile skill: ' . $skill;
                        break;
                    }
                }
            }
            return [
                'course' => $course,
                'reason' => $reason
            ];
        });

        return response()->json([
            'enrollments' => $enrollments,
            'bookmarks' => $bookmarks,
            'certificates' => $certificates,
            'notifications' => $notifications,
            'timeline' => $sortedTimeline,
            'recommendations' => $aiRecommendations,
        ]);
    }

    /**
     * Fetch instructor dashboard analytics and course listing.
     */
    public function instructorDashboard(Request $request): JsonResponse
    {
        $user = $request->user();
        if (!$user->isInstructor()) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        $courses = Course::where('instructor_id', $user->id)
            ->with(['category'])
            ->withCount('enrollments')
            ->get();

        // Aggregate analytics
        $totalCourses = $courses->count();
        $totalStudents = Enrollment::whereIn('course_id', $courses->pluck('id'))->count();
        $totalEarnings = Enrollment::whereIn('course_id', $courses->pluck('id'))->sum('price_paid');
        
        $reviews = Review::whereIn('course_id', $courses->pluck('id'))->get();
        $avgRating = $reviews->avg('rating') ?: 0.0;

        // Recent activity notifications
        $notifications = Notification::where('user_id', $user->id)
            ->orderBy('created_at', 'desc')
            ->take(10)
            ->get();

        return response()->json([
            'courses' => $courses,
            'analytics' => [
                'total_courses' => $totalCourses,
                'total_students' => $totalStudents,
                'total_earnings' => round($totalEarnings, 2),
                'average_rating' => round($avgRating, 1),
            ],
            'notifications' => $notifications,
        ]);
    }

    /**
     * Toggle bookmark status.
     */
    public function bookmark(Request $request, int $courseId): JsonResponse
    {
        $user = $request->user();
        $course = Course::findOrFail($courseId);

        $bookmark = Bookmark::where('user_id', $user->id)
            ->where('course_id', $course->id)
            ->first();

        if ($bookmark) {
            $bookmark->delete();
            $bookmarked = false;
        } else {
            Bookmark::create([
                'user_id' => $user->id,
                'course_id' => $course->id,
            ]);
            $bookmarked = true;
        }

        return response()->json([
            'bookmarked' => $bookmarked
        ]);
    }

    /**
     * Submit or edit a review.
     */
    public function review(Request $request, int $courseId): JsonResponse
    {
        $user = $request->user();
        $course = Course::findOrFail($courseId);

        // Verify enrollment
        $enrolled = Enrollment::where('user_id', $user->id)
            ->where('course_id', $course->id)
            ->exists();

        if (!$enrolled) {
            return response()->json(['message' => 'You must be enrolled in the course to leave a review.'], 403);
        }

        $validated = $request->validate([
            'rating' => ['required', 'integer', 'min:1', 'max:5'],
            'review_text' => ['nullable', 'string', 'max:1000'],
        ]);

        $review = Review::updateOrCreate(
            ['user_id' => $user->id, 'course_id' => $course->id],
            [
                'rating' => $validated['rating'],
                'review_text' => $validated['review_text'] ?? null,
            ]
        );

        return response()->json([
            'message' => 'Review submitted successfully.',
            'review' => $review
        ]);
    }

    /**
     * Dismiss notifications (mark as read).
     */
    public function markNotificationsRead(Request $request): JsonResponse
    {
        Notification::where('user_id', $request->user()->id)
            ->whereNull('read_at')
            ->update(['read_at' => now()]);

        return response()->json(['message' => 'All notifications marked as read.']);
    }
}
