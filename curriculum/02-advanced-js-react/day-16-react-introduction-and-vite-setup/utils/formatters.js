/**
 * utils/formatters.js
 * Pure utility functions for Day 16: React Introduction and Vite Setup.
 */

export function formatGreeting(name = 'Developer') {
  const trimmed = name.trim();
  const displayName = trimmed.length > 0 ? trimmed : 'Developer';
  return `Hello, ${displayName}! Welcome to React & Vite.`;
}

export function calculateViteMetrics({ modulesCount = 1, hmrLatencyMs = 15, bundleSizeKb = 42 }) {
  const count = Math.max(0, Number(modulesCount) || 0);
  const latency = Math.max(0, Number(hmrLatencyMs) || 0);
  const size = Math.max(0, Number(bundleSizeKb) || 0);

  const performanceScore = Math.max(0, 100 - (latency * 0.5) - (size * 0.1));

  return {
    modulesCount: count,
    hmrLatencyMs: latency,
    bundleSizeKb: size,
    performanceScore: Number(performanceScore.toFixed(1)),
    status: latency < 30 ? 'Lightning Fast HMR' : 'Needs Optimization'
  };
}

export function sanitizeComponentName(rawName) {
  if (!rawName || typeof rawName !== 'string') return 'DefaultComponent';
  // Remove non-alphanumeric chars and ensure PascalCase
  const cleaned = rawName.replace(/[^a-zA-Z0-9]/g, '');
  if (!cleaned) return 'DefaultComponent';
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}
