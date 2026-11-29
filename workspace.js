import './activity.js?v=1';

const status = document.getElementById('lab-workspace-status');
const links = [...document.querySelectorAll('[data-lab-mode]')];
const pages = {
  photo: {
    root: document.getElementById('photo-editor'),
    title: 'MII PHOTO LAB · MII NETWORK',
    view: () => import('./photo-view.js?v=1'),
    engine: () => import('./lab.js?v=6'),
  },
  text: {
    root: document.getElementById('motion-editor'),
    title: 'MII MOTION LAB · MII NETWORK',
    view: () => import('./motion-view.js?v=2'),
    engine: () => import('./motion-lab.js?v=2'),
  },
  video: {
    root: document.getElementById('video-editor'),
    title: 'MII VIDEO CC · MII NETWORK',
    view: () => import('./video-view.js?v=1'),
    engine: async () => {
      await Promise.all([
        'video-presets.js?v=3',
        'video-master.js?v=1',
        'video-master-looks.js?v=2',
        'video-signature-looks.js?v=1',
        'video-stack.js?v=2',
        'alight-grade.js?v=3',
        'video-finishing.js?v=2',
      ].map(loadScript));
      return import('./video.js?v=12');
    },
  },
};

const scripts = new Map();
let activeMode;
let navigation = 0;

function loadScript(source) {
  if (!scripts.has(source)) {
    const pending = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = new URL(source, import.meta.url);
      script.async = false;
      script.onload = resolve;
      script.onerror = () => {
        script.remove();
        reject(new Error('An editor script did not load.'));
      };
      document.head.append(script);
    }).catch(error => {
      scripts.delete(source);
      throw error;
    });
    scripts.set(source, pending);
  }
  return scripts.get(source);
}

function prepare(mode) {
  const page = pages[mode];
  if (!page.pending) {
    const prepared = async () => {
      const { default: markup } = await page.view();
      page.root.innerHTML = markup;
      page.module = await page.engine();
      page.heading = page.root.querySelector('h1');
      page.heading.tabIndex = -1;
    };
    page.pending = prepared().catch(error => {
      page.root.replaceChildren();
      delete page.pending;
      throw error;
    });
  }
  return page.pending;
}

async function show(mode, link) {
  const visit = ++navigation;
  const page = pages[mode];
  if (activeMode === mode) {
    status.textContent = '';
    return;
  }
  if (!page.module) status.textContent = 'Opening editor…';
  try {
    await prepare(mode);
  } catch {
    if (visit === navigation) status.textContent = 'Editor unavailable. Select its tab to retry.';
    return;
  }
  if (visit !== navigation) return;

  if (activeMode) {
    const previous = pages[activeMode];
    previous.scroll = window.scrollY;
    previous.module.leaveVideoEditor?.();
    previous.module.leaveEditor?.();
    previous.root.hidden = true;
  }
  if (link) history.pushState(null, '', link.href);
  activeMode = mode;
  document.body.dataset.editor = mode;
  document.title = page.title;
  page.root.hidden = false;
  page.module.enterEditor?.();
  status.textContent = '';
  for (const option of links) {
    if (option.dataset.labMode === mode) option.setAttribute('aria-current', 'page');
    else option.removeAttribute('aria-current');
  }
  if (link) page.heading.focus({ preventScroll: true });
  window.scrollTo(0, page.scroll ?? 0);
}

for (const link of links) {
  link.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey ||
        event.altKey || event.shiftKey) return;
    event.preventDefault();
    void show(link.dataset.labMode, link);
  });
}

history.scrollRestoration = 'manual';
window.addEventListener('popstate', () => {
  const pageName = location.pathname.split('/').at(-1);
  const link = links.find((option) => option.getAttribute('href') === pageName);
  void show(link?.dataset.labMode ?? 'photo');
});

const initialMode = document.body.dataset.editor;
void show(initialMode).then(() => {
  if (initialMode === 'text') return;
  const warmOtherEditor = () => {
    if (activeMode === initialMode) void prepare(initialMode === 'photo' ? 'video' : 'photo').catch(() => {});
  };
  if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(warmOtherEditor);
  else window.setTimeout(warmOtherEditor, 600);
});
