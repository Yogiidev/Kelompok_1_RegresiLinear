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
    Sun,
    Moon,
    Menu,
    Activity,
    Plus,
    RefreshCw,
    ChevronRight,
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

  let currentItem = $derived(
    nav.find((n) =>
      n.href === '/' ? page.url.pathname === '/' : page.url.pathname.startsWith(n.href),
    ),
  );
  let current = $derived(currentItem?.label ?? 'Halaman');
  let isDetail = $derived(/\/(cars|history)\//.test(page.url.pathname));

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
    document.documentElement.dataset.mode = appState.theme;
    try {
      localStorage.setItem('autovalue-theme', appState.theme);
    } catch {}
  }

  onMount(() => {
    try {
      appState.theme = localStorage.getItem('autovalue-theme') ?? 'light';
    } catch {}
    document.documentElement.classList.toggle('dark', appState.theme === 'dark');
    document.documentElement.dataset.mode = appState.theme;
    loadMetadata();
    loadHealth();
    const timer = setInterval(loadHealth, 60000);
    return () => clearInterval(timer);
  });
</script>

<svelte:head>
  <title>{current} | AutoValue</title>
  <meta
    name="description"
    content="Estimasi dan analisis harga kendaraan berdasarkan data historis."
  />
</svelte:head>

<a href="#main" class="skip-link">Lewati navigasi</a>

<div class="shell">
  <header class="masthead">
    <div class="masthead-inner">
      <div class="masthead-bar">
        <div class="masthead-brand-group">
          <a class="brand" href="/" aria-label="AutoValue Dashboard">
            <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
              <path
                d="M8 32 20 8l12 24M14 23h12"
                stroke="currentColor"
                stroke-width="2.6"
                stroke-linejoin="round"
              />
            </svg>
            <span class="wordmark">AutoValue<span class="wordmark-dot">.</span></span>
          </a>
          {#if isDetail && currentItem}
            <nav class="crumb" aria-label="Lokasi halaman">
              <ChevronRight size={14} aria-hidden="true" />
              <a href={currentItem.href}>{current}</a>
              <ChevronRight size={14} aria-hidden="true" />
              <span class="crumb-current">Detail</span>
            </nav>
          {/if}
        </div>

        <div class="masthead-actions">
          <button
            type="button"
            class="status-button"
            class:good={!!appState.health}
            class:partial={!appState.health && !!appState.checks}
            onclick={() => (statusOpen = true)}
            aria-label={`Status sistem: ${status}`}
          >
            <Activity size={15} aria-hidden="true" />
            <span class="status-text">{status}</span>
          </button>

          {#if page.url.pathname !== '/prediction'}
            <Button href="/prediction" class="av-btn masthead-cta">
              <Plus size={15} aria-hidden="true" />Prediksi Harga
            </Button>
          {/if}

          <Tooltip.Provider delayDuration={800}>
            <Tooltip.Root>
              <Tooltip.Trigger
                class="icon-button theme-toggle"
                onclick={theme}
                aria-label={appState.theme === 'dark' ? 'Gunakan tema terang' : 'Gunakan tema gelap'}
              >
                {#if appState.theme === 'dark'}
                  <Sun size={17} aria-hidden="true" />
                {:else}
                  <Moon size={17} aria-hidden="true" />
                {/if}
              </Tooltip.Trigger>
              <Tooltip.Content>Ganti tema tampilan</Tooltip.Content>
            </Tooltip.Root>
          </Tooltip.Provider>

          <button
            type="button"
            class="icon-button mobile-menu"
            onclick={() => (mobile = true)}
            aria-label="Buka navigasi"
          >
            <Menu size={18} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div class="menu-dock-wrap">
        <nav class="menu-rail" aria-label="Navigasi utama">
          {#each nav as item}
            <a
              href={item.href}
              class="menu-cell"
              class:active={item.label === current}
              aria-current={item.label === current ? 'page' : undefined}
            >
              <item.icon size={15} aria-hidden="true" />
              <span>{item.label}</span>
            </a>
          {/each}
        </nav>
      </div>
    </div>
  </header>

  <main class="main" id="main" tabindex="-1">
    {#key page.url.pathname}
      <div class="page-stage">
        {@render children()}
      </div>
    {/key}
    <footer class="footer-note">
      <span>AutoValue, estimasi berdasarkan data historis</span>
      <span>Multiple Linear Regression (CRISP-DM)</span>
    </footer>
  </main>
</div>

<Dialog.Root bind:open={mobile}>
  <Dialog.Content class="max-w-sm">
    <Dialog.Header>
      <Dialog.Title>AutoValue</Dialog.Title>
      <Dialog.Description>Navigasi menu workspace</Dialog.Description>
    </Dialog.Header>
    <nav class="mobile-nav" aria-label="Navigasi mobile">
      {#each nav as item}
        <a
          href={item.href}
          onclick={() => (mobile = false)}
          class="mobile-nav-link"
          class:active={item.label === current}
          aria-current={item.label === current ? 'page' : undefined}
        >
          <item.icon size={16} aria-hidden="true" />
          <span>{item.label}</span>
        </a>
      {/each}
    </nav>
    <div class="inline-actions">
      <Button class="av-btn" variant="outline" onclick={theme}>Ganti tema</Button>
      <Button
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
      <Dialog.Title>Status sistem</Dialog.Title>
      <Dialog.Description>
        Kesiapan layanan berdasarkan pemeriksaan koneksi aktual.
      </Dialog.Description>
    </Dialog.Header>
    <div class="status-rows">
      {#each [['api', 'FastAPI'], ['model', 'Model PKL'], ['database', 'MySQL']] as [key, label]}
        <div class="status-row">
          <span>{label}</span>
          <span class="status-val" class:good={appState.checks?.[key as keyof typeof appState.checks]}>
            {appState.checks?.[key as 'api' | 'model' | 'database']
              ? 'Siap'
              : appState.checks
                ? 'Belum siap'
                : 'Belum terhubung'}
          </span>
        </div>
      {/each}
    </div>
    {#if appState.healthError}<p class="small muted">{appState.healthError}</p>{/if}
    <Dialog.Footer>
      <a class="text-link small" href={`${API_BASE}/docs`} target="_blank" rel="noreferrer">
        Dokumentasi API
      </a>
      <Button class="av-btn" onclick={loadHealth} disabled={appState.healthLoading}>
        <RefreshCw size={14} aria-hidden="true" />Periksa lagi
      </Button>
    </Dialog.Footer>
  </Dialog.Content>
</Dialog.Root>
