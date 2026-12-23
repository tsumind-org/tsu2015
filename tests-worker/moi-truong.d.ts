import type { Env as EnvCongKhai } from '../src/worker/moi-truong';

declare global {
  namespace Cloudflare {
    interface Env extends EnvCongKhai {}
  }
}
