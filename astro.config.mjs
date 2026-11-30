// @ts-check
import { defineConfig } from 'astro/config';

// P1: chỉ cần content collections + astro check. Layout/route làm ở P2, Workers ở P3/P5.
export default defineConfig({
  site: 'https://2015.tsumind.com',
  output: 'static',
  trailingSlash: 'ignore',
});
