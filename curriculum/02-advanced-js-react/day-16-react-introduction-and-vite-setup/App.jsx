/**
 * App.jsx
 * Main Application component demonstrating unidirectional data flow, virtual DOM concepts, and Vite metrics.
 */

import { Header, renderHeaderElement } from './components/Header.jsx';
import { formatGreeting, calculateViteMetrics, sanitizeComponentName } from './utils/formatters.js';

export function createAppState(initialName = 'MERN Developer') {
  return {
    userName: sanitizeComponentName(initialName),
    counter: 0,
    modulesCount: 14,
    hmrLatencyMs: 12,
    bundleSizeKb: 38.5
  };
}

export function handleIncrement(state) {
  return {
    ...state,
    counter: state.counter + 1,
    hmrLatencyMs: Math.max(8, state.hmrLatencyMs - 1)
  };
}

export function handleUpdateName(state, newName) {
  return {
    ...state,
    userName: sanitizeComponentName(newName)
  };
}

export function App(state = createAppState()) {
  const greeting = formatGreeting(state.userName);
  const metrics = calculateViteMetrics({
    modulesCount: state.modulesCount,
    hmrLatencyMs: state.hmrLatencyMs,
    bundleSizeKb: state.bundleSizeKb
  });

  const headerHtml = Header({ title: `${state.userName}'s React Workspace` });
  const virtualHeader = renderHeaderElement({ title: `${state.userName}'s React Workspace` });

  return {
    greeting,
    metrics,
    counter: state.counter,
    headerHtml,
    virtualHeader,
    renderString: `
      <div id="root">
        ${headerHtml}
        <main>
          <section class="welcome-section">
            <p>${greeting}</p>
            <div class="counter-box">
              <span>Clicks: ${state.counter}</span>
            </div>
          </section>
          <section class="metrics-section">
            <h3>Vite Performance Metrics</h3>
            <ul>
              <li>Modules: ${metrics.modulesCount}</li>
              <li>HMR Latency: ${metrics.hmrLatencyMs}ms</li>
              <li>Bundle Size: ${metrics.bundleSizeKb} KB</li>
              <li>Status: ${metrics.status} (Score: ${metrics.performanceScore})</li>
            </ul>
          </section>
        </main>
      </div>
    `.trim()
  };
}
