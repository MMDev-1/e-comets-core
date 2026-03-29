<?php

namespace App\Services\Ai;

use App\Models\AiContext;
use App\Models\AiExecutionLog;
use App\Models\Store;
use App\Models\User;
use JsonException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use Throwable;

/**
 * Merchant AI product copy — parity with Supabase generate-product-content + governance hooks.
 */
final class AiProductContentService
{
    public function __construct(
        private readonly AiEntitlementsService $entitlements,
        private readonly OpenAiChatCompletionClient $openAi,
    ) {}

    /**
     * @return array{content: array<string, mixed>, usage: array<string, mixed>}
     */
    public function generate(
        Store $store,
        User $user,
        string $type,
        string $productName,
        ?string $shortDescription,
        ?string $category,
    ): array {
        $this->entitlements->assertMerchantMayRunAi($store);

        $context = AiContext::query()->where('store_id', $store->id)->first();
        $systemPrompt = $this->buildSystemPrompt($store, $context);
        $userPrompt = $this->buildUserPrompt($type, $store, $productName, $shortDescription, $category);

        $started = microtime(true);
        $validationErrors = [];

        try {
            $raw = $this->openAi->complete([
                ['role' => 'system', 'content' => $systemPrompt],
                ['role' => 'user', 'content' => $userPrompt],
            ], true);

            $executionMs = (int) round((microtime(true) - $started) * 1000);

            try {
                $parsed = $this->parseModelJson($raw['content']);
            } catch (JsonException) {
                AiExecutionLog::query()->create([
                    'store_id' => $store->id,
                    'user_id' => $user->id,
                    'prompt_template_id' => null,
                    'function_name' => 'generate-product-content',
                    'input_tokens' => $raw['input_tokens'],
                    'output_tokens' => $raw['output_tokens'],
                    'total_tokens' => $raw['total_tokens'],
                    'model' => $raw['model'],
                    'request_payload' => ['type' => $type, 'product_name' => $productName],
                    'response_content' => mb_substr($raw['content'], 0, 5000),
                    'response_valid' => false,
                    'validation_errors' => ['Failed to parse AI response as JSON'],
                    'execution_time_ms' => $executionMs,
                    'cost_estimate' => round($raw['total_tokens'] * 0.00001, 6),
                    'created_at' => now(),
                ]);
                abort(422, 'Failed to parse AI response as JSON.');
            }

            $validationErrors = $this->validateForbiddenWords($parsed, $context);

            AiExecutionLog::query()->create([
                'store_id' => $store->id,
                'user_id' => $user->id,
                'prompt_template_id' => null,
                'function_name' => 'generate-product-content',
                'input_tokens' => $raw['input_tokens'],
                'output_tokens' => $raw['output_tokens'],
                'total_tokens' => $raw['total_tokens'],
                'model' => $raw['model'],
                'request_payload' => [
                    'type' => $type,
                    'product_name' => $productName,
                ],
                'response_content' => mb_substr($raw['content'], 0, 5000),
                'response_valid' => $validationErrors === [],
                'validation_errors' => $validationErrors === [] ? null : $validationErrors,
                'execution_time_ms' => $executionMs,
                'cost_estimate' => round($raw['total_tokens'] * 0.00001, 6),
                'created_at' => now(),
            ]);

            if ($validationErrors !== []) {
                abort(422, implode(' ', $validationErrors));
            }

            $this->entitlements->recordSuccessfulRequest($store);

            $snap = $this->entitlements->usageSnapshot($store);
            $snap['requests_used'] = $this->entitlements->storeRequestsUsedThisMonth($store);

            return [
                'content' => $parsed,
                'usage' => $snap,
            ];
        } catch (Throwable $e) {
            if ($e instanceof HttpExceptionInterface) {
                throw $e;
            }
            $executionMs = (int) round((microtime(true) - $started) * 1000);
            AiExecutionLog::query()->create([
                'store_id' => $store->id,
                'user_id' => $user->id,
                'prompt_template_id' => null,
                'function_name' => 'generate-product-content',
                'input_tokens' => null,
                'output_tokens' => null,
                'total_tokens' => null,
                'model' => (string) config('services.openai.model', 'gpt-4o-mini'),
                'request_payload' => ['type' => $type],
                'response_content' => null,
                'response_valid' => false,
                'validation_errors' => [$e->getMessage()],
                'execution_time_ms' => $executionMs,
                'cost_estimate' => null,
                'created_at' => now(),
            ]);

            throw $e;
        }
    }

