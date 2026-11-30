export function cmsBuildFetch(input, options) {
  const endpoint = process.env.CMS_SSH_ENDPOINT;
  if (!endpoint) return fetch(input, options);
  const url = new URL(input);
  const prefix = '/wp-json/netmarket/v1';
  const token = process.env.CMS_SSH_TOKEN;
  const media = options?.method === 'HEAD' && url.pathname.startsWith('/wp-content/uploads/');
  const rest =
    (!options?.method || options.method === 'GET') && url.pathname.startsWith(prefix + '/');
  if (
    !/^http:\/\/127\.0\.0\.1:\d+$/.test(endpoint) ||
    !token ||
    url.origin !== 'https://cms.netmarket.it' ||
    (!media && !rest)
  )
    throw new Error('Unexpected CMS build request.');
  const path = media ? url.pathname : url.pathname.slice(prefix.length);
  return fetch(endpoint + path + url.search, {
    ...options,
    headers: { Accept: 'application/json', Authorization: 'Bearer ' + token },
    redirect: 'error'
  });
}
