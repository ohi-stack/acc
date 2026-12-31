import { spawn } from 'node:child_process';

const port = Number(process.env.ACC_SMOKE_PORT || 3199);
const base = `http://127.0.0.1:${port}`;
const child = spawn(process.execPath, ['dist/index.js'], {
  env: {
    ...process.env,
    NODE_ENV: 'test',
    DATABASE_DIALECT: 'postgres',
    PORT: String(port),
    ACC_VERSION: '1.4.0',
    POSTGRES_URL: 'postgres://postgres:postgres@127.0.0.1:5432/acc-smoke',
    DATABASE_SSL: 'false',
    ALLOW_CORS_ORIGIN: 'http://127.0.0.1',
    API_KEY: 'acc-smoke-key-not-for-production',
    ACC_SEED_BASELINE: 'false'
  },
  stdio: ['ignore', 'pipe', 'pipe']
});

let output = '';
child.stdout.on('data', chunk => { output += chunk.toString(); });
child.stderr.on('data', chunk => { output += chunk.toString(); });

async function waitFor(path, expectedStatus = 200) {
  let lastError;
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try {
      const response = await fetch(`${base}${path}`);
      if (response.status === expectedStatus) return response.json();
      lastError = new Error(`${path} returned ${response.status}`);
    } catch (error) {
      lastError = error;
    }
    await new Promise(resolve => setTimeout(resolve, 250));
  }
  throw lastError || new Error(`timeout waiting for ${path}`);
}

try {
  const health = await waitFor('/health');
  if (health.service !== 'OHI-ACC' || health.version !== '1.4.0') throw new Error('health identity/version mismatch');

  const ready = await waitFor('/ready');
  if (ready.status !== 'ready') throw new Error(`runtime not ready: ${JSON.stringify(ready)}`);

  // Entry-point integration: the real Express runtime serves the built SPA
  // and asset for both the public reference home and a deep link.
  for (const path of ['/obi1', '/obi1/ocp', '/obi1/nonexistent', '/obi1/archive', '/obi1/archive/post/2159', '/obi1/archive/page/1336', '/obi1/archive/media/1349']) {
    const response = await fetch(base + path);
    const html = await response.text();
    if (!response.ok || !html.includes('id="root"') || !html.includes('bundle.js')) {
      throw new Error('OBI-1 SPA shell unavailable: ' + path);
    }
  }
  const bundle = await fetch(base + '/bundle.js');
  const bundleText = await bundle.text();
  if (!bundle.ok || !bundleText.includes('Governed Execution Infrastructure') || !bundleText.includes('OBI-1')) {
    throw new Error('built OBI-1 client bundle missing');
  }

  for (const asset of ['/obi1-assets/logo.webp', '/obi1-assets/hero.webp']) {
    const response=await fetch(base+asset);
    if(!response.ok || !response.headers.get('content-type')?.includes('image/webp')) throw new Error('OBI-1 image unavailable: '+asset);
  }
  console.log(JSON.stringify({
    status: 'PASS',
    service: 'OHI-ACC',
    version: health.version,
    liveness: health.status,
    readiness: ready.status,
    productionClaim: false
  }, null, 2));
} catch (error) {
  console.error(output);
  console.error(`OHI-ACC smoke FAILED: ${error.message}`);
  process.exitCode = 1;
} finally {
  child.kill('SIGTERM');
  await new Promise(resolve => {
    const timer = setTimeout(resolve, 3000);
    child.once('exit', () => { clearTimeout(timer); resolve(); });
  });
}
