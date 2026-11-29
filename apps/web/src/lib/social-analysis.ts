export const socialGoals = [
  'Più richieste',
  'Più appuntamenti o iscritti',
  'Più vendite online',
  'Vorrei capire da dove partire'
] as const;

export function socialSector(params: URLSearchParams): 'generale' | 'fitness' | 'showroom' {
  const value = params.get('settore');
  return value === 'fitness' || value === 'showroom' ? value : 'generale';
}

export function campaignUtm(params: URLSearchParams): Record<string, string> {
  const tags: Record<string, string> = {};
  for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']) {
    const value = params.get(key)?.trim().slice(0, 150);
    if (value) tags[key] = value;
  }
  return tags;
}
