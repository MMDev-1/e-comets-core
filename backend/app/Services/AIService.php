<?php

namespace App\Services;

use App\Models\AiUsage;
use App\Models\Store;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class AIService
{
    private string $apiKey;
    private string $apiUrl;

    // Plan limits (mirrors src/lib/planConfig.ts)
    private const PLAN_LIMITS = [
        'starter'    => 10,
        'grow'       => 200,
        'business'   => 1000,
        'enterprise' => 9999,
    ];

    public function __construct()
    {
        $this->apiKey = config('services.ai.key', env('AI_API_KEY'));
        $this->apiUrl = config('services.ai.url', env('AI_API_URL'));
    }

    /**
     * Generate marketing content for a store section.
     */
    public function generateContent(string $storeId, string $type, array $context = []): string
    {
        $this->checkAndIncrementUsage($storeId);

        $prompt = $this->buildContentPrompt($type, $context);
        return $this->callGemini($prompt);
    }

    /**
     * Generate product description and attributes.
     */
    public function generateProductContent(string $storeId, array $product): array
    {
        $this->checkAndIncrementUsage($storeId);

        $prompt = "Generate a compelling product description and short description for an e-commerce product.\n\n"
                . "Product Name: {$product['product_name']}\n"
                . "Type: {$product['product_type'] ?? 'general'}\n\n"
                . "Return a JSON object with: { \"description\": \"...\", \"short_description\": \"...\", \"tags\": [\"tag1\", \"tag2\"] }";

        $raw = $this->callGemini($prompt);

        return $this->parseJsonResponse($raw, [
            'description'       => '',
            'short_description' => '',
            'tags'              => [],
        ]);
    }

    /**
     * Generate homepage layout sections for a store.
     */
    public function generateHomepage(Store $store): array
    {
        $this->checkAndIncrementUsage($store->id);

        $prompt = "Generate a homepage layout JSON for an e-commerce store.\n\n"
                . "Store: {$store->name}\n"
                . "Theme: {$store->theme}\n"
                . "Description: {$store->description}\n\n"
                . "Return a JSON array of page sections with types like: hero, featured_products, categories, testimonials, newsletter, banner.";

        $raw = $this->callGemini($prompt);

        return $this->parseJsonResponse($raw, []);
    }

    /**
     * Get AI product recommendations.
     */
    public function recommend(string $storeId, array $context): array
    {
        $this->checkAndIncrementUsage($storeId);

        $prompt = "Based on the following e-commerce context, suggest 4-6 product recommendation strategies.\n\n"
                . "Context: " . json_encode($context) . "\n\n"
                . "Return a JSON array of recommended product IDs and reasoning.";

        $raw = $this->callGemini($prompt);

        return $this->parseJsonResponse($raw, []);
    }

    /**
     * AI auto-reply for offline support chat.
     */
    public function chatReply(string $storeId, string $message): string
    {
        // Note: chat replies don't count toward usage limits
        $prompt = "You are a helpful customer support assistant for an online store.\n\n"
                . "Customer message: {$message}\n\n"
                . "Provide a helpful, friendly, and concise response. Keep it under 3 sentences.";

        return $this->callGemini($prompt);
    }

    /**
     * AI-suggested reply for support agents.
     */
    public function suggestReply(string $storeId, array $messages): string
    {
        $conversation = collect($messages)->map(fn($m) =>
            "{$m['sender_type']}: {$m['message']}"
        )->join("\n");

        $prompt = "You are a customer support agent. Based on this conversation, suggest a helpful reply.\n\n"
                . "Conversation:\n{$conversation}\n\n"
                . "Suggest a reply:";

        return $this->callGemini($prompt);
    }

    // ─────────────────────────────────────────────
    // Private helpers
    // ─────────────────────────────────────────────

    private function callGemini(string $prompt): string
    {
        if (empty($this->apiKey)) {
            return 'AI service not configured. Please add AI_API_KEY to your .env file.';
        }

        try {
            $response = Http::withHeaders(['Content-Type' => 'application/json'])
                ->timeout(30)
                ->post("{$this->apiUrl}?key={$this->apiKey}", [
                    'contents' => [
                        ['parts' => [['text' => $prompt]]]
                    ],
                    'generationConfig' => [
                        'temperature' => 0.7,
                        'maxOutputTokens' => 1024,
                    ],
                ]);

            if ($response->successful()) {
                $data = $response->json();
                return $data['candidates'][0]['content']['parts'][0]['text'] ?? '';
            }

            Log::error('Gemini API error', ['status' => $response->status(), 'body' => $response->body()]);
            return 'AI generation failed. Please try again.';
        } catch (\Throwable $e) {
            Log::error('Gemini request failed', ['error' => $e->getMessage()]);
            return 'AI service temporarily unavailable.';
        }
    }

    private function checkAndIncrementUsage(string $storeId): void
    {
        $store     = Store::find($storeId);
        $plan      = $store?->subscription_plan ?? 'starter';
        $limit     = self::PLAN_LIMITS[$plan] ?? 10;
        $monthYear = now()->format('Y-m');

        $usage = AiUsage::firstOrCreate(
            ['store_id' => $storeId, 'month_year' => $monthYear],
            ['requests_used' => 0, 'requests_limit' => $limit]
        );

        if ($usage->requests_used >= $usage->requests_limit) {
            throw new \RuntimeException("AI request limit reached for your plan. Upgrade to get more AI requests.");
        }

        $usage->increment('requests_used');
    }

    private function buildContentPrompt(string $type, array $context): string
    {
        return match ($type) {
            'hero'        => "Write a compelling hero section headline and subtitle for an e-commerce store. Context: " . json_encode($context),
            'newsletter'  => "Write an engaging newsletter signup section with headline and description for an online store. Context: " . json_encode($context),
            'testimonial' => "Generate 3 realistic customer testimonials for an e-commerce store. Return as JSON array. Context: " . json_encode($context),
            default       => "Generate marketing content for an e-commerce store section of type '{$type}'. Context: " . json_encode($context),
        };
    }

    private function parseJsonResponse(string $raw, mixed $default): mixed
    {
        // Extract JSON from response (Gemini sometimes wraps in markdown)
        preg_match('/```(?:json)?\s*([\s\S]*?)\s*```/', $raw, $matches);
        $jsonStr = $matches[1] ?? $raw;

        try {
            return json_decode(trim($jsonStr), true) ?? $default;
        } catch (\Throwable) {
            return $default;
        }
    }
}
