<script lang="ts">
  import { Grid3x3, Minimize2, Building2 } from 'lucide-svelte';
  import ConvolutionViz from '$lib/components/cnn/ConvolutionViz.svelte';
  import PoolingViz from '$lib/components/cnn/PoolingViz.svelte';
  import CNNArchitecture from '$lib/components/cnn/CNNArchitecture.svelte';
  
  let activeTab = $state<'conv' | 'pool' | 'arch'>('conv');
  
  const tabs = [
    { id: 'conv', label: 'Convolution', icon: Grid3x3 },
    { id: 'pool', label: 'Pooling', icon: Minimize2 },
    { id: 'arch', label: 'Architecture', icon: Building2 },
  ] as const;
</script>

<svelte:head>
  <title>CNN Visualization - NeuralViz</title>
</svelte:head>

<div class="cnn-page container">
  <header class="page-header">
    <h1><span class="text-gradient-cnn">CNN</span> Visualization</h1>
    <p>Explore Convolutional Neural Networks - how they extract features through convolution and pooling operations</p>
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
    {#if activeTab === 'conv'}
      <ConvolutionViz />
    {:else if activeTab === 'pool'}
      <PoolingViz />
    {:else}
      <CNNArchitecture />
    {/if}
  </div>
</div>

<style>
  .cnn-page { padding: var(--space-xl) var(--space-lg); }
  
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
