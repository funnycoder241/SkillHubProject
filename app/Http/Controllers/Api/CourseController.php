<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Bookmark;
use App\Models\Review;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class CourseController extends Controller
{
    /**
     * Display a listing of published courses with searching, filtering, and sorting.
     */
    public function index(Request $request): JsonResponse
    {
        $query = Course::where('status', 'published')
            ->with(['instructor', 'category']);

        // Search by keyword
        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
            });
        }

        // Filter by category slug
        if ($request->filled('category')) {
            $categorySlug = $request->input('category');
            $query->whereHas('category', function ($q) use ($categorySlug) {
                $q->where('slug', $categorySlug);
            });
        }

        // Filter by level
        if ($request->filled('level')) {
            $query->where('level', $request->input('level'));
        }

        // Sorting
        $sort = $request->input('sort', 'latest');
        if ($sort === 'price_asc') {
            $query->orderBy('price', 'asc');
        } elseif ($sort === 'price_desc') {
            $query->orderBy('price', 'desc');
        } else {
            $query->orderBy('created_at', 'desc'); // default latest
        }

        $courses = $query->paginate(12);

        return response()->json($courses);
    }

    /**
     * Display a specific course by slug.
     */
    public function show(Request $request, string $slug): JsonResponse
    {
        $course = Course::where('slug', $slug)
            ->with(['instructor', 'category', 'lessons'])
            ->firstOrFail();

        // Restrict access to drafts/pending courses
        if ($course->status !== 'published') {
            $user = $request->user('sanctum');
            if (!$user || ($user->id !== $course->instructor_id && !$user->isAdmin())) {
                abort(403, 'This course is currently not published and cannot be accessed.');
            }
        }

        // Check enrollment, bookmark, review status if user is authenticated
        $isEnrolled = false;
        $isBookmarked = false;
        $userReview = null;
        $progressPercent = 0;

        if ($user = $request->user('sanctum')) {
            $enrollment = Enrollment::where('user_id', $user->id)
                ->where('course_id', $course->id)
                ->first();

            if ($enrollment) {
                $isEnrolled = true;
                $progressPercent = $enrollment->progress_percent;
            }

            $isBookmarked = Bookmark::where('user_id', $user->id)
                ->where('course_id', $course->id)
                ->exists();

            $userReview = Review::where('user_id', $user->id)
                ->where('course_id', $course->id)
                ->first();
        }

        return response()->json([
            'course' => $course,
            'is_enrolled' => $isEnrolled,
            'progress_percent' => $progressPercent,
            'is_bookmarked' => $isBookmarked,
            'user_review' => $userReview
        ]);
    }

    /**
     * Store a newly created course (Instructor only).
     */
    public function store(Request $request): JsonResponse
    {
        if (!$request->user()->isInstructor()) {
            return response()->json(['message' => 'Unauthorized. Only instructors can create courses.'], 403);
        }

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string'],
            'thumbnail_path' => ['nullable', 'string', 'url', 'max:2048'],
            'category_id' => ['required', 'exists:categories,id'],
            'level' => ['required', 'in:beginner,intermediate,advanced'],
            'duration' => ['required', 'integer', 'min:1'],
            'price' => ['required', 'numeric', 'min:0'],
        ]);

        $slug = Str::slug($validated['title']);
        $originalSlug = $slug;
        $count = 1;
        while (Course::where('slug', $slug)->exists()) {
            $slug = $originalSlug . '-' . $count++;
        }

        $course = Course::create([
            'title' => $validated['title'],
            'slug' => $slug,
            'description' => $validated['description'],
            'thumbnail_path' => $validated['thumbnail_path'] ?? 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80',
            'instructor_id' => $request->user()->id,
            'category_id' => $validated['category_id'],
            'level' => $validated['level'],
            'duration' => $validated['duration'],
            'price' => $validated['price'],
            'status' => 'draft', // Draft by default, needs approval
        ]);

        return response()->json([
            'message' => 'Course created successfully as draft.',
            'course' => $course
        ], 201);
    }

    /**
     * Update the specified course (Instructor or Admin).
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $course = Course::findOrFail($id);
        $user = $request->user();

        if ($user->id !== $course->instructor_id && !$user->isAdmin()) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string'],
            'thumbnail_path' => ['nullable', 'string', 'url', 'max:2048'],
            'category_id' => ['required', 'exists:categories,id'],
            'level' => ['required', 'in:beginner,intermediate,advanced'],
            'duration' => ['required', 'integer', 'min:1'],
            'price' => ['required', 'numeric', 'min:0'],
            'status' => ['sometimes', 'in:draft,pending_approval,published'],
        ]);

        if ($course->title !== $validated['title']) {
            $slug = Str::slug($validated['title']);
            $originalSlug = $slug;
            $count = 1;
            while (Course::where('slug', $slug)->where('id', '!=', $course->id)->exists()) {
                $slug = $originalSlug . '-' . $count++;
            }
            $course->slug = $slug;
        }

        $course->update($validated);

        return response()->json([
            'message' => 'Course updated successfully.',
            'course' => $course
        ]);
    }

    /**
     * Delete the specified course (Instructor or Admin).
     */
    public function destroy(Request $request, int $id): JsonResponse
    {
        $course = Course::findOrFail($id);
        $user = $request->user();

        if ($user->id !== $course->instructor_id && !$user->isAdmin()) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        $course->delete();

        return response()->json(['message' => 'Course deleted successfully.']);
    }

    /**
     * Fetch course for editing.
     */
    public function edit(Request $request, int $id): JsonResponse
    {
        $course = Course::with('lessons')->findOrFail($id);
        $user = $request->user();

        if ($user->id !== $course->instructor_id && !$user->isAdmin()) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        return response()->json($course);
    }

    /**
     * Fetch all available categories.
     */
    public function categories(): JsonResponse
    {
        return response()->json(Category::all());
    }
}
