<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Illuminate\Support\Facades\Auth;

abstract class TestCase extends BaseTestCase
{
    protected function tearDown(): void
    {
        if ($this->app?->bound('auth')) {
            Auth::guard('sanctum')->forgetUser();
        }

        parent::tearDown();
    }
}
