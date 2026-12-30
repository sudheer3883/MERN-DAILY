/**
 * index.js
 * Entry point module exporting all Day 16 React & Vite utilities and components.
 */

export { formatGreeting, calculateViteMetrics, sanitizeComponentName } from './utils/formatters.js';
export { Header, renderHeaderElement } from './components/Header.js';
export { App, createAppState, handleIncrement, handleUpdateName } from './App.js';
