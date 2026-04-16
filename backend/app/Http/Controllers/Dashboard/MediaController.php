<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class MediaController extends Controller
{
    /** POST /api/dashboard/media/upload */
    public function upload(Request $request): JsonResponse
    {
        $request->validate([
            'file' => 'required|file|mimes:jpeg,png,gif,webp,svg,mp4,webm|max:10240',
        ]);

        $store   = $request->user()->stores()->firstOrFail();
        $file    = $request->file('file');
        $ext     = $file->getClientOriginalExtension();
        $name    = Str::uuid() . '.' . $ext;
        $path    = "stores/{$store->id}/media/{$name}";

        Storage::disk('public')->put($path, file_get_contents($file->getRealPath()));

        $url = Storage::disk('public')->url($path);

        return response()->json(['url' => $url, 'path' => $path], 201);
    }

    /** DELETE /api/dashboard/media */
    public function destroy(Request $request): JsonResponse
    {
        $request->validate(['path' => 'required|string']);

        $store = $request->user()->stores()->firstOrFail();
        $path  = $request->input('path');

        // Security: ensure path belongs to this store
        if (!str_starts_with($path, "stores/{$store->id}/")) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        Storage::disk('public')->delete($path);

        return response()->json(['message' => 'File deleted.']);
    }
}
