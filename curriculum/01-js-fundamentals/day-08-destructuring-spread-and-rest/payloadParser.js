/**
 * Day 08: Destructuring, Spread and Rest
 * Module: payloadParser.js
 * 
 * Provides utilities for:
 * 1. Nested destructuring with default values and aliasing.
 * 2. Rest operator usage for stripping sensitive fields (immutable property omission).
 * 3. Spread syntax for immutable state updates and payload merging.
 */

/**
 * Normalizes an API configuration object with nested destructuring,
 * aliasing, and default values.
 * 
 * @param {Object} config - Raw configuration object
 * @returns {Object} Normalized configuration object with defaults applied
 */
export function normalizeConfig(config = {}) {
  const {
    appName = 'MERN App',
    server: {
      host = 'localhost',
      port = 3000,
      protocol = 'http',
      ssl: { enabled: sslEnabled = false, certPath = null } = {}
    } = {},
    database: {
      url = 'mongodb://localhost:27017',
      options: { poolSize = 10, timeoutMs = 5000, ...extraDbOpts } = {}
    } = {},
    features: [
      { name: primaryFeature = 'core', enabled: primaryEnabled = true } = {},
      { name: secondaryFeature = 'analytics', enabled: secondaryEnabled = false } = {}
    ] = [],
    ...otherSettings
  } = config;

  return {
    appName,
    server: {
      host,
      port,
      protocol,
      ssl: {
        enabled: sslEnabled,
        certPath
      }
    },
    database: {
      url,
      options: {
        poolSize,
        timeoutMs,
        ...extraDbOpts
      }
    },
    features: [
      { name: primaryFeature, enabled: primaryEnabled },
      { name: secondaryFeature, enabled: secondaryEnabled }
    ],
    otherSettings
  };
}

/**
 * Strips sensitive fields (e.g., password, token, creditCard, apiKey) from a user or payload object
 * using object rest patterns.
 * 
 * @param {Object} payload - Input payload object containing sensitive data
 * @param {Array<string>} [additionalFieldsToStrip=[]] - Extra fields to omit
 * @returns {Object} Cleaned payload without sensitive properties
 */
export function stripSensitiveFields(payload = {}, additionalFieldsToStrip = []) {
  if (!payload || typeof payload !== 'object') {
    return {};
  }

  // Standard sensitive fields stripped by default
  const {
    password,
    token,
    refreshToken,
    apiKey,
    secret,
    creditCard,
    ssn,
    ...cleanPayload
  } = payload;

  // If additional fields are specified, filter them out dynamically using rest/reduction
  const finalPayload = { ...cleanPayload };
  for (const field of additionalFieldsToStrip) {
    if (Object.prototype.hasOwnProperty.call(finalPayload, field)) {
      delete finalPayload[field]; // Alternatively, can use dynamic destructuring, but deletion on shallow copy is clean
    }
  }

  return finalPayload;
}

/**
 * Sums an arbitrary number of numeric arguments using rest parameters (...numbers).
 * 
 * @(...number) args - Numbers to sum
 * @returns {number} Total sum
 */
export function sumMetrics(...args) {
  return args.reduce((acc, val) => {
    const num = Number(val);
    return acc + (Number.isNaN(num) ? 0 : num);
  }, 0);
}

/**
 * Performs an immutable state patch using spread syntax.
 * Ensures original state is not mutated.
 * 
 * @param {Object} currentState - Current application state
 * @param {Object} patch - Partial state update
 * @returns {Object} New updated state object
 */
export function patchState(currentState = {}, patch = {}) {
  return {
    ...currentState,
    ...patch,
    // Deep merge for nested properties commonly updated in apps (like user or settings)
    user: currentState.user || patch.user ? {
      ...(currentState.user || {}),
      ...(patch.user || {})
    } : undefined,
    settings: currentState.settings || patch.settings ? {
      ...(currentState.settings || {}),
      ...(patch.settings || {})
    } : undefined
  };
}

/**
 * Merges multiple API query payloads immutably using spread syntax.
 * 
 * @param {Array<Object>} payloads - List of payload objects to merge in order
 * @returns {Object} Merged payload
 */
export function mergePayloads(...payloads) {
  return payloads.reduce((merged, current) => {
    return {
      ...merged,
      ...(current || {})
    };
  }, {});
}
