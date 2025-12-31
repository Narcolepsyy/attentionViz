<script lang="ts">
  import { Home, Sparkles, Image, FileText, Zap } from 'lucide-svelte';
  
  let { currentPath = '/' }: { currentPath?: string } = $props();
  
  const navItems = [
    { path: '/', label: 'Home', icon: Home },
    { path: '/transformer', label: 'Transformer', icon: Sparkles },
    { path: '/cnn', label: 'CNN', icon: Image }
  ];
</script>

<nav class="navigation">
  <div class="nav-container">
    <a href="/" class="logo">
      <Zap size={24} class="logo-icon" />
      <span class="logo-text">Neural<span class="text-gradient">Viz</span></span>
    </a>
    
    <div class="nav-links">
      {#each navItems as item}
        <a 
          href={item.path} 
          class="nav-link" 
          class:active={currentPath === item.path}
        >
          <item.icon size={18} />
          <span class="nav-label">{item.label}</span>
          {#if currentPath === item.path}
            <span class="active-indicator"></span>
          {/if}
        </a>
      {/each}
    </div>
    
    <div class="nav-actions">
      <a href="https://arxiv.org/abs/1706.03762" target="_blank" class="btn btn-secondary">
        <FileText size={16} />
        Paper
      </a>
    </div>
  </div>
</nav>

<style>
  .navigation {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    z-index: 100;
    padding: var(--space-md) var(--space-lg);
    background: rgba(10, 10, 15, 0.8);
    backdrop-filter: blur(16px);
    border-bottom: 1px solid var(--glass-border);
  }
  
  .nav-container {
    max-width: 1400px;
    margin: 0 auto;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-xl);
  }
  
  .logo {
    display: flex;
    align-items: center;
    gap: var(--space-sm);
    text-decoration: none;
    font-size: 1.25rem;
    font-weight: 600;
    color: var(--color-text-primary);
  }
  
  .logo :global(.logo-icon) {
    color: var(--color-accent-primary);
  }
  
  .nav-links {
    display: flex;
    gap: var(--space-xs);
    background: var(--glass-bg);
    padding: var(--space-xs);
    border-radius: var(--radius-lg);
    border: 1px solid var(--glass-border);
  }
  
  .nav-link {
    position: relative;
    display: flex;
    align-items: center;
    gap: var(--space-sm);
    padding: var(--space-sm) var(--space-md);
    border-radius: var(--radius-md);
    text-decoration: none;
    color: var(--color-text-secondary);
    font-weight: 500;
    font-size: 0.9rem;
    transition: all var(--transition-normal);
  }
  
  .nav-link:hover {
    color: var(--color-text-primary);
    background: rgba(255, 255, 255, 0.05);
  }
  
  .nav-link.active {
    color: var(--color-text-primary);
    background: var(--color-bg-tertiary);
  }
  
  .active-indicator {
    position: absolute;
    bottom: -6px;
    left: 50%;
    transform: translateX(-50%);
    width: 20px;
    height: 3px;
    background: var(--gradient-primary);
    border-radius: 2px;
  }
  
  .nav-actions {
    display: flex;
    gap: var(--space-sm);
  }
  
  @media (max-width: 768px) {
    .nav-label {
      display: none;
    }
    
    .nav-actions {
      display: none;
    }
  }
</style>
