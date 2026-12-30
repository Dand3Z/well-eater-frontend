// Starts a disposable MariaDB, the same version as production, and the real backend, and removes the database on exit.
import { execFileSync, spawn } from 'node:child_process';
import { generateKeyPairSync } from 'node:crypto';
import { existsSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { DATABASE, FRONTEND_URL } from './environment.js';

const projectDir = dirname(dirname(fileURLToPath(import.meta.url)));
const backendDir = resolve(projectDir, process.env.E2E_BACKEND_DIR || '../well-eater-backend');
const isWindows = process.platform === 'win32';

const docker = (...args) => execFileSync('docker', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();

function removeDatabase() {
  try {
    docker('rm', '-f', '-v', DATABASE.container);
  } catch {
    // Already removed.
  }
}

async function startDatabase() {
  removeDatabase();
  docker('run', '-d', '--name', DATABASE.container, '--tmpfs', '/var/lib/mysql', '-p', '127.0.0.1::3306',
    '-e', `MARIADB_DATABASE=${DATABASE.name}`, '-e', `MARIADB_USER=${DATABASE.user}`,
    '-e', `MARIADB_PASSWORD=${DATABASE.password}`, '-e', 'MARIADB_RANDOM_ROOT_PASSWORD=yes', 'mariadb:12.3');
  for (let attempt = 0; attempt < 120; attempt++) {
    try {
      // TCP, because the temporary server used during initialisation listens only on a socket.
      docker('exec', DATABASE.container, 'mariadb', '-h127.0.0.1', `-u${DATABASE.user}`, `-p${DATABASE.password}`, DATABASE.name, '-e', 'select 1');
      return docker('port', DATABASE.container, '3306').split(':').pop();
    } catch {
      await sleep(500);
    }
  }
  throw new Error('E2E database did not start in time.');
}

async function buildBackend() {
  if (!existsSync(join(backendDir, 'pom.xml'))) {
    throw new Error(`Backend not found in ${backendDir}. Set E2E_BACKEND_DIR.`);
  }
  const [command, args] = isWindows ? ['mvnw.cmd', []] : ['sh', ['./mvnw']];
  const build = spawn(command, [...args, '-q', '-B', '-DskipTests', 'package'], { cwd: backendDir, stdio: 'inherit', shell: isWindows });
  const code = await new Promise((done, fail) => build.on('exit', done).on('error', fail));
  if (code !== 0) {
    throw new Error('Backend build failed.');
  }
  const jar = readdirSync(join(backendDir, 'target')).find(file => file.endsWith('.jar'));
  return join(backendDir, 'target', jar);
}

let backend;
let stopping = false;
function stop(code) {
  if (stopping) return;
  stopping = true;
  backend?.kill();
  removeDatabase();
  process.exit(code);
}
process.on('SIGTERM', () => stop(0));
process.on('SIGINT', () => stop(0));

try {
  const [databasePort, jar] = await Promise.all([startDatabase(), buildBackend()]);
  const keys = generateKeyPairSync('ec', {
    namedCurve: 'prime256v1',
    publicKeyEncoding: { type: 'spki', format: 'der' },
    privateKeyEncoding: { type: 'pkcs8', format: 'der' },
  });
  backend = spawn('java', ['-jar', jar], {
    stdio: 'inherit',
    env: {
      ...process.env,
      LOGGING_LEVEL_ROOT: 'WARN',
      SPRING_MAIN_BANNER_MODE: 'off',
      WELL_EATER_BACKEND_APP_PORT: process.env.E2E_BACKEND_PORT,
      WELL_EATER_DATABASE_HOST: '127.0.0.1',
      WELL_EATER_DATABASE_PORT: databasePort,
      WELL_EATER_DATABASE: DATABASE.name,
      WELL_EATER_DATABASE_USER: DATABASE.user,
      WELL_EATER_DATABASE_PASSWORD: DATABASE.password,
      WELL_EATER_CORS_ALLOWED_ORIGINS: FRONTEND_URL,
      WELL_EATER_CLIENT_IP_HEADER: 'X-Real-IP',
      WELL_EATER_JWT_PRIVATE_KEY: keys.privateKey.toString('base64'),
      WELL_EATER_JWT_PUBLIC_KEY: keys.publicKey.toString('base64'),
    },
  });
  backend.on('exit', code => stop(code ?? 1));
} catch (error) {
  console.error(error.message);
  stop(1);
}
