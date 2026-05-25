<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class UploadController extends Controller
{
    /**
     * Handle local file uploads and return resource public URL.
     */
    public function upload(Request $request): JsonResponse
    {
        $request->validate([
            'file' => ['required', 'file', 'mimes:jpeg,png,jpg,gif,pdf,zip,mp4', 'max:10240'], // Max 10MB
        ]);

        if ($request->file('file')->isValid()) {
            $path = $request->file('file')->store('uploads', 'public');
            $url = asset('storage/' . $path);

            return response()->json([
                'message' => 'File uploaded successfully.',
                'url' => $url,
                'path' => $path
            ]);
        }

        return response()->json(['message' => 'Invalid file upload.'], 400);
    }
}
