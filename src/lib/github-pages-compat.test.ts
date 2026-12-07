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

test('public/404.html and public/.nojekyll exist for GitHub Pages static deployment', () => {
  assert.equal(fs.existsSync(path.resolve('public/404.html')), true);
  assert.equal(fs.existsSync(path.resolve('public/.nojekyll')), true);
  assert.equal(
    fs.existsSync(path.resolve('.github/workflows/deploy-pages.yml')),
    true
  );
});
