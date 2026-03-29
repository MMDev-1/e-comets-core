<?php

namespace App\Services\Ai;

use Illuminate\Support\Facades\Http;
use RuntimeException;

/**
 * OpenAI-compatible chat completions (legacy Lovable gateway shape: choices[0].message.content, usage.*).
 */
final class OpenAiChatCompletionClient
{
    /**
     * @param  list<array{role: string, content: string}>  $messages
     * @return array{content: string, input_tokens: int, output_tokens: int, total_tokens: int, model: string}
     */
    public function complete(array $messages, bool $jsonMode = true): array
    {
        $key = config('services.openai.api_key');
        $model = (string) config('services.openai.model', 'gpt-4o-mini');
        $base = rtrim((string) config('services.openai.base_url', 'https://api.openai.com/v1'), '/');

        if ($key === null || $key === '') {
            return $this->stubResponse($model);
        }

        $payload = [
            'model' => $model,
            'messages' => $messages,
        ];
        if ($jsonMode) {
            $payload['response_format'] = ['type' => 'json_object'];
        }

        $res = Http::timeout(120)
            ->withToken($key)
            ->acceptJson()
            ->post($base.'/chat/completions', $payload);

        if (! $res->successful()) {
            throw new RuntimeException('AI provider error: HTTP '.$res->status());
        }

        /** @var array<string, mixed> $json */
        $json = $res->json();
        $choice = $json['choices'][0] ?? null;
        $message = is_array($choice) ? ($choice['message'] ?? null) : null;
        $content = is_array($message) ? (string) ($message['content'] ?? '') : '';
        if ($content === '') {
            throw new RuntimeException('Empty AI response.');
        }

        /** @var array<string, mixed>|null $usage */
        $usage = $json['usage'] ?? null;
        $in = (int) (is_array($usage) ? ($usage['prompt_tokens'] ?? 0) : 0);
        $out = (int) (is_array($usage) ? ($usage['completion_tokens'] ?? 0) : 0);

        return [
            'content' => $content,
            'input_tokens' => $in,
            'output_tokens' => $out,
            'total_tokens' => $in + $out,
            'model' => $model,
        ];
    }

    /**
     * @return array{content: string, input_tokens: int, output_tokens: int, total_tokens: int, model: string}
     */
    private function stubResponse(string $model): array
    {
        $payload = [
            'meta_title' => 'Stub SEO title under fifty chars',
            'meta_description' => 'Stub meta description for local/testing without OPENAI_API_KEY.',
            'seo_keywords' => ['stub', 'demo', 'product', 'store', 'quality'],
            'short_description' => 'Stub short description for automated tests.',
            'description' => '<p>Stub long description. Configure OPENAI_API_KEY for real output.</p>',
        ];

        return [
            'content' => json_encode($payload, JSON_THROW_ON_ERROR),
            'input_tokens' => 12,
            'output_tokens' => 64,
            'total_tokens' => 76,
            'model' => $model.'-stub',
        ];
    }
}
