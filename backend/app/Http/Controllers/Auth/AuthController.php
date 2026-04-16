<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Profile;
use App\Models\UserRole;
use App\Models\Store;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    /**
     * Register a new merchant.
     * POST /api/auth/register
     */
    public function register(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email'      => 'required|email|unique:users,email',
            'password'   => 'required|min:6',
            'full_name'  => 'required|string|max:255',
            'phone'      => 'nullable|string|max:30',
            'store_name' => 'required|string|max:255',
            'plan'       => 'nullable|in:starter,grow,business,enterprise',
        ]);

        $user  = null;
        $store = null;

        DB::transaction(function () use ($validated, &$user, &$store) {
            // Create user
            $user = User::create([
                'name'      => $validated['full_name'],
                'full_name' => $validated['full_name'],
                'phone'     => $validated['phone'] ?? null,
                'email'     => $validated['email'],
                'password'  => Hash::make($validated['password']),
            ]);

            // Create profile
            Profile::create([
                'user_id'   => $user->id,
                'email'     => $user->email,
                'full_name' => $user->full_name,
                'phone'     => $user->phone,
            ]);

            // Assign merchant role
            UserRole::create([
                'user_id' => $user->id,
                'role'    => 'merchant',
            ]);

            // Generate unique store slug
            $slug = $this->generateUniqueSlug($validated['store_name']);

            // Create store
            $store = Store::create([
                'owner_id'          => $user->id,
                'name'              => $validated['store_name'],
                'slug'              => $slug,
                'subdomain'         => $slug,
                'subscription_plan' => $validated['plan'] ?? 'starter',
                'subscription_status' => 'trial',
            ]);
        });

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'token' => $token,
            'user'  => $this->formatUser($user),
            'store' => $store,
        ], 201);
    }

    /**
     * Login user.
     * POST /api/auth/login
     */
    public function login(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email'    => 'required|email',
            'password' => 'required',
        ]);

        if (!Auth::attempt(['email' => $validated['email'], 'password' => $validated['password']])) {
            throw ValidationException::withMessages([
                'email' => ['The provided credentials are incorrect.'],
            ]);
        }

        /** @var User $user */
        $user = Auth::user();

        // Revoke old tokens to allow only one active session per device
        $user->currentAccessToken()?->delete();

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'token' => $token,
            'user'  => $this->formatUser($user),
        ]);
    }

    /**
     * Get current authenticated user.
     * GET /api/auth/me
     */
    public function me(Request $request): JsonResponse
    {
        /** @var User $user */
        $user  = $request->user();
        $store = $user->stores()->first();

        return response()->json([
            'user'  => $this->formatUser($user),
            'store' => $store,
        ]);
    }

    /**
     * Logout user.
     * POST /api/auth/logout
     */
    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Logged out successfully.']);
    }

    /**
     * Update current user profile.
     * PUT /api/auth/profile
     */
    public function updateProfile(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $validated = $request->validate([
            'full_name'  => 'nullable|string|max:255',
            'phone'      => 'nullable|string|max:30',
            'avatar_url' => 'nullable|string|url',
        ]);

        $user->update($validated);
        $user->profile?->update($validated);

        return response()->json(['user' => $this->formatUser($user)]);
    }

    /**
     * Admin: invite a new admin user.
     * POST /api/auth/invite-admin
     */
    public function inviteAdmin(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email'     => 'required|email|unique:users,email',
            'full_name' => 'required|string|max:255',
        ]);

        $tempPassword = Str::random(12);

        $user = DB::transaction(function () use ($validated, $tempPassword) {
            $user = User::create([
                'name'      => $validated['full_name'],
                'full_name' => $validated['full_name'],
                'email'     => $validated['email'],
                'password'  => Hash::make($tempPassword),
            ]);

            Profile::create([
                'user_id'   => $user->id,
                'email'     => $user->email,
                'full_name' => $user->full_name,
            ]);

            UserRole::create([
                'user_id' => $user->id,
                'role'    => 'admin',
            ]);

            return $user;
        });

        // TODO: Send invitation email with temp password

        return response()->json([
            'message'       => 'Admin invited successfully.',
            'user'          => $this->formatUser($user),
            'temp_password' => $tempPassword, // Remove in production; send via email
        ]);
    }

    /**
     * Admin: delete a user and all their data.
     * DELETE /api/auth/users/{userId}
     */
    public function deleteUser(Request $request, int $userId): JsonResponse
    {
        $target = User::findOrFail($userId);

        // Prevent self-deletion
        if ($target->id === $request->user()->id) {
            return response()->json(['message' => 'Cannot delete your own account.'], 422);
        }

        $target->delete();

        return response()->json(['message' => 'User deleted successfully.']);
    }

    // ─────────────────────────────────────────────
    // Private helpers
    // ─────────────────────────────────────────────

    private function formatUser(User $user): array
    {
        return [
            'id'         => $user->id,
            'name'       => $user->name,
            'full_name'  => $user->full_name,
            'email'      => $user->email,
            'phone'      => $user->phone,
            'avatar_url' => $user->avatar_url,
            'roles'      => $user->getRolesArray(),
        ];
    }

    private function generateUniqueSlug(string $name): string
    {
        $base  = Str::slug($name);
        $slug  = $base;
        $count = 1;

        while (Store::where('slug', $slug)->exists()) {
            $slug = "{$base}-{$count}";
            $count++;
        }

        return $slug;
    }
}
