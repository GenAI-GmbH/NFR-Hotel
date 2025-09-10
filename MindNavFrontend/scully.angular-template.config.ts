import { ScullyConfig } from '@scullyio/scully';
import '@scullyio/scully-plugin-puppeteer';
import * as fs from 'fs';

let extraRoutes: string[] = [];
try {
  const auto = JSON.parse(fs.readFileSync('scully.auto-routes.json', 'utf8'));
  extraRoutes = Array.isArray(auto.extraRoutes) ? auto.extraRoutes : [];
} catch {
  // file might not exist on first run; Scully will still run
}

export const config: ScullyConfig = {
  projectRoot: './src',
  projectName: 'angular-template',
  distFolder: './dist/angular-template',
  outDir: './dist/static',
  defaultPostRenderers: [],
  extraRoutes,                // <— give Scully the finished URLs
  routes: {}
};