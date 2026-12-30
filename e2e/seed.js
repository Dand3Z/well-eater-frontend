// Playwright global setup: runs after both servers are up, so Flyway has already created the schema.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { DATABASE } from './environment.js';

export default function seed() {
  execFileSync('docker', ['exec', '-i', DATABASE.container, 'mariadb', '--default-character-set=utf8mb4', '-h127.0.0.1',
    `-u${DATABASE.user}`, `-p${DATABASE.password}`, DATABASE.name], {
    input: readFileSync(new URL('./seed.sql', import.meta.url)),
    stdio: ['pipe', 'inherit', 'pipe'],
  });
}
