// Multi-section Docker best practices checklist (CSP-safe)
(function () {
  'use strict';

  const STORAGE_KEY = 'docker_best_practices_v1';

  /**
   * Priority levels used for color coding (p0=Critical … p3=Low)
   * @typedef {0|1|2|3} Priority
   * @typedef {{ id: string, text: string, prio: Priority, done: boolean }} Item
   * @typedef {{ key: string, title: string, items: Item[] }} Section
   */

  /** @type {Section[]} */
  const DEFAULT_SECTIONS = [
    {
      key: 'images_layers_repro',
      title: 'Images, Layers, and Reproducible Builds',
      items: [
        { id: 'pin-base', text: 'Pin minimal base image and version (e.g., alpine:3.20 or debian:bookworm-slim)', prio: 0, done: false },
        { id: 'lock-deps', text: 'Lock dependencies (composer.lock, package-lock) and use deterministic installs', prio: 0, done: false },
        { id: 'multi-stage', text: 'Use multi-stage builds; copy only runtime artifacts', prio: 1, done: false },
        { id: 'cache-order', text: 'Order Dockerfile for cache hits: deps before app code', prio: 1, done: false },
        { id: 'no-secrets', text: 'Never bake secrets into images; use build-time or runtime secrets', prio: 0, done: false },
        { id: 'nonroot', text: 'Run as non-root in final stage with USER and least privileges', prio: 0, done: false },
        { id: 'healthcheck', text: 'Define HEALTHCHECK with fast, reliable probe', prio: 2, done: false },
        { id: 'metadata', text: 'Add labels: org.opencontainers.image.* (source, version, description)', prio: 3, done: false }
      ]
    },
    {
      key: 'networking',
      title: 'Networking Deep Dive: Bridges, NAT, and DNS',
      items: [
        { id: 'bridge', text: 'Use project-scoped bridge networks for service-to-service isolation', prio: 1, done: false },
        { id: 'ingress', text: 'Publish only required ports; bind to 127.0.0.1 for local dev', prio: 0, done: false },
        { id: 'dns', text: 'Rely on Docker internal DNS; use service names not container IPs', prio: 2, done: false },
        { id: 'timeouts', text: 'Set server/client timeouts and keep-alive tuning appropriately', prio: 2, done: false },
        { id: 'egress', text: 'Restrict egress where needed (firewall or policies)', prio: 2, done: false }
      ]
    },
    {
      key: 'storage',
      title: 'Storage: Volumes, Bind Mounts, and Performance',
      items: [
        { id: 'volumes', text: 'Use named volumes for app data; avoid writing to container FS', prio: 0, done: false },
        { id: 'bind-mounts', text: 'Use bind mounts for dev-only code sync; avoid in production', prio: 1, done: false },
        { id: 'ro-mounts', text: 'Mount volumes as read-only where possible', prio: 1, done: false },
        { id: 'perf', text: 'Be aware of FS performance (WSL2/OSX bind mounts slower than volumes)', prio: 2, done: false },
        { id: 'backup', text: 'Plan backups and restore testing for volumes', prio: 2, done: false }
      ]
    },
    {
      key: 'resources',
      title: 'Resources, Health, and Observability',
      items: [
        { id: 'limits', text: 'Set CPU/memory limits and requests (Compose deploy or runtime flags)', prio: 1, done: false },
        { id: 'ulimits', text: 'Tune ulimits/file descriptors where needed', prio: 2, done: false },
        { id: 'health', text: 'Implement HEALTHCHECK endpoints and compose healthchecks', prio: 0, done: false },
        { id: 'logs', text: 'Choose logging driver/rotation; structure logs for scraping', prio: 2, done: false },
        { id: 'metrics', text: 'Expose metrics (Prometheus/OpenTelemetry) and traces where applicable', prio: 2, done: false }
      ]
    },
    {
      key: 'security',
      title: 'Security Fundamentals: Namespaces, Caps, Rootless',
      items: [
        { id: 'userns', text: 'Enable user namespaces/rootless where possible', prio: 0, done: false },
        { id: 'caps', text: 'Drop Linux capabilities by default (cap_drop: [ALL]); add back minimally', prio: 0, done: false },
        { id: 'no-new-priv', text: 'Set no-new-privileges, read-only rootfs, and tmpfs for writable dirs', prio: 0, done: false },
        { id: 'seccomp', text: 'Use seccomp/apparmor profiles; avoid privileged containers', prio: 1, done: false },
        { id: 'scan', text: 'Scan images regularly (Trivy/Grype) and patch promptly', prio: 1, done: false }
      ]
    }
  ];

  /** @type {Section[]} */
  let sections = [];

  const root = document.getElementById('sections');
  const resetBtn = document.getElementById('reset-all');

  function deepClone(obj) {
    if (typeof structuredClone === 'function') return structuredClone(obj);
    return JSON.parse(JSON.stringify(obj));
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      sections = raw ? JSON.parse(raw) : DEFAULT_SECTIONS;
      if (!Array.isArray(sections) || !sections.length) sections = DEFAULT_SECTIONS;
    } catch {
      sections = DEFAULT_SECTIONS;
    }
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sections));
  }

  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }

  function render() {
    clear(root);
    for (const sec of sections) {
      const card = document.createElement('section');
      card.className = 'card';
      const h2 = document.createElement('h2');
      h2.textContent = sec.title;
      card.appendChild(h2);

      const list = document.createElement('ol');
      list.className = 'checklist';

      for (const item of sec.items) {
        const li = document.createElement('li');
        li.className = `check prio-${item.prio}`;

        const label = document.createElement('label');
        label.className = 'row';

        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = !!item.done;
        cb.addEventListener('change', () => {
          item.done = cb.checked;
          save();
          li.classList.toggle('done', item.done);
        });

        const text = document.createElement('span');
        text.className = 'txt';
        text.textContent = item.text;

        const pill = document.createElement('span');
        pill.className = `pill p${item.prio}`;
        pill.title = ['Critical','High','Medium','Low'][item.prio];

        label.appendChild(cb);
        label.appendChild(text);
        label.appendChild(pill);
        li.appendChild(label);
        li.classList.toggle('done', item.done);
        list.appendChild(li);
      }

      card.appendChild(list);
      root.appendChild(card);
    }
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      // Clear persisted state to avoid shape drift between versions
      try { localStorage.removeItem(STORAGE_KEY); } catch {}
      sections = deepClone(DEFAULT_SECTIONS);
      save();
      render();
    });
  }

  // Init
  load();
  render();
})();

