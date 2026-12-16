import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import net from 'node:net';
import { fileURLToPath } from 'node:url';

export const root = fileURLToPath(new URL('../', import.meta.url));

async function choosePort() {
  const socket = net.createServer();
  socket.listen(0, '127.0.0.1');
  await once(socket, 'listening');
  const port = socket.address().port;
  await new Promise((resolve, reject) => socket.close(error => error ? reject(error) : resolve()));
  return port;
}

export const futureDate = () => new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit'
}).format(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000));

export const exampleBooking = (patch = {}) => ({
  service: 'podcast',
  duration: 3,
  date: futureDate(),
  time: '13:00',
  name: 'Test Kullanıcı',
  email: 'test@example.invalid',
  phone: '',
  notes: 'Otomatik test kaydı.',
  consent: true,
  website: '',
  ...patch
});

export const adminAuth = 'Basic ' + Buffer.from('qa:QA-test-only-861590-secure-password').toString('base64');

export async function startTestServer({ disableAdmin = false, dataDir = null } = {}) {
  const ownedDir = !dataDir;
  if (!dataDir) dataDir = await mkdtemp(path.join(tmpdir(), 'studio-qa-'));
  const port = await choosePort();
  const base = `http://127.0.0.1:${port}`;
  let logs = '';
  const child = spawn(process.execPath, ['server.mjs'], {
    cwd: root,
    env: {
      ...process.env,
      NODE_ENV: 'test',
      HOST: '127.0.0.1',
      PORT: String(port),
      DATA_DIR: dataDir,
      PUBLIC_ORIGIN: '',
      TRUST_PROXY_IP: '',
      ADMIN_USERNAME: 'qa',
      ADMIN_USER: 'qa',
      ADMIN_PASSWORD: disableAdmin ? '' : 'QA-test-only-861590-secure-password'
    },
    stdio: ['ignore', 'pipe', 'pipe']
  });
  const done = once(child, 'exit');
  child.stdout.on('data', data => { logs += data; });
  child.stderr.on('data', data => { logs += data; });
  const stop = async () => {
    if (child.exitCode === null && !child.killed) {
      child.kill('SIGTERM');
      await Promise.race([done, new Promise(resolve => setTimeout(resolve, 1500))]);
      if (child.exitCode === null) child.kill('SIGKILL');
    }
    if (ownedDir) await rm(dataDir, { recursive: true, force: true });
  };
  try {
    for (let attempt = 0; attempt < 80; attempt++) {
      if (child.exitCode !== null) throw Error(`Server exited: ${logs}`);
      try {
        const response = await fetch(base + '/api/health', { signal: AbortSignal.timeout(500) });
        if (response.ok) {
          return { base, dataDir, stop, child, logs: () => logs };
        }
      } catch { /* wait for listener */ }
      await new Promise(resolve => setTimeout(resolve, 75));
    }
    throw Error(`Server did not become healthy. ${logs}`);
  } catch (error) {
    await stop();
    throw error;
  }
}

export function postBooking(base, booking) {
  return fetch(base + '/api/booking', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(booking)
  });
}
