<?php

declare(strict_types=1);

namespace Netmarket\HeadlessCore\Integrations;

/** Server-only delivery; the endpoint credential is an unautoloaded CMS option. */
final class AdvertisingWebhook
{
    public const HOOK = 'nmhc_advertising_webhook_retry';

    public static function isAdvertising(string $source): bool
    {
        return self::matchesLanding($source, '/advertising');
    }

    public static function isSocialAnalysis(string $source): bool
    {
        return self::matchesLanding($source, '/gestione-social');
    }

    private static function matchesLanding(string $source, string $path): bool
    {
        $parts = parse_url($source);
        return is_array($parts) && ($parts['scheme'] ?? '') === 'https'
            && in_array($parts['host'] ?? '', ['netmarket.it', 'staging.netmarket.it'], true)
            && rtrim($parts['path'] ?? '', '/') === $path;
    }

    public static function validEndpoint(string $url): bool
    {
        $parts = parse_url($url);
        return is_array($parts) && ($parts['scheme'] ?? '') === 'https'
            && ($parts['host'] ?? '') === 'nod.netmarket.it'
            && ($parts['path'] ?? '') === '/functions/inboundWebhook'
            && ! isset($parts['user']) && ! isset($parts['pass']) && ! isset($parts['port']);
    }

    public static function validSocialEndpoint(string $url): bool
    {
        return preg_match(
            '~\Ahttps://nod\.netmarket\.it/api/webhooks/inbound\?source_id=[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}\z~D',
            $url
        ) === 1;
    }

    /** @param array<string, mixed> $lead */
    public static function deliver(array $lead, int $attempt = 0): void
    {
        $social = self::isSocialAnalysis((string) ($lead['sourceUrl'] ?? ''));
        $option = $social ? 'nmhc_social_analysis_webhook_url' : 'nmhc_advertising_webhook_url';
        $url = (string) get_option($option, '');
        $status = 'configuration_missing';
        $headers = ['Content-Type' => 'application/json', 'Accept' => 'application/json'];
        if ($social) {
            $key = (string) get_option('nmhc_social_analysis_webhook_key', '');
            if (! self::validSocialEndpoint($url) || $key === '' || strlen($key) > 512 || preg_match('/[\r\n]/', $key)) {
                self::log($lead, $status);
                return;
            }
            $headers['X-NOD-Key'] = $key;
            $headers['Idempotency-Key'] = (string) ($lead['request_id'] ?? '');
        }
        if ($social || self::validEndpoint($url)) {
            $response = wp_remote_post($url, [
                'timeout' => 12,
                'redirection' => 0,
                'headers' => $headers,
                'body' => wp_json_encode($lead),
            ]);
            $code = is_wp_error($response) ? 0 : wp_remote_retrieve_response_code($response);
            $body = is_wp_error($response) ? null : json_decode(wp_remote_retrieve_body($response), true);
            $accepted = $code >= 200 && $code < 300 && is_array($body)
                && ! isset($body['error']) && ($body['success'] ?? true) !== false;
            if ($social) {
                $receipt = is_array($body) ? ($body['event_id'] ?? null) : null;
                $accepted = $code === 202 && ($body['status'] ?? null) === 'queued'
                    && is_string($receipt)
                    && preg_match('/\A[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}\z/i', $receipt) === 1;
            }
            $status = $accepted ? 'delivered' : 'delivery_failed';
            if ($accepted) {
                self::log($lead, $status);
                return;
            }
        }
        if ($attempt < 5) {
            $scheduled = wp_schedule_single_event(time() + 60 * (2 ** $attempt), self::HOOK, [$lead, $attempt + 1], true);
            $status = is_wp_error($scheduled) || ! $scheduled ? 'retry_schedule_failed' : $status . '_retry_scheduled';
        } else {
            $status .= '_exhausted';
        }
        self::log($lead, $status);
    }

    /** @param array<string, mixed> $lead */
    private static function log(array $lead, string $status): void
    {
        // Never log the endpoint, response body, or contact data.
        error_log(sprintf('[netmarket webhook] request_id=%s status=%s', (string) ($lead['request_id'] ?? ''), $status));
    }
}
