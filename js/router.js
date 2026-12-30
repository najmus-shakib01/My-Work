/* =========================================================
   My Work — Client-Side History API Router
   ========================================================= */

const routes = [];
let notFoundHandler = null;
let onRouteChange = null;

function compilePath(pattern) {
  const paramNames = [];
  const regexStr = pattern
    .replace(/\//g, '\\/')
    .replace(/:([a-zA-Z0-9_]+)/g, (_, name) => {
      paramNames.push(name);
      return '([^\\/]+)';
    });
  return {
    regex: new RegExp(`^${regexStr}\\/?$`),
    paramNames
  };
}

export const router = {
  register(pattern, meta, handler) {
    const { regex, paramNames } = compilePath(pattern);
    routes.push({ pattern, regex, paramNames, meta, handler });
  },

  setNotFound(handler) {
    notFoundHandler = handler;
  },

  setChangeListener(fn) {
    onRouteChange = fn;
  },

  getCurrentPath() {
    return window.location.pathname || '/';
  },

  match(pathname) {
    const clean = pathname === '' ? '/' : pathname;
    for (const route of routes) {
      const m = clean.match(route.regex);
      if (m) {
        const params = {};
        route.paramNames.forEach((name, idx) => {
          params[name] = decodeURIComponent(m[idx + 1]);
        });
        return { route, params };
      }
    }
    return null;
  },

  navigate(path, { replace = false } = {}) {
    if (!path.startsWith('/')) path = '/' + path;
    if (replace) {
      window.history.replaceState({}, '', path);
    } else if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    this.resolve();
    window.scrollTo({ top: 0, behavior: 'auto' });
  },

  resolve() {
    const pathname = this.getCurrentPath();
    const matched = this.match(pathname);

    if (matched) {
      if (onRouteChange) onRouteChange(pathname, matched.route.meta);
      matched.route.handler(matched.params);
    } else {
      if (onRouteChange) onRouteChange(pathname, { title: 'পৃষ্ঠা পাওয়া যায়নি', nav: '' });
      if (notFoundHandler) notFoundHandler(pathname);
    }
  },

  start() {
    window.addEventListener('popstate', () => this.resolve());

    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[data-link]');
      if (!link) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      const href = link.getAttribute('href');
      if (!href || !href.startsWith('/')) return;
      e.preventDefault();
      this.navigate(href);
    });

    this.resolve();
  }
};
