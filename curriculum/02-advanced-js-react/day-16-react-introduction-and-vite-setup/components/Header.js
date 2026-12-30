/**
 * components/Header.js
 * Header component simulating Vite + React setup display.
 */

export function Header({ title = 'React + Vite Hub', version = '18.3.0', viteVersion = '5.4.0' } = {}) {
  return `
    <header class="vite-header">
      <div class="logo-area">
        <span class="vite-badge">⚡ Vite v${viteVersion}</span>
        <span class="react-badge">⚛️ React v${version}</span>
      </div>
      <h1>${title}</h1>
      <p class="subtitle">Next-generation frontend tooling & declarative UI</p>
    </header>
  `.trim();
}

export function renderHeaderElement(props) {
  // Returns structured virtual representation for testing / server rendering
  return {
    type: 'header',
    props: {
      className: 'vite-header',
      title: props?.title || 'React + Vite Hub',
      version: props?.version || '18.3.0',
      viteVersion: props?.viteVersion || '5.4.0'
    },
    children: [
      { type: 'span', props: { className: 'vite-badge' }, children: `⚡ Vite v${props?.viteVersion || '5.4.0'}` },
      { type: 'span', props: { className: 'react-badge' }, children: `⚛️ React v${props?.version || '18.3.0'}` },
      { type: 'h1', props: {}, children: props?.title || 'React + Vite Hub' },
      { type: 'p', props: { className: 'subtitle' }, children: 'Next-generation frontend tooling & declarative UI' }
    ]
  };
}
