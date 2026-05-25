<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Notification;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminController extends Controller
{
    /**
     * Get admin dashboard analytical overview.
     */
    public function dashboard(Request $request): JsonResponse
    {
        if (!$request->user()->isAdmin()) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        // Metrics
        $totalUsers = User::count();
        $totalInstructors = User::where('role', 'instructor')->count();
        $totalStudents = User::where('role', 'student')->count();
        $totalCourses = Course::count();
        $totalEnrollments = Enrollment::count();
        $totalRevenue = Enrollment::sum('price_paid');

        // Pending approvals
        $pendingCourses = Course::where('status', 'pending_approval')
            ->with(['instructor', 'category'])
            ->get();

        // Recent users
        $recentUsers = User::orderBy('created_at', 'desc')
            ->take(5)
            ->get();

        return response()->json([
            'analytics' => [
                'total_users' => $totalUsers,
                'total_instructors' => $totalInstructors,
                'total_students' => $totalStudents,
                'total_courses' => $totalCourses,
                'total_enrollments' => $totalEnrollments,
                'total_revenue' => round($totalRevenue, 2),
            ],
            'pending_courses' => $pendingCourses,
            'recent_users' => $recentUsers,
        ]);
    }

    /**
     * Get list of pending course approvals.
     */
    public function pendingCourses(Request $request): JsonResponse
    {
        if (!$request->user()->isAdmin()) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        $pending = Course::where('status', 'pending_approval')
            ->with(['instructor', 'category'])
            ->get();

        return response()->json($pending);
    }

    /**
     * Approve and publish a course.
     */
    public function approveCourse(Request $request, int $id): JsonResponse
    {
        if (!$request->user()->isAdmin()) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        $course = Course::findOrFail($id);
        $course->update(['status' => 'published']);

        // Notify instructor
        Notification::create([
            'user_id' => $course->instructor_id,
            'title' => 'Course Approved!',
            'message' => "Congratulations! Your course \"{$course->title}\" has been approved and is now live in the catalog.",
            'type' => 'approval',
        ]);

        return response()->json([
            'message' => 'Course approved and published successfully.',
            'course' => $course
        ]);
    }

    /**
     * Get list of users with details.
     */
    public function users(Request $request): JsonResponse
    {
        if (!$request->user()->isAdmin()) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        $users = User::withCount(['courses', 'enrollments'])
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($users);
    }

    /**
     * Update user role.
     */
    public function updateUserRole(Request $request, int $id): JsonResponse
    {
        if (!$request->user()->isAdmin()) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        $request->validate([
            'role' => ['required', 'string', 'in:student,instructor,admin']
        ]);

        $user = User::findOrFail($id);
        
        // Prevent editing own role
        if ($user->id === $request->user()->id) {
            return response()->json(['message' => 'You cannot update your own role.'], 400);
        }

        $user->update(['role' => $request->input('role')]);

        return response()->json([
            'message' => 'User role updated successfully.',
            'user' => $user
        ]);
    }

    /**
     * Delete user from platform.
     */
    public function deleteUser(Request $request, int $id): JsonResponse
    {
        if (!$request->user()->isAdmin()) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        $user = User::findOrFail($id);

        if ($user->id === $request->user()->id) {
            return response()->json(['message' => 'You cannot delete yourself.'], 400);
        }

        $user->delete();

        return response()->json(['message' => 'User deleted successfully.']);
    }

    /**
     * Toggle user deactivation/ban status.
     */
    public function toggleBan(Request $request, int $id): JsonResponse
    {
        if (!$request->user()->isAdmin()) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        $user = User::findOrFail($id);

        if ($user->id === $request->user()->id) {
            return response()->json(['message' => 'You cannot deactivate your own account.'], 400);
        }

        if ($user->banned_at) {
            $user->update(['banned_at' => null]);
            $banned = false;
            $message = 'User account activated successfully.';
        } else {
            $user->update(['banned_at' => now()]);
            $banned = true;
            $message = 'User account deactivated successfully.';
        }

        return response()->json([
            'message' => $message,
            'banned' => $banned,
            'user' => $user
        ]);
    }
}
