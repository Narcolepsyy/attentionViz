<script lang="ts">
  import { Target, GitBranch, MapPin, Building2 } from 'lucide-svelte';
  import SelfAttention from '$lib/components/transformer/SelfAttention.svelte';
  import MultiHeadAttention from '$lib/components/transformer/MultiHeadAttention.svelte';
  import PositionalEncoding from '$lib/components/transformer/PositionalEncoding.svelte';
  import TransformerArchitecture from '$lib/components/transformer/TransformerArchitecture.svelte';
  
  let activeTab = $state<'self' | 'multi' | 'pos' | 'arch'>('self');
  
  const tabs = [
    { id: 'self', label: 'Self-Attention', icon: Target },
    { id: 'multi', label: 'Multi-Head', icon: GitBranch },
    { id: 'pos', label: 'Positional', icon: MapPin },
    { id: 'arch', label: 'Architecture', icon: Building2 },
  ] as const;
</script>

<svelte:head>
  <title>Transformer Visualization - NeuralViz</title>
</svelte:head>

<div class="transformer-page container">
  <header class="page-header">
    <h1><span class="text-gradient-attention">Transformer</span> Visualization</h1>
    <p>Explore the key components of the Transformer architecture from "Attention Is All You Need" (Vaswani et al., 2017)</p>
  </header>
  
  <nav class="tab-nav">
    {#each tabs as tab}
      <button 
        class="tab-btn" 
        class:active={activeTab === tab.id}
        onclick={() => activeTab = tab.id}
      >
        <tab.icon size={18} />
        <span class="tab-label">{tab.label}</span>
      </button>
    {/each}
  </nav>
  
  <div class="tab-content">
    {#if activeTab === 'self'}
      <SelfAttention />
    {:else if activeTab === 'multi'}
      <MultiHeadAttention />
    {:else if activeTab === 'pos'}
      <PositionalEncoding />
    {:else}
      <TransformerArchitecture />
    {/if}
  </div>
</div>

<style>
  .transformer-page { padding: var(--space-xl) var(--space-lg); }
  
  .page-header { text-align: center; margin-bottom: var(--space-xl); }
  
  .page-header h1 { font-size: 2.5rem; margin-bottom: var(--space-sm); }
  
  .page-header p { color: var(--color-text-secondary); font-size: 1.1rem; max-width: 600px; margin: 0 auto; }
  
  .tab-nav {
    display: flex;
    justify-content: center;
    gap: var(--space-xs);
    margin-bottom: var(--space-xl);
    padding: var(--space-xs);
    background: var(--glass-bg);
    border-radius: var(--radius-lg);
    border: 1px solid var(--glass-border);
    width: fit-content;
    margin-left: auto;
    margin-right: auto;
  }
  
  .tab-btn {
    display: flex;
    align-items: center;
    gap: var(--space-sm);
    padding: var(--space-sm) var(--space-lg);
    background: transparent;
    border: none;
    border-radius: var(--radius-md);
    color: var(--color-text-secondary);
    font-size: 0.9rem;
    font-weight: 500;
    cursor: pointer;
    transition: all var(--transition-normal);
  }
  
  .tab-btn:hover { color: var(--color-text-primary); background: rgba(255,255,255,0.05); }
  
  .tab-btn.active {
    color: var(--color-text-primary);
    background: var(--color-bg-tertiary);
    box-shadow: 0 2px 10px rgba(0,0,0,0.2);
  }
  
  @media (max-width: 768px) {
    .tab-label { display: none; }
    .tab-btn { padding: var(--space-sm) var(--space-md); }
  }
</style>
