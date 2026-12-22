import { describe, expect, it } from 'vitest';
import { googleReviews } from '../src/data/reviews';

describe('Google reviews dataset', () => {
  it('contains verified static reviews with the public Google source only', () => {
    expect(googleReviews).toHaveLength(8);
    const authors = googleReviews.map((review) => review.author.toLowerCase());
    expect(new Set(authors).size).toBe(googleReviews.length);
    expect(authors).not.toContain('emma toso');
    expect(authors).not.toContain('paolo turolla');
    expect(authors).toEqual(
      expect.arrayContaining([
        'q&b grafiche',
        'giorgia prior',
        'werther guerreschi',
        'pavimenti resina'
      ])
    );

    for (const review of googleReviews) {
      expect(review.author.length).toBeGreaterThan(0);
      expect(review.authorHref).toMatch(
        /^https:\/\/(?:maps\.app\.goo\.gl|www\.google\.com\/maps)\//
      );
      expect(review.text.length).toBeGreaterThan(0);
      expect(review.rating).toBeGreaterThanOrEqual(1);
      expect(review.rating).toBeLessThanOrEqual(5);
      expect(review.source).toBe('Google');
      expect(review).not.toHaveProperty('publishedAt');
      expect(review).not.toHaveProperty('relativeTime');
    }
  });

  it('preserves the full four-star review by Pavimenti Resina', () => {
    const review = googleReviews.find(({ author }) => author === 'Pavimenti Resina');
    expect(review?.rating).toBe(4);
    expect(review?.text).toContain('c’è solo da metterli alla prova.');
  });
});
