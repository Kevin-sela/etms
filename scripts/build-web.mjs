import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { build } from 'vite';

const workspaceRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const apps = {
  kiosk: resolve(workspaceRoot, 'apps/kiosk'),
  admin: resolve(workspaceRoot, 'apps/admin'),
  driver: resolve(workspaceRoot, 'apps/driver-app')
};
const name = process.argv[2]?.toLowerCase();
const root = name ? apps[name] : undefined;

if (!root) throw new Error(`Choose kiosk, admin or driver. Received: ${name ?? '(none)'}`);

await build({ root, configFile: false, plugins: [react()] });
