<?php

declare(strict_types=1);

namespace Netmarket\HeadlessCore\Integrations;

use WP_REST_Request;
use WP_REST_Response;

final class SocialContact
{
    /**
     * @param array<string, mixed> $routes
     *  @return array<string, mixed>
     */
    public static function register(array $routes): array
    {
        $route = '/netmarket/v1/forms/contact';
        if (isset($routes[$route][0]['callback']) && is_callable($routes[$route][0]['callback'])) {
            $callback = $routes[$route][0]['callback'];
            $routes[$route][0]['callback'] = static fn (WP_REST_Request $request): WP_REST_Response => self::handle($request, $callback);
        }
        return $routes;
    }

    /** @param callable(WP_REST_Request): WP_REST_Response $callback */
    public static function handle(WP_REST_Request $request, callable $callback): WP_REST_Response
    {
        $data = $request->get_json_params();
        if (! is_array($data)) {
            return $callback($request);
        }
        $text = static fn (mixed $value): string => is_string($value) ? sanitize_text_field($value) : '';
        $source = esc_url_raw($text($data['sourceUrl'] ?? null));
        if (($data['service'] ?? '') !== 'gestione-social' || ! AdvertisingWebhook::isSocialAnalysis($source)) {
            return $callback($request);
        }

        $phone = trim($text($data['phone'] ?? null));
        $digits = preg_replace('/[^0-9]/', '', $phone) ?? '';
        if (strlen($digits) < 6 || strlen($digits) > 15 || strlen($phone) > 40 || preg_match('/\A\+?[0-9 .()\-]+\z/', $phone) !== 1) {
            return new WP_REST_Response([
                'code' => 'validation_failed',
                'message' => 'Inserisci un numero di telefono valido.',
                'fields' => ['phone' => 'invalid_phone'],
            ], 422);
        }

        $requestId = '';
        $cc = static function (array $mail) use (&$requestId): array {
            if (! preg_match('/^Request ID: ([0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}|nmhc_[a-z0-9.]+)$/mi', (string) ($mail['message'] ?? ''), $matches)) {
                return $mail;
            }
            $requestId = $matches[1];
            $headers = is_array($mail['headers']) ? $mail['headers'] : preg_split('/\r?\n/', (string) $mail['headers']);
            foreach ($headers ?: [] as $header) {
                if (strcasecmp(trim($header), 'Cc: giacomo@netmarket.it') === 0) {
                    return $mail;
                }
            }
            $headers[] = 'Cc: giacomo@netmarket.it';
            $mail['headers'] = $headers;
            return $mail;
        };
        add_filter('wp_mail', $cc);
        try {
            $response = $callback($request);
        } finally {
            remove_filter('wp_mail', $cc);
        }

        $result = $response->get_data();
        if ($requestId === '' || $response->get_status() !== 200 || ! is_array($result) || ($result['success'] ?? false) !== true) {
            return $response;
        }

        $social = is_array($data['social'] ?? null) ? $data['social'] : [];
        $submittedUtm = is_array($data['utm'] ?? null) ? $data['utm'] : [];
        $utm = [];
        foreach (['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as $name) {
            $value = $text($submittedUtm[$name] ?? null);
            if ($value !== '') {
                $utm[$name] = mb_substr($value, 0, 250);
            }
        }
        AdvertisingWebhook::deliver([
            'request_id' => $requestId,
            'name' => $text($data['name'] ?? null),
            'email' => sanitize_email($text($data['email'] ?? null)),
            'company' => $text($data['company'] ?? null),
            'phone' => $phone,
            'message' => sanitize_textarea_field(is_string($data['message'] ?? null) ? $data['message'] : ''),
            'service' => 'gestione-social',
            'objective' => $text($social['goal'] ?? null),
            'sector' => $text($social['sector'] ?? null),
            'profile' => $text($social['profile'] ?? null),
            'sourceUrl' => $source,
            'referrer' => esc_url_raw($text($data['referrer'] ?? null)),
            'utm' => $utm,
            'privacyConsent' => true,
            'marketingConsent' => filter_var($data['marketingConsent'] ?? false, FILTER_VALIDATE_BOOL),
            'submitted_at' => gmdate('c'),
        ]);
        return $response;
    }
}
