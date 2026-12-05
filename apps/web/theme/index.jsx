import { Head, isEqualPath, ThemeContext, useLocation } from '@rspress/core/runtime';
import { IconMoon, IconSun, Layout as SiteLayout, NavHamburger as DefaultNavHamburger, SvgWrapper } from '@rspress/core/theme-original';
import { useContext, useEffect, useRef } from 'react';

export * from '@rspress/core/theme-original';

export function Layout() {
  return <SiteLayout />;
}

// The navigation already links to RoboXHub's custom search.
export function Search() {
  return null;
}

export function SwitchAppearance({ onClick }) {
  const { theme, setTheme } = useContext(ThemeContext);
  const dark = theme === 'dark';
  return (
    <button type="button" aria-label="Dark mode" aria-pressed={dark} className="rp-switch-appearance" onClick={() => {
      setTheme(dark ? 'light' : 'dark');
      onClick?.();
    }}>
      <SvgWrapper aria-hidden="true" icon={dark ? IconMoon : IconSun} fill="currentColor" />
    </button>
  );
}

function currentLink(link, pathname, active) {
  return isEqualPath(link, pathname) ? 'page' : active ? 'location' : undefined;
}

function markCurrentLinks(links, pathname, isActive) {
  for (const link of links) {
    const current = currentLink(link.pathname, pathname, isActive(link));
    if (current) link.setAttribute('aria-current', current);
    else link.removeAttribute('aria-current');
  }
}

export function NavHamburger(props) {
  const host = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    const primary = host.current?.closest('.rp-nav__right');
    if (!primary) return;
    primary.setAttribute('role', 'navigation');
    primary.setAttribute('aria-label', 'Primary navigation');
    markCurrentLinks(primary.querySelectorAll('.rp-nav-menu__item > a[href]'), pathname,
      link => link.parentElement.classList.contains('rp-nav-menu__item--active'));
  }, [pathname]);

  useEffect(() => {
    const toggle = host.current?.querySelector('.rp-nav-hamburger__sm');
    const portal = document.getElementById('__rspress_modal_container');
    if (!toggle || !portal) return;

    const getMenu = () => portal.querySelector('.rp-nav-screen--open');
    function syncMenu() {
      const menu = getMenu();
      toggle.setAttribute('aria-expanded', String(Boolean(menu)));
      if (!menu) {
        toggle.removeAttribute('aria-controls');
      } else if (!menu.id) {
        menu.id = 'roboxhub-mobile-navigation';
        menu.setAttribute('role', 'navigation');
        menu.setAttribute('aria-label', 'Site navigation');
        toggle.setAttribute('aria-controls', menu.id);
        menu.querySelector('a[href]')?.focus({ preventScroll: true });
      }
      if (menu) markCurrentLinks(menu.querySelectorAll('.rp-nav-screen-menu-item[href]'), pathname,
        link => link.classList.contains('rp-nav-screen-menu-item--active'));
    }

    function handleMenuKey(event) {
      const menu = getMenu();
      if (!menu) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        toggle.click();
        toggle.focus();
      } else if (event.key === 'Tab') {
        const links = [...menu.querySelectorAll('a[href], button:not([disabled])')]
          .filter(element => element.getClientRects().length);
        const order = [toggle, ...links];
        const activeIndex = order.indexOf(document.activeElement);
        const step = event.shiftKey ? -1 : 1;
        const index = activeIndex < 0 && event.shiftKey ? 0 : activeIndex;
        event.preventDefault();
        order[(index + step + order.length) % order.length].focus();
      }
    }

    toggle.setAttribute('aria-label', 'Site menu');
    const observer = new MutationObserver(syncMenu);
    observer.observe(portal, { childList: true, subtree: true });
    document.addEventListener('keydown', handleMenuKey);
    syncMenu();
    return () => {
      observer.disconnect();
      document.removeEventListener('keydown', handleMenuKey);
    };
  }, [pathname]);

  return <span ref={host} className="rx-review-default-menu"><DefaultNavHamburger {...props} /></span>;
}

export function NotFoundLayout() {
  return (
    <main className="rp-not-found">
      <Head><meta name="robots" content="noindex, nofollow" /></Head>
      <p className="rp-not-found__error-code">404</p>
      <h1 className="rp-not-found__title">Page not found</h1>
      <p>The page could not be found. You can go home or search RoboXHub.</p>
      <nav className="rp-not-found__action rx-not-found-links" aria-label="Find another page">
        <a className="rp-not-found__home-link" href="/index.html">Go to home</a>
        <a className="rp-not-found__home-link" href="/search.html">Search RoboXHub</a>
      </nav>
    </main>
  );
}
