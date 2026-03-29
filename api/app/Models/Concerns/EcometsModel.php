<?php

namespace App\Models\Concerns;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

/**
 * Base for domain tables migrated from Supabase (UUID PKs, no auto-increment).
 */
abstract class EcometsModel extends Model
{
    use HasUuids;

    protected $keyType = 'string';

    public $incrementing = false;
}