    private function buildSystemPrompt(Store $store, ?AiContext $context): string
    {
        $base = 'You are an expert e-commerce SEO and product content specialist.';
        if ($context !== null) {
            $keywords = is_array($context->keywords) ? implode(', ', $context->keywords) : '';
            $forbidden = is_array($context->forbidden_words) ? implode(', ', $context->forbidden_words) : '';
            $base .= "\n\nBrand Context:\n";
            $base .= '- Brand Name: '.($context->brand_name ?: $store->name)."\n";
            $base .= '- Brand Tone: '.($context->brand_tone ?: 'professional')."\n";
            $base .= '- Industry: '.($context->industry ?: 'General')."\n";
            $base .= '- Target Audience: '.($context->target_audience ?: 'General consumers')."\n";
            $base .= '- Keywords to use: '.($keywords !== '' ? $keywords : 'none specified')."\n";
            $base .= '- Words to avoid: '.($forbidden !== '' ? $forbidden : 'none')."\n";
            if ($context->custom_instructions) {
                $base .= '- Special Instructions: '.$context->custom_instructions."\n";
            }
        }
        $base .= "\n\nGenerate compelling, SEO-optimized content for products. Always respond in valid JSON only.";

        return $base;
    }

    private function buildUserPrompt(
        string $type,
        Store $store,
        string $productName,
        ?string $shortDescription,
        ?string $category,
    ): string {
        $lines = [
            'Product Name: '.$productName,
        ];
        if ($shortDescription) {
            $lines[] = 'Short Description: '.$shortDescription;
        }
        if ($category) {
            $lines[] = 'Category: '.$category;
        }
        $lines[] = 'Store: '.$store->name;
        $block = implode("\n", $lines);

        if ($type === 'description') {
            return "Improve this product description:\n\n{$block}\n\nReturn a JSON object with:\n{\n  \"short_description\": \"Engaging 1-2 sentence product summary\",\n  \"description\": \"Detailed product description with benefits and features, 2-3 paragraphs (HTML allowed)\"\n}";
        }

        return "Generate SEO-optimized content for this product:\n\n{$block}\n\nReturn a JSON object with:\n{\n  \"meta_title\": \"SEO title under 60 chars with main keyword\",\n  \"meta_description\": \"Compelling meta description under 160 chars\",\n  \"seo_keywords\": [\"keyword1\", \"keyword2\", \"keyword3\", \"keyword4\", \"keyword5\"],\n  \"short_description\": \"Engaging 1-2 sentence product summary\",\n  \"description\": \"Detailed product description with benefits, 2-3 paragraphs (HTML allowed)\"\n}";
    }

    /**
     * @return array<string, mixed>
     */
    /**
     * @return array<string, mixed>
     */
    private function parseModelJson(string $content): array
    {
        if (preg_match('/```(?:json)?\s*([\s\S]*?)\s*```/', $content, $m) === 1) {
            $content = trim($m[1]);
        }

        /** @var array<string, mixed> */
        return json_decode(trim($content), true, 512, JSON_THROW_ON_ERROR);
    }

    /**
     * @param  array<string, mixed>  $parsed
     * @return list<string>
     */
    private function validateForbiddenWords(array $parsed, ?AiContext $context): array
    {
        if ($context === null || ! is_array($context->forbidden_words) || $context->forbidden_words === []) {
            return [];
        }

        $blob = strtolower(json_encode($parsed));
        $found = [];
        foreach ($context->forbidden_words as $word) {
            if (! is_string($word) || $word === '') {
                continue;
            }
            if (str_contains($blob, strtolower($word))) {
                $found[] = $word;
            }
        }

        if ($found === []) {
            return [];
        }

        return ['Contains forbidden words: '.implode(', ', $found)];
    }
}
