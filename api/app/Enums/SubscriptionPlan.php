<?php

namespace App\Enums;

enum SubscriptionPlan: string
{
    case Starter = 'starter';
    case Grow = 'grow';
    case Business = 'business';
    case Enterprise = 'enterprise';
}
