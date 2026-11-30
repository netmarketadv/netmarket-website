import type { z } from 'zod';
import {
  caseStudyCollectionSchema,
  caseStudySchema,
  clientCollectionSchema,
  insightCollectionSchema,
  insightSchema,
  parseEndpoint,
  personCollectionSchema,
  resourceCollectionSchema,
  resourceSchema,
  serviceCollectionSchema,
  serviceSchema,
  siteSettingsSchema,
  testimonialCollectionSchema
} from '@netmarket/schemas';
import { getPublicEnv, getServerEnv } from '@/lib/env';
import { recordCmsAccess } from './provenance';

type CollectionParams = {
  page?: number;
  perPage?: number;
  featured?: boolean;
  sort?: 'date' | 'priority' | 'title';
  service?: string;
  sector?: string;
  technology?: string;
  client?: string;
  author?: string;
};

function withParams(path: string, params: CollectionParams = {}): string {
  const search = new URLSearchParams();
  if (params.page) search.set('page', String(params.page));
  if (params.perPage) search.set('per_page', String(params.perPage));
  if (params.featured !== undefined) search.set('featured', String(params.featured));
  if (params.sort) search.set('sort', params.sort);
  if (params.service) search.set('service', params.service);
  if (params.sector) search.set('sector', params.sector);
  if (params.technology) search.set('technology', params.technology);
  if (params.client) search.set('client', params.client);
  if (params.author) search.set('author', params.author);
  const query = search.toString();
  return query ? `${path}?${query}` : path;
}

export async function fetchCms<TSchema extends z.ZodTypeAny>(
  path: string,
  schema: TSchema
): Promise<z.output<TSchema>> {
  let attempts = 0;
  const retries: Array<'transport' | number> = [];
  try {
    const env = getServerEnv();
    const publicEnv = getPublicEnv();
    const endpoint = new URL(path.replace(/^\//, ''), env.CMS_API_BASE_URL).toString();
    const sshEndpoint = process.env.CMS_SSH_ENDPOINT;
    const sshToken = process.env.CMS_SSH_TOKEN;
    if (sshEndpoint && (!/^http:\/\/127\.0\.0\.1:\d+$/.test(sshEndpoint) || !sshToken))
      throw new Error('Invalid local CMS SSH transport.');
    const requestUrl = sshEndpoint ? new URL(path, sshEndpoint).toString() : endpoint;
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (sshEndpoint) {
      headers.Authorization = `Bearer ${sshToken}`;
    } else if (env.CMS_BUILD_TOKEN) {
      headers.Authorization = `Bearer ${env.CMS_BUILD_TOKEN}`;
    } else if (env.CMS_BASIC_AUTH_USER && env.CMS_BASIC_AUTH_PASSWORD) {
      headers.Authorization = `Basic ${btoa(`${env.CMS_BASIC_AUTH_USER}:${env.CMS_BASIC_AUTH_PASSWORD}`)}`;
    }
    if (!headers.Authorization && endpoint.includes('cms.netmarket.it')) {
      throw new Error(`CMS endpoint ${path} skipped because CMS credentials are not configured.`);
    }

    let response: Response | undefined;
    for (attempts = 1; attempts <= 3; attempts++) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), sshEndpoint ? 30_000 : 10_000);
      try {
        response = await fetch(requestUrl, {
          headers,
          redirect: 'error',
          signal: controller.signal
        });
      } catch (error) {
        if (attempts === 3) throw error;
        retries.push('transport');
      } finally {
        clearTimeout(timeout);
      }
      // Never retry denied access, rate limits, invalid JSON or schema errors.
      if (response && (response.status < 500 || response.status > 599 || attempts === 3)) break;
      if (response) {
        retries.push(response.status);
        await response.body?.cancel();
        response = undefined;
      }
      await new Promise((resolve) => setTimeout(resolve, attempts * 1000));
    }
    if (!response) throw new Error('CMS response missing after bounded attempts.');
    if (!response.ok) {
      throw new Error(`CMS endpoint ${path} ha risposto con status ${response.status}.`);
    }
    try {
      const payload: unknown = await response.json();
      const parsed = parseEndpoint(path, schema, payload) as z.output<TSchema>;
      const responseOrigin = new URL(response.url || requestUrl).origin;
      recordCmsAccess(path, {
        status: 'ok',
        authenticated:
          Boolean(headers.Authorization) && responseOrigin === new URL(requestUrl).origin,
        origin:
          sshEndpoint && responseOrigin === sshEndpoint ? new URL(endpoint).origin : responseOrigin,
        transport: sshEndpoint ? 'ssh' : 'https',
        payload,
        attempts,
        retries
      });
      return parsed;
    } catch (error) {
      if (publicEnv.PUBLIC_DEPLOY_ENV === 'local') {
        console.error(error);
      }
      throw error;
    }
  } catch (error) {
    recordCmsAccess(path, { status: 'error', attempts, retries });
    throw error;
  }
}

export const getSettings = () => fetchCms('/settings', siteSettingsSchema);
export const getServices = (params?: CollectionParams) =>
  fetchCms(withParams('/services', params), serviceCollectionSchema);
export const getService = (slug: string) => fetchCms(`/services/${slug}`, serviceSchema);
export const getCaseStudies = (params?: CollectionParams) =>
  fetchCms(withParams('/case-studies', params), caseStudyCollectionSchema);
export const getCaseStudy = (slug: string) => fetchCms(`/case-studies/${slug}`, caseStudySchema);
export const getClients = () => fetchCms('/clients', clientCollectionSchema);
export const getPeople = () => fetchCms('/people', personCollectionSchema);
export const getInsights = (params?: CollectionParams) =>
  fetchCms(withParams('/insights', params), insightCollectionSchema);
export const getInsight = (slug: string) => fetchCms(`/insights/${slug}`, insightSchema);
export const getResources = (params?: CollectionParams) =>
  fetchCms(withParams('/resources', params), resourceCollectionSchema);
export const getResource = (slug: string) => fetchCms(`/resources/${slug}`, resourceSchema);
export const getTestimonials = () => fetchCms('/testimonials', testimonialCollectionSchema);
