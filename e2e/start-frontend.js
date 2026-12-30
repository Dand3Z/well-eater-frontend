// Builds the application and serves it with the production nginx configuration in a disposable container.
import { execFileSync } from 'node:child_process';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BACKEND_PORT, FRONTEND_PORT, FRONTEND_URL, NGINX } from './environment.js';

const projectDir = dirname(dirname(fileURLToPath(import.meta.url)));
const outDir = join(projectDir, 'dist-e2e');
const CONFIG = join(tmpdir(), 'well-eater-e2e-nginx.conf');

const docker = (...args) => execFileSync('docker', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();

/** Only addresses differ from the server: the backend runs outside the container and Docker plays the trusted proxy. */
function configuration() {
  let config = readFileSync(join(projectDir, 'deploy/nginx/well-eater.conf'), 'utf8');
  for (const [production, local] of [
    ['http://[::1]:8080', `http://host.docker.internal:${BACKEND_PORT}`],
    ['set_real_ip_from 2a01:4f9:c012:f2aa::1;', 'set_real_ip_from 172.16.0.0/12; set_real_ip_from 192.168.0.0/16;'],
  ]) {
    if (config.split(production).length !== 2) throw new Error(`Expected "${production}" once in the nginx configuration.`);
    config = config.replace(production, local);
  }
  return config;
}

function removeServer() {
  try {
    docker('rm', '-f', '-v', NGINX.container);
  } catch {
    // Already removed.
  }
}

function startServer() {
  removeServer();
  writeFileSync(CONFIG, configuration());
  docker('run', '-d', '--name', NGINX.container, '--add-host', 'host.docker.internal:host-gateway',
    '-p', `127.0.0.1:${FRONTEND_PORT}:3360`, '-v', `${CONFIG}:/etc/nginx/conf.d/default.conf:ro`,
    '-v', `${outDir}:/srv/well-eater/current/frontend:ro`, 'nginx:1.24');
}

function stop(code) {
  removeServer();
  rmSync(CONFIG, { force: true });
  process.exit(code);
}
process.on('SIGTERM', () => stop(0));
process.on('SIGINT', () => stop(0));

try {
  // One address for the page and the API, as on the server.
  execFileSync(process.execPath, [join(projectDir, 'node_modules/vite/bin/vite.js'), 'build', '--mode', 'development', '--outDir', 'dist-e2e'], {
    cwd: projectDir, stdio: 'inherit', env: { ...process.env, VITE_WELL_EATER_BACKEND_URL: FRONTEND_URL },
  });
  startServer();
  // Fails here, with the reason in the output, when nginx rejects the configuration.
  execFileSync('docker', ['logs', '-f', NGINX.container], { stdio: ['ignore', 'ignore', 'ignore'], timeout: 1500 });
  throw new Error(`nginx stopped: ${docker('logs', NGINX.container)}`);
} catch (error) {
  if (error.code !== 'ETIMEDOUT') {
    console.error(error.message);
    stop(1);
  }
}
setInterval(() => {}, 60_000);
