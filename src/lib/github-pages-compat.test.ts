import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { resolveSpaRouteFromLocation } from '../App';
import { resolveBasePrefixedHref } from '../shims/next-link';
import { buildInstantStarterFilesForPrompt } from '../components/workspaces/CodeChatStudioData';

test('resolveSpaRouteFromLocation maps root and GitHub Pages sub-path routes cleanly', () => {
  assert.equal(resolveSpaRouteFromLocation('/'), '/');
  assert.equal(resolveSpaRouteFromLocation('/pebble-repo'), '/');
  assert.equal(resolveSpaRouteFromLocation('/pebble-repo/'), '/');
  assert.equal(resolveSpaRouteFromLocation('/pebble-repo/index.html'), '/');

  assert.equal(resolveSpaRouteFromLocation('/privacy'), '/privacy');
  assert.equal(resolveSpaRouteFromLocation('/pebble-repo/privacy'), '/privacy');
  assert.equal(resolveSpaRouteFromLocation('/pebble-repo/privacy/'), '/privacy');

  assert.equal(resolveSpaRouteFromLocation('/terms'), '/terms');
  assert.equal(resolveSpaRouteFromLocation('/pebble-repo/terms'), '/terms');

  assert.equal(resolveSpaRouteFromLocation('/account/delete'), '/account/delete');
  assert.equal(
    resolveSpaRouteFromLocation('/pebble-repo/account/delete'),
    '/account/delete'
  );

  // Supports 404.html ?p= redirect parameter
  assert.equal(
    resolveSpaRouteFromLocation('/pebble-repo/', '?p=%2Fprivacy'),
    '/privacy'
  );
  assert.equal(
    resolveSpaRouteFromLocation('/pebble-repo/', '?p=%2Faccount%2Fdelete'),
    '/account/delete'
  );
});

test('resolveBasePrefixedHref preserves GitHub Pages repository sub-path on internal SPA links', () => {
  assert.equal(resolveBasePrefixedHref('/privacy', '/'), '/privacy');
  assert.equal(
    resolveBasePrefixedHref('/privacy', '/my-repo/'),
    '/my-repo/privacy'
  );
  assert.equal(
    resolveBasePrefixedHref('/terms', '/my-repo/privacy'),
    '/my-repo/terms'
  );
  assert.equal(
    resolveBasePrefixedHref('/account/delete', '/my-repo/terms'),
    '/my-repo/account/delete'
  );
  assert.equal(
    resolveBasePrefixedHref('/', '/my-repo/account/delete'),
    '/my-repo/'
  );
  assert.equal(resolveBasePrefixedHref('/', '/privacy'), '/');
});

test('buildInstantStarterFilesForPrompt uses browser-runnable app.js for static GitHub Pages compatibility', () => {
  const files = buildInstantStarterFilesForPrompt('Task Tracker');
  const html = files.find((f) => f.path === 'index.html');
  const js = files.find((f) => f.path === 'app.js');
  assert.ok(html, 'index.html should exist');
  assert.ok(js, 'app.js should exist');
  assert.ok(
    html.content.includes('<script src="app.js"></script>'),
    'index.html should load app.js rather than raw .tsx'
  );
});

test('public/404.html, public/.nojekyll, index.html, and deploy-pages.yml meet GitHub Pages invariants', () => {
  const notFoundHtml = fs.readFileSync(path.resolve('public/404.html'), 'utf8');
  assert.ok(
    notFoundHtml.includes('targetUrl !== l.href'),
    '404.html should guard against self-redirect loops'
  );
  assert.equal(fs.existsSync(path.resolve('public/.nojekyll')), true);

  const indexHtml = fs.readFileSync(path.resolve('index.html'), 'utf8');
  assert.ok(
    indexHtml.includes('<div id="root"></div>'),
    'index.html must preserve exact <div id="root"></div> marker for server.ts'
  );
  assert.ok(
    indexHtml.includes('id="pebble-boot-fallback"'),
    'index.html should include pure-CSS fallback notice if raw source is served'
  );
  assert.ok(
    indexHtml.includes('gh-pages'),
    'index.html fallback notice should instruct selecting the gh-pages branch'
  );
  const scriptMatches = indexHtml.match(/<script\b/g) || [];
  assert.equal(
    scriptMatches.length,
    1,
    'index.html must keep only the single module script tag for CSP nonce compatibility'
  );

  const workflowYml = fs.readFileSync(
    path.resolve('.github/workflows/deploy-pages.yml'),
    'utf8'
  );
  assert.ok(workflowYml.includes('contents: write'));
  assert.ok(
    !workflowYml.includes('configure-pages'),
    'workflow should not depend on actions/configure-pages API enablement'
  );
  assert.ok(workflowYml.includes('npm install --legacy-peer-deps'));
  assert.ok(workflowYml.includes('npm run build'));
  assert.ok(workflowYml.includes('HEAD:refs/heads/gh-pages'));
});
