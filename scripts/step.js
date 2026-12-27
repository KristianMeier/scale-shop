// "npm run step -- 3": restarts the shop at another step. Slide 3.
// It also cleans up, so no step starts with leftovers from the one before.
import { execFileSync } from 'node:child_process';
import { setTimeout as wait } from 'node:timers/promises';
import { getConfig } from '../src/config.js';

const APPS = ['app1', 'app2', 'app3', 'worker', 'nginx'];

export async function switchToStep(step) {
  const { copies } = getConfig(step);
  const env = {
    ...process.env,
    STEP: String(step),
    NGINX_CONF: copies === 3 ? 'three-copies' : 'one-copy',
  };
  const compose = (...args) =>
    execFileSync('docker', ['compose', '--progress', 'quiet', ...args], { env, stdio: 'inherit' });

  console.log(`\nSwitching to step ${step}...`);
  compose('stop', ...APPS);
  compose('run', '--rm', '--build', 'setup', 'node', 'src/reset.js');
  compose('up', '-d', '--force-recreate', 'setup', ...APPS);
  await waitUntilReady(step);
}

async function waitUntilReady(step) {
  for (let i = 0; i < 60; i++) {
    const health = await fetch('http://127.0.0.1:8080/health')
      .then((response) => response.json())
      .catch(() => null);
    if (health?.step === step) return console.log(`Step ${step} is ready on http://localhost:8080`);
    await wait(500);
  }
  throw new Error('The shop did not start. Try: docker compose logs');
}

if (import.meta.main) await switchToStep(Number(process.argv[2]));
