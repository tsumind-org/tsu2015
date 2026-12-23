import { applyD1Migrations, env } from 'cloudflare:test';
import type { Env as EnvCongKhai } from '../src/worker/moi-truong';

declare global {
  namespace Cloudflare {
    interface Env extends EnvCongKhai {
      TEST_MIGRATIONS: Parameters<typeof applyD1Migrations>[1];
    }
  }
}

await applyD1Migrations(env.DB, env.TEST_MIGRATIONS);
