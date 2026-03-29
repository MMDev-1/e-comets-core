<?php

namespace App\Jobs;

use App\Mail\PlatformAnnouncementMail;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Mail;

class SendPlatformAnnouncementMailJob implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public string $email,
        public string $mailSubject,
        public string $plainBody,
    ) {}

    public function handle(): void
    {
        if ($this->email === '') {
            return;
        }

        Mail::to($this->email)->send(new PlatformAnnouncementMail($this->mailSubject, $this->plainBody));
    }
}
