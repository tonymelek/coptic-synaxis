/**
 * Marketing site interactivity.
 * Bundled by Astro (no CDN dependency) — mobile nav, package tabs, install
 * command switcher, copy buttons, and the contact feedback form.
 */

const PACKAGE_MANAGERS: Record<string, (pkg: string) => string> = {
  npm: (pkg) => `npm install ${pkg}`,
  yarn: (pkg) => `yarn add ${pkg}`,
  pnpm: (pkg) => `pnpm add ${pkg}`,
  bun: (pkg) => `bun add ${pkg}`,
};

function initMobileNav() {
  const toggle = document.getElementById('menu-toggle');
  const menu = document.getElementById('mobile-menu');
  const openIcon = document.getElementById('hamburger-icon');
  const closeIcon = document.getElementById('close-icon');

  if (!toggle || !menu) return;

  toggle.addEventListener('click', () => {
    const isOpen = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!isOpen));
    menu.classList.toggle('hidden', isOpen);
    menu.classList.toggle('flex', !isOpen);
    openIcon?.classList.toggle('hidden', !isOpen);
    closeIcon?.classList.toggle('hidden', isOpen);
  });
}

function activatePackageTab(root: ParentNode, name: string) {
  const tabs = root.querySelectorAll('[data-tab]');
  const panels = root.querySelectorAll('[data-panel]');

  tabs.forEach((tab) => {
    const on = tab.getAttribute('data-tab') === name;
    tab.classList.toggle('is-active', on);
    tab.setAttribute('aria-selected', on ? 'true' : 'false');
  });

  panels.forEach((panel) => {
    const on = panel.getAttribute('data-panel') === name;
    panel.classList.toggle('hidden', !on);
    panel.toggleAttribute('hidden', !on);
  });
}

function initPackageTabs() {
  document.querySelectorAll('[data-tabs]').forEach((root) => {
    root.querySelectorAll('[data-tab]').forEach((tab) => {
      tab.addEventListener('click', () => {
        activatePackageTab(root, tab.getAttribute('data-tab') ?? '');
      });
    });
  });

  document.querySelectorAll('[data-install]').forEach((root) => {
    const pkg = root.getAttribute('data-install');
    const codeEl = root.querySelector('[data-install-cmd]');
    if (!pkg) return;

    root.querySelectorAll('[data-pm]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pm = btn.getAttribute('data-pm');
        root.querySelectorAll('[data-pm]').forEach((b) => {
          const on = b === btn;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        if (codeEl && pm && PACKAGE_MANAGERS[pm]) {
          codeEl.textContent = PACKAGE_MANAGERS[pm](pkg);
        }
      });
    });
  });

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const target = document.querySelector(btn.getAttribute('data-copy') ?? '');
      if (!target) return;

      const text = target.textContent ?? '';
      try {
        await navigator.clipboard.writeText(text.trim());
        const prev = btn.textContent;
        btn.textContent = 'Copied';
        window.setTimeout(() => {
          btn.textContent = prev;
        }, 1400);
      } catch {
        /* clipboard unavailable — ignore */
      }
    });
  });

  // Deep-link to the citation panel via hash.
  const hash = (location.hash || '').replace(/^#/, '');
  if (hash === 'bible-citation-text' || hash === 'citation') {
    const tab = document.querySelector('[data-tab="citation"]');
    tab?.click();
  }
}

function initContactForm() {
  const form = document.getElementById('feedback-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const btn = document.getElementById('submit-btn');
    const status = document.getElementById('form-status');
    if (!btn || !status) return;

    btn.setAttribute('disabled', '');
    btn.textContent = 'Submitting…';
    status.className = 'hidden text-sm font-medium';

    const payload = {
      name: (document.getElementById('name') as HTMLInputElement | null)?.value ?? '',
      email: (document.getElementById('email') as HTMLInputElement | null)?.value ?? '',
      submissionType: (document.getElementById('category') as HTMLSelectElement | null)?.value ?? '',
      message: (document.getElementById('message') as HTMLTextAreaElement | null)?.value ?? '',
      source: 'coptic-synaxis',
    };

    try {
      const res = await fetch('/api/submitFeedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Submission failed');
      }

      status.textContent = 'Thank you — your message has been submitted.';
      status.className = 'text-sm font-medium text-green-700';
      form.reset();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Submission failed';
      status.textContent = `${message}. Please try again, or open a GitHub issue.`;
      status.className = 'text-sm font-medium text-red-600';
    } finally {
      btn.removeAttribute('disabled');
      btn.textContent = 'Send message';
    }
  });
}

function init() {
  initMobileNav();
  initPackageTabs();
  initContactForm();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
