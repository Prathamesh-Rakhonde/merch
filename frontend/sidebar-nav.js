(function () {
  'use strict';

  // Prevent double initialization
  if (window.__sidebarNavInitialized) return;
  window.__sidebarNavInitialized = true;

  // 1. Centralized Active Store Context Helper
  window.getActiveStoreId = function () {
    try {
      return localStorage.getItem('active_store_id') || '';
    } catch {
      return '';
    }
  };

  window.setActiveStoreId = function (storeId) {
    try {
      if (storeId) {
        localStorage.setItem('active_store_id', storeId);
      } else {
        localStorage.removeItem('active_store_id');
      }
      window.dispatchEvent(new CustomEvent('active_store_changed', { detail: { storeId } }));
    } catch (e) {
      console.warn('[STORE CONTEXT] Failed to set active_store_id:', e);
    }
  };

  // 2. Centralized Fetch Interceptor to inject x-store-id and Authorization headers
  if (typeof window.fetch === 'function' && !window.__storeFetchIntercepted) {
    window.__storeFetchIntercepted = true;
    const originalFetch = window.fetch;

    window.fetch = function (resource, init = {}) {
      try {
        const activeStoreId = window.getActiveStoreId();
        const token = localStorage.getItem('token') || localStorage.getItem('session_token');
        const url = typeof resource === 'string' ? resource : (resource?.url || '');

        if (typeof url === 'string' && url.includes('/api/') && !url.includes('/api/auth/')) {
          init = init || {};
          // Inject store context
          if (activeStoreId) {
            if (init.headers instanceof Headers) {
              if (!init.headers.has('x-store-id')) {
                init.headers.set('x-store-id', activeStoreId);
              }
            } else if (Array.isArray(init.headers)) {
              if (!init.headers.some(([k]) => k.toLowerCase() === 'x-store-id')) {
                init.headers.push(['x-store-id', activeStoreId]);
              }
            } else if (typeof init.headers === 'object' && init.headers !== null) {
              if (!init.headers['x-store-id'] && !init.headers['X-Store-Id']) {
                init.headers['x-store-id'] = activeStoreId;
              }
            } else {
              init.headers = { 'x-store-id': activeStoreId };
            }
          }
          // Inject Authorization token for trusted server-side authentication
          if (token) {
            if (init.headers instanceof Headers) {
              if (!init.headers.has('authorization')) {
                init.headers.set('authorization', 'Bearer ' + token);
              }
            } else if (Array.isArray(init.headers)) {
              if (!init.headers.some(([k]) => k.toLowerCase() === 'authorization')) {
                init.headers.push(['authorization', 'Bearer ' + token]);
              }
            } else if (typeof init.headers === 'object' && init.headers !== null) {
              if (!init.headers['authorization'] && !init.headers['Authorization']) {
                init.headers['authorization'] = 'Bearer ' + token;
              }
            } else {
              init.headers = { ...init.headers, authorization: 'Bearer ' + token };
            }
          }
        }
      } catch (err) {
        console.warn('[STORE CONTEXT] Header injection warning:', err);
      }
      return originalFetch.call(this, resource, init);
    };
  }

  function normalizePath(path) {
    if (!path) return '/dashboard';
    let p = path.split('?')[0].split('#')[0];
    if (p.endsWith('/') && p.length > 1) {
      p = p.slice(0, -1);
    }
    return p;
  }

  function updateActiveSidebarLink() {
    const currentPath = normalizePath(window.location.pathname);
    const navLinks = document.querySelectorAll('aside#sidebar-menu nav a, header nav a');
    
    navLinks.forEach(link => {
      const href = link.getAttribute('href');
      const normHref = normalizePath(href);
      const icon = link.querySelector('svg');

      if (normHref === currentPath) {
        link.className = 'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition bg-zinc-800 text-white font-semibold';
        if (icon) {
          icon.classList.add('text-indigo-400');
        }
      } else {
        link.className = 'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition text-zinc-300 hover:bg-zinc-900 hover:text-white';
        if (icon) {
          icon.classList.remove('text-indigo-400');
        }
      }
    });
  }

  function closeMobileMenu() {
    const sidebar = document.getElementById('sidebar-menu');
    const backdrop = document.querySelector('.fixed.inset-0.bg-black\\/80');
    if (sidebar) {
      sidebar.classList.add('-translate-x-full');
      sidebar.classList.remove('translate-x-0');
    }
    if (backdrop) {
      backdrop.classList.add('opacity-0', 'pointer-events-none');
      backdrop.classList.remove('opacity-100', 'pointer-events-auto');
    }
  }

  function openMobileMenu() {
    const sidebar = document.getElementById('sidebar-menu');
    const backdrop = document.querySelector('.fixed.inset-0.bg-black\\/80');
    if (sidebar) {
      sidebar.classList.remove('-translate-x-full');
      sidebar.classList.add('translate-x-0');
    }
    if (backdrop) {
      backdrop.classList.remove('opacity-0', 'pointer-events-none');
      backdrop.classList.add('opacity-100', 'pointer-events-auto');
    }
  }

  document.addEventListener('click', function (e) {
    // Logout button click
    const logoutBtn = e.target.closest('#logout-btn');
    if (logoutBtn) {
      e.preventDefault();
      if (typeof window.showDemoToast === 'function') {
        window.showDemoToast('Returning to MerchMindz portfolio landing page.', 'info');
      }
      window.location.href = '/';
      return;
    }

    // Mobile menu toggle
    const menuBtn = e.target.closest('button[aria-label="Open Navigation Menu"]');
    if (menuBtn) {
      e.preventDefault();
      openMobileMenu();
      return;
    }

    const closeBtn = e.target.closest('#close-menu-btn, button[aria-label="Close Menu"]');
    if (closeBtn) {
      e.preventDefault();
      closeMobileMenu();
      return;
    }

    const backdrop = e.target.closest('.fixed.inset-0.bg-black\\/80');
    if (backdrop) {
      closeMobileMenu();
      return;
    }
  });

  // Check subscription entitlement status and synchronize active store
  async function checkSubscriptionStatus() {
    const API_BASE = "";
    
    // Ensure token is hydrated for seamless cross-port fetch authentication
    if (!localStorage.getItem('token')) {
      try {
        const sessionRes = await fetch(API_BASE + "/api/auth/session", { credentials: "include" });
        if (sessionRes.ok) {
          const sessionData = await sessionRes.json();
          if (sessionData && sessionData.token) {
            localStorage.setItem('token', sessionData.token);
          }
        }
      } catch (e) {}
    }

    // Synchronize active store context with server
    fetch(API_BASE + "/api/store", { credentials: "include" })
      .then(res => res.json())
      .then(stores => {
        if (Array.isArray(stores) && stores.length > 0) {
          const current = window.getActiveStoreId();
          const exists = stores.some(s => s.id === current);
          if (!current || !exists) {
            window.setActiveStoreId(stores[0].id);
          }
        }
      })
      .catch(() => {});

    fetch(API_BASE + "/api/subscription/status", { credentials: "include" })
      .then(res => res.json())
      .then(data => {
        if (!data || data.error) return;

        // 1. Render plan badge in sidebar if container exists
        const planNameEl = document.getElementById("user-plan-badge");
        if (planNameEl) {
          planNameEl.textContent = data.planName || data.plan || "BASE";
        }

        // 2. Authoritative Lifetime check: Lifetime plans NEVER expire and are NEVER read-only
        const isLifetime = Boolean(data.isLifetime || data.plan === 'LIFETIME' || data.planName === 'Lifetime Plan');
        const isExpiredOrReadOnly = !isLifetime && Boolean(data.isReadOnly || data.isExpired || data.status === 'EXPIRED');

        if (isExpiredOrReadOnly) {
          let banner = document.getElementById("subscription-expired-banner");
          if (!banner) {
            banner = document.createElement("div");
            banner.id = "subscription-expired-banner";
            banner.className = "bg-amber-950/40 border-b border-amber-900/60 px-4 py-2.5 text-xs text-amber-300 flex flex-wrap items-center justify-between gap-2 shadow-lg sticky top-0 z-50 backdrop-blur-md";
            banner.innerHTML = `
              <div class="flex items-center gap-2">
                <span class="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
                <span><strong>Plan Expired (Read-Only Mode):</strong> Your historical data is still available, but live monitoring and AI features are paused.</span>
              </div>
              <a href="/checkout?plan=${(data.plan || 'pro').toLowerCase()}" class="bg-amber-400 hover:bg-amber-300 text-black font-bold px-3 py-1 rounded-md text-xs transition shadow-sm">
                Renew Plan &rarr;
              </a>
            `;
            const mainContent = document.querySelector("main") || document.body;
            if (mainContent.firstChild) {
              mainContent.insertBefore(banner, mainContent.firstChild);
            } else {
              mainContent.appendChild(banner);
            }
          }
        } else {
          // If active or Lifetime, ensure ANY expired banner is removed from DOM immediately
          const banner = document.getElementById("subscription-expired-banner");
          if (banner) {
            banner.remove();
          }
        }
      })
      .catch(() => {});
  }

  // Listen to active store changes to re-check entitlements
  window.addEventListener('active_store_changed', checkSubscriptionStatus);

  // Ensure active class matches current route on page load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      updateActiveSidebarLink();
      checkSubscriptionStatus();
    });
  } else {
    updateActiveSidebarLink();
    checkSubscriptionStatus();
  }
})();

