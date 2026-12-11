import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { createServer } from 'vite';

const workspaceRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const apps = [
  { name: 'Kiosk', directory: 'apps/kiosk', port: 5173 },
  { name: 'Admin', directory: 'apps/admin', port: 5174 },
  { name: 'Driver', directory: 'apps/driver-app', port: 5175 }
];
const requestedApp = process.argv[2]?.toLowerCase();
const selectedApps = requestedApp ? apps.filter((app) => app.name.toLowerCase() === requestedApp) : apps;
if (requestedApp && selectedApps.length === 0) throw new Error(`Unknown web app: ${requestedApp}. Use kiosk, admin or driver.`);
const servers = [];

try {
  for (const app of selectedApps) {
    const root = resolve(workspaceRoot, app.directory);
    const server = await createServer({
      root,
      configFile: false,
      plugins: [react()],
      // The web apps work with native ESM in dev. Disable Vite's dependency
      // crawler here: in restricted Windows workspaces it walks outside the
      // repo and esbuild reports Access denied before either app can load.
      optimizeDeps: { noDiscovery: true, include: [] },
      server: { host: '127.0.0.1', port: app.port, strictPort: true, fs: { allow: [workspaceRoot] } }
    });
    await server.listen();
    servers.push(server);
    console.log(`${app.name}: http://localhost:${app.port}`);
  }
} catch (error) {
  await Promise.all(servers.map((server) => server.close()));
  throw error;
}

const shutdown = async () => {
  await Promise.all(servers.map((server) => server.close()));
  process.exit(0);
};

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);
