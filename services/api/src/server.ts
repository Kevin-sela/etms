import { loadConfig } from './config.ts';
import { buildApp } from './app.ts';

const config = loadConfig();
const app = await buildApp(config);
await app.listen({ port: config.PORT, host: '0.0.0.0' });
