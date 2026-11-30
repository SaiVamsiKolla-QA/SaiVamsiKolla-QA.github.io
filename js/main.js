(() => {
  const root = document.documentElement;
  const header = document.querySelector('.site-header');
  const menuButton = document.querySelector('.nav-toggle');
  const menu = document.querySelector('.nav-menu');
  const desktopQuery = window.matchMedia('(min-width: 1081px)');

  function setMenuState(open, { restoreFocus = false } = {}) {
    if (!header || !menuButton || !menu) return;

    const canOpen = header.dataset.navCompact === 'true';
    const nextOpen = Boolean(open && canOpen);
    menuButton.setAttribute('aria-expanded', String(nextOpen));
    menuButton.setAttribute('aria-label', nextOpen ? 'Close navigation menu' : 'Open navigation menu');
    header.dataset.navOpen = String(nextOpen);
    menu.hidden = canOpen ? !nextOpen : false;

    if (restoreFocus) menuButton.focus();
  }

  function initializeNavigation() {
    if (!header || !menuButton || !menu) return;

    header.dataset.navEnhanced = 'true';
    menuButton.hidden = false;
    const nav = header.querySelector('.site-nav');
    function updateLayout() {
      if (!nav) return;
      const wasOpen = menuButton.getAttribute('aria-expanded') === 'true';
      header.dataset.navCompact = 'false';
      menu.hidden = false;
      header.dataset.navCompact = String(!desktopQuery.matches || nav.scrollWidth > nav.clientWidth + 1);
      setMenuState(wasOpen);
    }
    updateLayout();
    if (nav) new ResizeObserver(updateLayout).observe(nav);

    menuButton.addEventListener('click', () => {
      const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
      setMenuState(!isOpen);
    });

    menu.addEventListener('click', (event) => {
      if (event.target instanceof Element && event.target.closest('a')) {
        setMenuState(false);
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
        event.preventDefault();
        setMenuState(false, { restoreFocus: true });
      }
    });

    document.addEventListener('pointerdown', (event) => {
      if (
        menuButton.getAttribute('aria-expanded') === 'true' &&
        event.target instanceof Node &&
        !header.contains(event.target)
      ) {
        setMenuState(false);
      }
    });

    desktopQuery.addEventListener('change', updateLayout);
  }

  const themeButton = document.querySelector('.theme-toggle');
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const colorScheme = document.querySelector('meta[name="color-scheme"]');

  const systemThemeQuery = window.matchMedia('(prefers-color-scheme: dark)');
  const queryTheme = new URLSearchParams(window.location.search).get('theme');
  const hasQueryTheme = queryTheme === 'light' || queryTheme === 'dark';

  function setTheme(preference, { persist = false } = {}) {
    root.dataset.themePreference = preference;
    const nextTheme = preference === 'system' ? (systemThemeQuery.matches ? 'dark' : 'light') : preference;
    root.dataset.theme = nextTheme;
    if (colorScheme) colorScheme.setAttribute('content', preference === 'system' ? 'light dark' : nextTheme);

    if (themeButton) {
      themeButton.setAttribute('aria-pressed', String(nextTheme === 'dark'));
      themeButton.setAttribute('aria-label', `Switch to ${nextTheme === 'dark' ? 'light' : 'dark'} theme`);
    }

    if (themeColor) {
      themeColor.setAttribute('content', nextTheme === 'dark' ? '#08111f' : '#f7f9fc');
    }

    if (persist) {
      try {
        if (preference === 'system') localStorage.removeItem('theme');
        else localStorage.setItem('theme', preference);
      } catch (error) {
        // Theme persistence is an enhancement; the visible state is already updated.
      }
    }
  }

  function initializeTheme() {
    setTheme(root.dataset.themePreference);
    systemThemeQuery.addEventListener('change', () => {
      if (root.dataset.themePreference === 'system') setTheme('system');
    });
    window.addEventListener('storage', (event) => {
      if (hasQueryTheme || (event.key !== 'theme' && event.key !== null)) return;
      try {
        if (event.storageArea !== localStorage) return;
      } catch (error) {
        return;
      }
      const storedTheme = event.key === null ? null : event.newValue;
      setTheme(storedTheme === 'light' || storedTheme === 'dark' ? storedTheme : 'system');
    });
    if (!themeButton) return;

    themeButton.hidden = false;
    themeButton.addEventListener('click', () => {
      const target = root.dataset.theme === 'dark' ? 'light' : 'dark';
      const systemTheme = systemThemeQuery.matches ? 'dark' : 'light';
      setTheme(target === systemTheme ? 'system' : target, { persist: true });
    });
  }

  const copyEmailButton = document.querySelector('[data-copy-email]');
  const copyEmailStatus = document.getElementById('copy-email-status');

  function initializeCopyEmail() {
    if (
      !(copyEmailButton instanceof HTMLButtonElement) ||
      !copyEmailStatus ||
      !navigator.clipboard ||
      typeof navigator.clipboard.writeText !== 'function'
    ) return;

    copyEmailButton.hidden = false;
    copyEmailButton.addEventListener('click', async () => {
      const email = copyEmailButton.dataset.copyEmail;
      if (!email) return;

      copyEmailStatus.textContent = 'Copying email address…';
      try {
        await navigator.clipboard.writeText(email);
        copyEmailStatus.textContent = 'Email address copied to clipboard.';
      } catch (error) {
        copyEmailStatus.textContent = 'Could not copy the email address. Select and copy it manually.';
      }
    });
  }

  initializeTheme();
  initializeNavigation();
  initializeCopyEmail();
  root.dataset.js = 'enabled';
})();
