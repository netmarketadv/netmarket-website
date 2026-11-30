import { createServer } from 'node:http';
import { execFile, spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomBytes } from 'node:crypto';
import { promisify } from 'node:util';

const exec = promisify(execFile);
const env = process.env;
const [command, ...args] = process.argv.slice(2);
if (!command) throw new Error('A build command is required.');

const local = env.CMS_SSH_LOCAL === '1' && env.GITHUB_ACTIONS !== 'true';
const wpPath = local ? '~/www/cms.netmarket.it/public_html' : env.SG_CMS_WORDPRESS_PATH;
if (!local && !/^\/[\w./-]+\/cms\.netmarket\.it\/public_html$/.test(wpPath ?? '')) {
  throw new Error('Unexpected CMS WordPress path.');
}
const dir = mkdtempSync(join(tmpdir(), 'nm-cms-'));
const quote = (value) => "'" + value.replaceAll("'", "'\\''") + "'";
const boot = ['-o', 'BatchMode=yes', '-o', 'StrictHostKeyChecking=yes', '-o', 'ConnectTimeout=15'];
let host = 'netmarket-sg';
let server;
let multiplex = false;
try {
  if (!local) {
    for (const key of [
      'SG_SSH_HOST',
      'SG_SSH_PORT',
      'SG_SSH_USER',
      'SG_SSH_PRIVATE_KEY',
      'SG_SSH_KNOWN_HOSTS'
    ]) {
      if (!env[key]) throw new Error('Missing SSH setting: ' + key);
    }
    if (
      !/^[\w.-]+$/.test(env.SG_SSH_HOST) ||
      !/^\w[\w.-]*$/.test(env.SG_SSH_USER) ||
      !/^\d+$/.test(env.SG_SSH_PORT)
    )
      throw new Error('Invalid SSH settings.');
    const key = join(dir, 'key');
    const hosts = join(dir, 'hosts');
    writeFileSync(key, env.SG_SSH_PRIVATE_KEY + '\n', { mode: 0o600 });
    writeFileSync(hosts, env.SG_SSH_KNOWN_HOSTS + '\n', { mode: 0o600 });
    host = env.SG_SSH_USER + '@' + env.SG_SSH_HOST;
    boot.push('-i', key, '-p', env.SG_SSH_PORT, '-o', 'UserKnownHostsFile=' + hosts);
  }
  const socket = join(dir, 'ssh');
  await exec('ssh', [...boot, '-M', '-S', socket, '-fNT', host], { timeout: 20_000 });
  multiplex = true;
  const token = randomBytes(32).toString('hex');
  const directory = local ? '"$HOME/www/cms.netmarket.it/public_html"' : quote(wpPath);
  const routePattern =
    /^\/(health|settings|services|case-studies|clients|people|insights|resources|testimonials)(\/[a-z0-9][a-z0-9-]*)?$/;
  server = createServer(async (request, response) => {
    const url = new URL(request.url, 'http://127.0.0.1');
    const media = request.method === 'HEAD' && url.pathname.startsWith('/wp-content/uploads/');
    const rest = request.method === 'GET' && routePattern.test(url.pathname);
    if (request.headers.authorization !== 'Bearer ' + token || (!media && !rest)) {
      response.writeHead(404).end();
      return;
    }
    if (media) {
      try {
        const target = 'https://cms.netmarket.it' + url.pathname;
        const { stdout } = await exec(
          'ssh',
          [
            ...boot,
            '-S',
            socket,
            host,
            'curl --head --silent --show-error --max-time 15 --output /dev/null --write-out ' +
              quote('%{http_code} %{content_type}') +
              ' -- ' +
              quote(target)
          ],
          { timeout: 20_000 }
        );
        const result = /^(\d{3}) ([^\r\n]*)$/.exec(stdout);
        if (!result || Number(result[1]) < 200) throw new Error('Invalid HTTP status.');
        response.writeHead(Number(result[1]), { 'Content-Type': result[2] }).end();
      } catch {
        response.writeHead(502).end();
      }
      return;
    }
    const input = Buffer.from(
      JSON.stringify({
        route: '/netmarket/v1' + url.pathname,
        query: Object.fromEntries(url.searchParams)
      })
    ).toString('base64');
    const php = `
      if (get_option('siteurl') !== 'https://cms.netmarket.it') exit(1);
      $input = json_decode(base64_decode('${input}', true), true, 512, JSON_THROW_ON_ERROR);
      $request = new WP_REST_Request('GET', $input['route']);
      $request->set_query_params($input['query']);
      $result = rest_do_request($request);
      echo wp_json_encode([$result->get_status(), $result->get_data()]);
    `;
    try {
      const { stdout } = await exec(
        'ssh',
        [
          ...boot,
          '-S',
          socket,
          host,
          'cd ' + directory + ' && wp --skip-themes eval ' + quote(php)
        ],
        {
          timeout: 25_000,
          maxBuffer: 8 * 1024 * 1024
        }
      );
      const [status, payload] = JSON.parse(stdout);
      response
        .writeHead(status, { 'Content-Type': 'application/json' })
        .end(JSON.stringify(payload));
    } catch {
      console.error('CMS SSH request failed: ' + url.pathname);
      response.writeHead(502).end();
    }
  });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const childEnv = {
    ...env,
    CMS_SSH_ENDPOINT: 'http://127.0.0.1:' + server.address().port,
    CMS_SSH_TOKEN: token
  };
  for (const secret of ['SG_SSH_PRIVATE_KEY', 'SG_SSH_KNOWN_HOSTS']) delete childEnv[secret];
  const status = await new Promise((resolve, reject) => {
    const child = spawn(command, args, { env: childEnv, stdio: 'inherit' });
    child.once('error', reject);
    child.once('exit', resolve);
  });
  process.exitCode = status ?? 1;
} finally {
  server?.closeAllConnections();
  server?.close();
  if (multiplex)
    await exec('ssh', [...boot, '-S', join(dir, 'ssh'), '-O', 'exit', host]).catch(() => {});
  rmSync(dir, { recursive: true, force: true });
}
