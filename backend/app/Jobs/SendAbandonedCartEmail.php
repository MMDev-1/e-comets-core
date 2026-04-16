<?php
namespace App\Jobs;
use App\Services\EmailService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
class SendAbandonedCartEmail implements ShouldQueue {
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;
    public int $tries = 2;
    public function __construct(public string $cartId) {}
    public function handle(EmailService $emailService): void { $emailService->sendAbandonedCartEmail($this->cartId); }
}
