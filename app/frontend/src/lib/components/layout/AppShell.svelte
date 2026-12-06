<script lang="ts">
  import * as Tooltip from '#lib/components/ui/tooltip/index.js';
  import { onMount, type Snippet } from 'svelte';
  import { page } from '$app/state';
  import {
    LayoutDashboard,
    Calculator,
    Columns3,
    SlidersHorizontal,
    CarFront,
    History,
    Database,
    PanelLeftClose,
    PanelLeftOpen,
    Sun,
    Moon,
    Menu,
    Activity,
    ChevronRight,
    RefreshCw,
  } from '@lucide/svelte';
  import * as Dialog from '#lib/components/ui/dialog/index.js';
  import { Button } from '#lib/components/ui/button/index.js';
  import { appState, loadMetadata, loadHealth } from '#lib/state/app.svelte.js';
  import { API_BASE } from '#lib/api/client.js';
  let { children }: { children: Snippet } = $props();
  let mobile = $state(false);
  let statusOpen = $state(false);
  const nav = [
    { href: '/', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/prediction', label: 'Prediksi Harga', icon: Calculator },
    { href: '/comparison', label: 'Perbandingan Mobil', icon: Columns3 },
    { href: '/simulation', label: 'Simulasi Harga', icon: SlidersHorizontal },
    { href: '/cars', label: 'Eksplorasi Mobil', icon: CarFront },
    { href: '/history', label: 'Riwayat Prediksi', icon: History },
    { href: '/model', label: 'Dataset & Model', icon: Database },
  ];
  let current = $derived(
    nav.find((n) =>
      n.href === '/' ? page.url.pathname === '/' : page.url.pathname.startsWith(n.href),
    )?.label ?? 'Halaman',
  );
  let status = $derived(
    appState.health
      ? 'Terhubung'
      : appState.checks
        ? 'Sebagian layanan bermasalah'
        : appState.healthLoading
          ? 'Memeriksa layanan…'
          : 'Tidak terhubung',
  );
  function theme() {
    appState.theme = appState.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.classList.toggle('dark', appState.theme === 'dark');
    try {
      localStorage.setItem('autovalue-theme', appState.theme);
    } catch {}
  }
  function collapse() {
    appState.collapsed = !appState.collapsed;
    try {
      localStorage.setItem('autovalue-sidebar', String(appState.collapsed));
    } catch {}
  }
  onMount(() => {
    try {
      appState.theme = localStorage.getItem('autovalue-theme') ?? 'light';
      appState.collapsed = localStorage.getItem('autovalue-sidebar') === 'true';
    } catch {}
    document.documentElement.classList.toggle('dark', appState.theme === 'dark');
    loadMetadata();
    loadHealth();
    const timer = setInterval(loadHealth, 60000);
    return () => clearInterval(timer);
  });
</script>

<svelte:head>
  <title>{current} · AutoValue</title><meta
    name="description"
    content="Estimasi dan analisis harga kendaraan berdasarkan data historis."
  />
</svelte:head>
<a href="#main" class="sr-only focus:not-sr-only">Lewati navigasi</a>
<div class:collapsed={appState.collapsed} class="shell">
  <aside class="sidebar" aria-label="Navigasi utama">
    <a class="brand" href="/" aria-label="AutoValue Dashboard">
      <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <path
          d="M8 32 20 8l12 24M14 23h12"
          stroke="currentColor"
          stroke-width="2.6"
          stroke-linejoin="round"
        />
      </svg><span class="wordmark">AutoValue<span style="color:var(--primary)">.</span></span>
    </a>
    <div class="nav-label">Workspace</div>
    <nav class="nav">
      {#each nav.slice(0, 6) as item}<a
          href={item.href}
          class:active={item.label === current}
          aria-current={item.label === current ? 'page' : undefined}
          title={item.label}
        >
          <item.icon /><span class="nav-text">{item.label}</span>
        </a>{/each}
    </nav>
    <div class="nav-info">
      <div class="nav-label">Informasi</div>
      <nav class="nav">
        {#each nav.slice(6) as item}<a
            href={item.href}
            class:active={item.label === current}
            aria-current={item.label === current ? 'page' : undefined}
            title={item.label}
          >
            <item.icon /><span class="nav-text">{item.label}</span>
          </a>{/each}
      </nav>
    </div>
    <div class="sidebar-bottom">
      <button
        class="status-button"
        onclick={() => (statusOpen = true)}
        aria-label={`Status sistem: ${status}`}
      >
        <span
          class="status-dot"
          class:good={!!appState.health}
          class:partial={!appState.health && !!appState.checks}
        ></span><span class="status-text">{status}</span>
      </button>
      <div class="sidebar-footer">
        <button
          class="icon-button collapse-control"
          onclick={collapse}
          aria-label={appState.collapsed ? 'Perluas navigasi' : 'Ringkas navigasi'}
        >
          {#if appState.collapsed}<PanelLeftOpen />{:else}<PanelLeftClose />{/if}
        </button><Tooltip.Provider>
          <Tooltip.Root>
            <Tooltip.Trigger
              class="icon-button"
              onclick={theme}
              aria-label={appState.theme === 'dark' ? 'Gunakan tema terang' : 'Gunakan tema gelap'}
            >
              {#if appState.theme === 'dark'}<Sun />{:else}<Moon />{/if}
            </Tooltip.Trigger><Tooltip.Content>Ganti tema tampilan</Tooltip.Content>
          </Tooltip.Root>
        </Tooltip.Provider>
      </div>
    </div>
  </aside>
  <div class="workspace">
    <header class="topbar">
      <div class="breadcrumb">
        <span>Workspace</span><ChevronRight size={13} /><span class="current">
          {current}
        </span>{#if /\/(cars|history)\//.test(page.url.pathname)}<ChevronRight size={13} /><span>
            Detail
          </span>{/if}
      </div>
      <a class="mobile-brand" href="/">AutoValue.</a><span class="topbar-context">
        Analisis kendaraan · Data historis
      </span><button
        class="icon-button mobile-menu"
        onclick={() => (mobile = true)}
        aria-label="Buka navigasi"
      >
        <Menu />
      </button>
    </header>
    <main class="main" id="main" tabindex="-1">
      {@render children()}
      <footer class="footer-note">
        <span>AutoValue · Estimasi berdasarkan data historis</span><span>
          Multiple Linear Regression / CRISP-DM
        </span>
      </footer>
    </main>
  </div>
</div>
<Dialog.Root bind:open={mobile}>
  <Dialog.Content class="max-w-sm">
    <Dialog.Header>
      <Dialog.Title>AutoValue</Dialog.Title><Dialog.Description>
        Navigasi workspace
      </Dialog.Description>
    </Dialog.Header>
    <nav class="nav">
      {#each nav as item}<a
          href={item.href}
          onclick={() => (mobile = false)}
          class:active={item.label === current}
        >
          <item.icon />{item.label}
        </a>{/each}
    </nav>
    <div class="inline-actions">
      <Button class="av-btn" variant="outline" onclick={theme}>Ganti tema</Button><Button
        class="av-btn"
        variant="outline"
        onclick={() => {
          mobile = false;
          statusOpen = true;
        }}
      >
        Status sistem
      </Button>
    </div>
  </Dialog.Content>
</Dialog.Root>
<Dialog.Root bind:open={statusOpen}>
  <Dialog.Content>
    <Dialog.Header>
      <Dialog.Title>Status sistem</Dialog.Title><Dialog.Description>
        Kesiapan layanan berdasarkan pemeriksaan koneksi aktual.
      </Dialog.Description>
    </Dialog.Header>
    <div class="status-rows">
      {#each [['api', 'FastAPI'], ['model', 'Model PKL'], ['database', 'MySQL']] as [key, label]}<div
          class="status-row"
        >
          <span>{label}</span><span
            class:good={appState.checks?.[key as keyof typeof appState.checks]}
          >
            {appState.checks?.[key as 'api' | 'model' | 'database']
              ? 'Siap'
              : appState.checks
                ? 'Belum siap'
                : 'Belum terhubung'}
          </span>
        </div>{/each}
    </div>
    {#if appState.healthError}<p class="small muted">{appState.healthError}</p>{/if}<Dialog.Footer>
      <a class="text-link small" href={`${API_BASE}/docs`} target="_blank" rel="noreferrer">
        Dokumentasi API
      </a><Button class="av-btn" onclick={loadHealth} disabled={appState.healthLoading}>
        <RefreshCw size={14} />Periksa lagi
      </Button>
    </Dialog.Footer>
  </Dialog.Content>
</Dialog.Root>
