<script lang="ts">
  import { page } from '$app/state';
  import PageHeader from '#lib/components/shared/PageHeader.svelte';
  import { Button } from '#lib/components/ui/button/index.js';
</script>

<PageHeader
  title={page.status === 404 ? 'Halaman tidak ditemukan' : 'Halaman belum dapat dibuka'}
  description="Periksa alamat atau kembali ke workspace AutoValue."
/><Button href="/" class="av-btn">Kembali ke Dashboard</Button>
