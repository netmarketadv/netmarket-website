export function cmsBuildFetch(input, options) {
  const endpoint = process.env.CMS_SSH_ENDPOINT;
  if (!endpoint) return fetch(input, options);
  const url = new URL(input);
  const prefix = '/wp-json/netmarket/v1';
  const token = process.env.CMS_SSH_TOKEN;
  if (
    !/^http:\/\/127\.0\.0\.1:\d+$/.test(endpoint) ||
    !token ||
    url.origin !== 'https://cms.netmarket.it' ||
    !url.pathname.startsWith(prefix + '/') ||
    (options?.method && options.method !== 'GET')
  )
    throw new Error('Unexpected CMS build request.');
  return fetch(endpoint + url.pathname.slice(prefix.length) + url.search, {
    ...options,
    headers: { Accept: 'application/json', Authorization: 'Bearer ' + token },
    redirect: 'error'
  });
}
