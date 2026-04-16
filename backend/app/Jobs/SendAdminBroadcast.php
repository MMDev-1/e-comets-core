<?php
namespace App\Jobs;
use App\Services\EmailService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
class SendAdminBroadcast implements ShouldQueue {
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;
    public function __construct(public string $subject, public string $content, public string $target = 'all') {}
    public function handle(EmailService $emailService): void { $emailService->sendAdminBroadcast($this->subject, $this->content, $this->target); }
}
