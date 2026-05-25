<?php

use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\CourseController;
use App\Http\Controllers\Api\EnrollmentController;
use App\Http\Controllers\Api\LessonController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\UploadController;
use App\Http\Controllers\Api\QuizController;
use App\Http\Controllers\Api\CommentController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| is assigned the "api" middleware group. Enjoy building your API!
|
*/

// Public Routes
Route::get('/courses', [CourseController::class, 'index']);
Route::get('/courses/categories', [CourseController::class, 'categories']);
Route::get('/courses/{slug}', [CourseController::class, 'show']);

// Protected API Routes
Route::middleware(['auth:sanctum', 'blocked'])->group(function () {
    // Current User Profile details
    Route::get('/user', function (Request $request) {
        return $request->user();
    });
    Route::put('/profile', [ProfileController::class, 'update']);

    // File Uploads
    Route::post('/upload', [UploadController::class, 'upload']);

    // Dashboards
    Route::get('/student/dashboard', [EnrollmentController::class, 'studentDashboard']);
    Route::get('/instructor/dashboard', [EnrollmentController::class, 'instructorDashboard']);
    
    // Notifications
    Route::post('/notifications/read', [EnrollmentController::class, 'markNotificationsRead']);

    // Course Interactions
    Route::post('/courses/{id}/enroll', [EnrollmentController::class, 'enroll']);
    Route::post('/courses/{id}/bookmark', [EnrollmentController::class, 'bookmark']);
    Route::post('/courses/{id}/review', [EnrollmentController::class, 'review']);
    Route::post('/lessons/{id}/progress', [EnrollmentController::class, 'toggleProgress']);

    // Quizzes
    Route::get('/courses/{courseId}/quizzes', [QuizController::class, 'index']);
    Route::post('/quizzes', [QuizController::class, 'store']);
    Route::post('/quizzes/{id}/attempt', [QuizController::class, 'attempt']);

    // Comments / Discussion Threads
    Route::get('/lessons/{lessonId}/comments', [CommentController::class, 'index']);
    Route::post('/lessons/{lessonId}/comments', [CommentController::class, 'store']);

    // Course Management (Instructors or Admin only via controller verification)
    Route::post('/courses', [CourseController::class, 'store']);
    Route::get('/courses/{id}/edit', [CourseController::class, 'edit']);
    Route::put('/courses/{id}', [CourseController::class, 'update']);
    Route::delete('/courses/{id}', [CourseController::class, 'destroy']);

    // Lesson Management
    Route::post('/courses/{courseId}/lessons', [LessonController::class, 'store']);
    Route::put('/lessons/{id}', [LessonController::class, 'update']);
    Route::delete('/lessons/{id}', [LessonController::class, 'destroy']);

    // Admin Specific Operations
    Route::prefix('admin')->group(function () {
        Route::get('/dashboard', [AdminController::class, 'dashboard']);
        Route::get('/courses/pending', [AdminController::class, 'pendingCourses']);
        Route::post('/courses/{id}/approve', [AdminController::class, 'approveCourse']);
        Route::get('/users', [AdminController::class, 'users']);
        Route::put('/users/{id}/role', [AdminController::class, 'updateUserRole']);
        Route::delete('/users/{id}', [AdminController::class, 'deleteUser']);
        Route::post('/users/{id}/ban', [AdminController::class, 'toggleBan']);
    });
});

