import { describe, expect, it } from 'vitest';
import { robotsForEnv } from '@netmarket/config';

describe('robots policy', () => {
  it('keeps local builds noindexed', () => {
    expect(robotsForEnv('local')).toBe('noindex, nofollow');
  });

  it('keeps public pages indexable in production', () => {
    expect(robotsForEnv('production')).toBe('index, follow');
    expect(robotsForEnv('production')).not.toMatch(/noindex|nofollow|noarchive/);
  });
});
