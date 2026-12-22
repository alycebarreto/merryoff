import React from 'react';
import { createRoot } from 'react-dom/client';

const h = React.createElement;

function BrandHeader({ navigationHtml }) {
  return h('header', { className: 'top' }, [
    h('a', { className: 'wordmark', href: '#inicio', 'aria-label': 'Merry OFF, início', key: 'brand' }, [
      h('span', { className: 'wordmark-seal', 'aria-hidden': 'true', key: 'seal' }, '✶'),
      h('span', { className: 'wordmark-copy', key: 'copy' }, [
        h('span', { key: 'title' }, ['Merry ', h('strong', { key: 'off' }, 'OFF')]),
        h('small', { key: 'season' }, 'CHRISTMAS · 2026'),
      ]),
    ]),
    h('nav', {
      id: 'nav',
      'aria-label': 'Navegação principal',
      dangerouslySetInnerHTML: { __html: navigationHtml || '' },
      key: 'navigation',
    }),
  ]);
}

function MainContent({ contentHtml }) {
  return h('main', {
    id: 'content',
    dangerouslySetInnerHTML: { __html: contentHtml || '' },
  });
}

function StatusToast({ message }) {
  return h('div', {
    id: 'status',
    className: message ? 'status-toast is-visible' : 'status-toast',
    role: 'status',
    'aria-live': 'polite',
    'aria-atomic': 'true',
  }, message || '');
}

function AppShell({ navigationHtml, contentHtml, notice, syncCountdown }) {
  React.useLayoutEffect(() => { syncCountdown?.(); }, [contentHtml, syncCountdown]);
  return h(React.Fragment, null, [
    h('div', { className: 'ambient-seal ambient-seal-left', 'aria-hidden': 'true', key: 'left' }, '❧'),
    h('div', { className: 'ambient-seal ambient-seal-right', 'aria-hidden': 'true', key: 'right' }, '✧'),
    h(BrandHeader, { navigationHtml, key: 'header' }),
    h(MainContent, { contentHtml, key: 'main' }),
    h(StatusToast, { message: notice, key: 'toast' }),
  ]);
}

let root;

function renderApp(props) {
  if (!root) {
    const container = document.getElementById('app');
    if (!container) throw new Error('O ponto de entrada React #app não existe.');
    root = createRoot(container);
  }
  root.render(h(AppShell, props));
}

window.MerryReactShell = Object.freeze({ render: renderApp });
