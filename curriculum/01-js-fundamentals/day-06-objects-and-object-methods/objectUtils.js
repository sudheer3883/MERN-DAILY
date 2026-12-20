export function isPlainObject(value) {
  if (value === null || typeof value !== 'object') {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === null || proto === Object.prototype;
}

/**
 * Creates an object composed of the picked object properties.
 * @param {Object} obj 
 * @param {string[]} keys 
 * @returns {Object}
 */
export function pick(obj, keys) {
  if (obj === null || (typeof obj !== 'object' && typeof obj !== 'function')) {
    throw new TypeError('First argument must be an object');
  }
  if (!Array.isArray(keys)) {
    throw new TypeError('Second argument must be an array of keys');
  }

  const result = {};
  for (const key of keys) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      result[key] = obj[key];
    }
  }
  return result;
}

/**
 * Creates an object composed of the object properties except the omitted ones.
 * @param {Object} obj 
 * @param {string[]} keys 
 * @returns {Object}
 */
export function omit(obj, keys) {
  if (obj === null || (typeof obj !== 'object' && typeof obj !== 'function')) {
    throw new TypeError('First argument must be an object');
  }
  if (!Array.isArray(keys)) {
    throw new TypeError('Second argument must be an array of keys');
  }

  const result = { ...obj };
  for (const key of keys) {
    delete result[key];
  }
  return result;
}

/**
 * Deep merges two or more objects recursively without mutating inputs.
 * @param {Object} target 
 * @param {...Object} sources 
 * @returns {Object}
 */
export function deepMerge(target, ...sources) {
  if (!isPlainObject(target)) {
    return target;
  }

  const output = { ...target };

  for (const source of sources) {
    if (!isPlainObject(source)) {
      continue;
    }

    for (const key of Object.keys(source)) {
      const sourceVal = source[key];
      const targetVal = output[key];

      if (isPlainObject(sourceVal)) {
        if (isPlainObject(targetVal)) {
          output[key] = deepMerge(targetVal, sourceVal);
        } else {
          output[key] = deepMerge({}, sourceVal);
        }
      } else if (Array.isArray(sourceVal)) {
        // Deep clone arrays or shallow clone array items? Let's deep clone objects inside arrays if any, or clone array.
        output[key] = sourceVal.map(item => {
          if (isPlainObject(item)) {
            return deepMerge({}, item);
          }
          if (Array.isArray(item)) {
            return JSON.parse(JSON.stringify(item));
          }
          return item;
        });
      } else {
        output[key] = sourceVal;
      }
    }
  }

  return output;
}

/**
 * Performs a deep comparison between two values to determine if they are equivalent.
 * Handles primitives, plain objects, arrays, Dates, RegExps, and circular references.
 * @param {*} a 
 * @param {*} b 
 * @param {Map} [visitedA=new Map()] internal for circular checks
 * @returns {boolean}
 */
export function deepEqual(a, b, visitedA = new Map(), visitedB = new Map()) {
  if (a === b) {
    return true;
  }

  if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') {
    return false;
  }

  // Handle Date objects
  if (a instanceof Date && b instanceof Date) {
    return a.getTime() === b.getTime();
  }

  // Handle RegExp objects
  if (a instanceof RegExp && b instanceof RegExp) {
    return a.toString() === b.toString();
  }

  // Check prototypes / constructors
  if (Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) {
    return false;
  }

  // Circular reference check
  if (visitedA.has(a)) {
    return visitedA.get(a) === b;
  }
  visitedA.set(a, b);
  visitedB.set(b, a);

  const keysA = Reflect.ownKeys(a);
  const keysB = Reflect.ownKeys(b);

  if (keysA.length !== keysB.length) {
    return false;
  }

  for (const key of keysA) {
    if (!Object.prototype.hasOwnProperty.call(b, key)) {
      return false;
    }
    if (!deepEqual(a[key], b[key], visitedA, visitedB)) {
      return false;
    }
  }

  return true;
}

/**
 * Flattens a nested object into a single-level object with dot-separated keys.
 * @param {Object} obj 
 * @param {string} [prefix=''] 
 * @param {Object} [res={}] 
 * @returns {Object}
 */
export function flattenObject(obj, prefix = '', res = {}) {
  if (obj === null || typeof obj !== 'object') {
    throw new TypeError('Input must be an object');
  }

  for (const [key, value] of Object.entries(obj)) {
    const newKey = prefix ? `${prefix}.${key}` : key;

    if (isPlainObject(value) && Object.keys(value).length > 0) {
      flattenObject(value, newKey, res);
    } else {
      res[newKey] = value;
    }
  }

  return res;
}
