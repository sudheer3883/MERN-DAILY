/**
 * utils/validators.js
 * Prop validation helpers and structural sanity checks for React component kits.
 */

export function validateComponentProps(componentName, props, expectedTypes = {}) {
  const errors = [];

  for (const [propName, expectedType] of Object.entries(expectedTypes)) {
    const val = props[propName];

    if (val === undefined || val === null) {
      if (expectedType.required) {
        errors.push(`Missing required prop '${propName}' in ${componentName}.`);
      }
      continue;
    }

    const actualType = typeof val;
    const targetType = expectedType.type;

    if (targetType === 'array') {
      if (!Array.isArray(val)) {
        errors.push(`Prop '${propName}' in ${componentName} expected type 'array', got '${actualType}'.`);
      }
    } else if (targetType === 'function') {
      if (typeof val !== 'function') {
        errors.push(`Prop '${propName}' in ${componentName} expected type 'function', got '${actualType}'.`);
      }
    } else if (actualType !== targetType) {
      errors.push(`Prop '${propName}' in ${componentName} expected type '${targetType}', got '${actualType}'.`);
    }

    if (expectedType.enum && !expectedType.enum.includes(val)) {
      errors.push(`Prop '${propName}' in ${componentName} has invalid value '${val}'. Allowed: ${expectedType.enum.join(', ')}.`);
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

export function validateListKeys(items) {
  const keyMap = new Map();
  const duplicateKeys = [];

  items.forEach((item, index) => {
    if (!item.id && item.id !== 0) {
      duplicateKeys.push({ index, reason: 'missing-id' });
      return;
    }
    const key = String(item.id);
    if (keyMap.has(key)) {
      duplicateKeys.push({ index, key, reason: 'duplicate-id' });
    } else {
      keyMap.set(key, index);
    }
  });

  return {
    hasUniqueKeys: duplicateKeys.length === 0,
    duplicateKeys,
    totalItems: items.length
  };
}
