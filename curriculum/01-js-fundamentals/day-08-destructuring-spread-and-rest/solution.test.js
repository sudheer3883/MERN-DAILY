/**
 * Day 08: Destructuring, Spread and Rest
 * Test Suite: solution.test.js
 * 
 * Verifies correctness of nested destructuring with defaults, rest-based property stripping,
 * rest parameters, and immutable state/payload updates.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeConfig,
  stripSensitiveFields,
  sumMetrics,
  patchState,
  mergePayloads
} from './payloadParser.js';

test('normalizeConfig - applies defaults for missing nested properties and preserves provided values', () => {
  const partialConfig = {
    appName: 'Custom App',
    server: {
      port: 8080
    },
    database: {
      url: 'mongodb://custom:27017',
      options: {
        poolSize: 25,
        autoIndex: true
      }
    },
    features: [
      { name: 'auth', enabled: true }
    ],
    debugMode: true
  };

  const normalized = normalizeConfig(partialConfig);

  // Assert top-level and defaults
  assert.equal(normalized.appName, 'Custom App');
  assert.equal(normalized.server.host, 'localhost'); // default applied
  assert.equal(normalized.server.port, 8080); // provided value preserved
  assert.equal(normalized.server.protocol, 'http'); // default applied
  assert.equal(normalized.server.ssl.enabled, false); // default applied

  // Database options and extra options preservation (spread rest in destructuring)
  assert.equal(normalized.database.url, 'mongodb://custom:27017');
  assert.equal(normalized.database.options.poolSize, 25);
  assert.equal(normalized.database.options.timeoutMs, 5000); // default applied
  assert.equal(normalized.database.options.autoIndex, true); // extra option preserved

  // Features array destructuring defaults
  assert.equal(normalized.features[0].name, 'auth');
  assert.equal(normalized.features[0].enabled, true);
  assert.equal(normalized.features[1].name, 'analytics'); // default
  assert.equal(normalized.features[1].enabled, false); // default

  // Other settings rest
  assert.equal(normalized.otherSettings.debugMode, true);
});

test('normalizeConfig - handles empty or undefined input gracefully', () => {
  const normalized = normalizeConfig();
  assert.equal(normalized.appName, 'MERN App');
  assert.equal(normalized.server.port, 3000);
  assert.equal(normalized.database.options.poolSize, 10);
});

test('stripSensitiveFields - removes password, token, and other sensitive keys correctly', () => {
  const payload = {
    id: 42,
    username: 'alice',
    email: 'alice@example.com',
    password: 'super-secret-password',
    token: 'jwt-token-xyz',
    apiKey: 'key-12345',
    creditCard: '4111-2222-3333-4444',
    ssn: '000-00-0000'
  };

  const cleaned = stripSensitiveFields(payload);

  assert.equal(cleaned.id, 42);
  assert.equal(cleaned.username, 'alice');
  assert.equal(cleaned.email, 'alice@example.com');
  assert.equal(cleaned.password, undefined);
  assert.equal(cleaned.token, undefined);
  assert.equal(cleaned.apiKey, undefined);
  assert.equal(cleaned.creditCard, undefined);
  assert.equal(cleaned.ssn, undefined);
});

test('stripSensitiveFields - supports additional custom fields to strip', () => {
  const payload = {
    id: 1,
    name: 'Bob',
    internalNotes: 'Confidential HR notes',
    salary: 95000
  };

  const cleaned = stripSensitiveFields(payload, ['internalNotes', 'salary']);

  assert.equal(cleaned.id, 1);
  assert.equal(cleaned.name, 'Bob');
  assert.equal(cleaned.internalNotes, undefined);
  assert.equal(cleaned.salary, undefined);
});

test('sumMetrics - correctly sums rest parameter arguments including non-numeric inputs', () => {
  assert.equal(sumMetrics(10, 20, 30), 60);
  assert.equal(sumMetrics(5, '15', null, undefined, NaN, 10), 30);
  assert.equal(sumMetrics(), 0);
});

test('patchState - updates state immutably without mutating original state', () => {
  const initialState = {
    isAuthenticated: false,
    user: { id: 1, name: 'Alice', role: 'user' },
    settings: { theme: 'light', notifications: true },
    version: '1.0.0'
  };

  const patch = {
    isAuthenticated: true,
    user: { role: 'admin' }, // should merge with existing user
    settings: { theme: 'dark' } // should merge with existing settings
  };

  const nextState = patchState(initialState, patch);

  // Assert immutability
  assert.equal(initialState.isAuthenticated, false);
  assert.equal(initialState.user.role, 'user');
  assert.equal(initialState.settings.theme, 'light');

  // Assert patched state
  assert.equal(nextState.isAuthenticated, true);
  assert.equal(nextState.user.id, 1);
  assert.equal(nextState.user.name, 'Alice');
  assert.equal(nextState.user.role, 'admin'); // overridden/merged
  assert.equal(nextState.settings.theme, 'dark'); // overridden/merged
  assert.equal(nextState.settings.notifications, true); // preserved
  assert.equal(nextState.version, '1.0.0'); // preserved
});

test('mergePayloads - merges multiple API payloads correctly using spread', () => {
  const p1 = { page: 1, limit: 10 };
  const p2 = { limit: 20, sort: 'createdAt' };
  const p3 = { filter: 'active' };

  const merged = mergePayloads(p1, p2, p3);

  assert.deepEqual(merged, {
    page: 1,
    limit: 20, // overridden by p2
    sort: 'createdAt',
    filter: 'active'
  });
});
