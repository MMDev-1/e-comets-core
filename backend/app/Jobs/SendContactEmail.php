<?php
namespace App\Jobs;
use App\Services\EmailService;
use App\Models\Store;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
class SendContactEmail implements ShouldQueue {
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;
    public function __construct(public Store $store, public array $data) {}
    public function handle(EmailService $emailService): void { $emailService->sendContactEmail($this->store, $this->data); }
}
