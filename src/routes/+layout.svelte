<script lang="ts">
  import Navigation from '$lib/components/Navigation.svelte';
  import '$lib/styles/global.css';
  
  let { children } = $props();
</script>

<div class="app">
  <Navigation currentPath={typeof window !== 'undefined' ? window.location.pathname : '/'} />
  <main class="main-content">
    {@render children()}
  </main>
</div>

<style>
  .app {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
  }
  
  .main-content {
    flex: 1;
    padding-top: 80px;
    padding-bottom: var(--space-3xl);
  }
</style>
