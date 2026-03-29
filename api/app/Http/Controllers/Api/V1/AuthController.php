<?php

namespace App\Http\Controllers\Api\V1;

use App\Actions\Auth\LoginUserAction;
use App\Actions\Auth\RegisterUserAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Http\Resources\AccessTokenResponseResource;
use App\Http\Resources\OperationOkResource;
use App\Http\Resources\UserResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AuthController extends Controller
{
    public function register(RegisterRequest $request, RegisterUserAction $register): JsonResponse
    {
        $user = $register->execute($request->validated());
        $token = $user->createToken('api')->plainTextToken;

        return AccessTokenResponseResource::make([
            'user' => $user,
            'token' => $token,
        ])->response()->setStatusCode(201);
    }

    public function login(LoginRequest $request, LoginUserAction $login): JsonResponse
    {
        $data = $request->validated();
        $user = $login->execute($data['email'], $data['password']);
        $token = $user->createToken('api')->plainTextToken;

        return AccessTokenResponseResource::make([
            'user' => $user,
            'token' => $token,
        ])->response();
    }

    public function user(Request $request): JsonResponse
    {
        return UserResource::make($request->user()->load('profile', 'roles'))->response();
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()?->currentAccessToken()?->delete();

        return OperationOkResource::make(null)->response();
    }
}
