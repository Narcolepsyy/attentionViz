<script lang="ts">
  import { onMount } from 'svelte';
  import { Sparkles, Image, ArrowRight, Check } from 'lucide-svelte';
  
  let particlesCanvas: HTMLCanvasElement;
  
  onMount(() => {
    if (!particlesCanvas) return;
    const ctx = particlesCanvas.getContext('2d');
    if (!ctx) return;
    
    const particles: { x: number; y: number; vx: number; vy: number; r: number }[] = [];
    const numParticles = 50;
    
    for (let i = 0; i < numParticles; i++) {
      particles.push({
        x: Math.random() * particlesCanvas.width,
        y: Math.random() * particlesCanvas.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        r: Math.random() * 2 + 1
      });
    }
    
    function animate() {
      if (!ctx || !particlesCanvas) return;
      ctx.clearRect(0, 0, particlesCanvas.width, particlesCanvas.height);
      
      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > particlesCanvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > particlesCanvas.height) p.vy *= -1;
        
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(139, 92, 246, 0.4)';
        ctx.fill();
      });
      
      // Draw connections
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 100) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(139, 92, 246, ${0.2 * (1 - dist / 100)})`;
            ctx.stroke();
          }
        }
      }
      
      requestAnimationFrame(animate);
    }
    
    animate();
  });
</script>

<svelte:head>
  <title>NeuralViz - Interactive Neural Network Visualization</title>
  <meta name="description" content="Interactive visualizations of Transformer and CNN architectures using Svelte and D3" />
</svelte:head>

<div class="home">
  <canvas bind:this={particlesCanvas} class="particles" width="1200" height="600"></canvas>
  
  <section class="hero">
    <div class="hero-content">
      <h1 class="hero-title">
        <span class="text-gradient">Attention</span> Is All You Need
        <br />
        <span class="subtitle">&amp; CNN Visualization</span>
      </h1>
      <p class="hero-description">
        Explore the inner workings of modern neural network architectures through 
        interactive visualizations. Understand how <strong>Transformers</strong> and 
        <strong>CNNs</strong> process information.
      </p>
      <div class="hero-actions">
        <a href="/transformer" class="btn btn-primary btn-lg">
          <Sparkles size={20} />
          Explore Transformer
          <ArrowRight size={18} />
        </a>
        <a href="/cnn" class="btn btn-secondary btn-lg">
          <Image size={20} />
          Explore CNN
          <ArrowRight size={18} />
        </a>
      </div>
    </div>
  </section>
  
  <section class="features container">
    <div class="grid grid-2">
      <a href="/transformer" class="feature-card glass-card">
        <div class="feature-icon">
          <Sparkles size={48} />
        </div>
        <h3>Transformer Architecture</h3>
        <p>Visualize self-attention, multi-head attention, and positional encoding from "Attention Is All You Need"</p>
        <ul class="feature-list">
          <li><Check size={14} /> Interactive attention heatmaps</li>
          <li><Check size={14} /> Multi-head visualization</li>
          <li><Check size={14} /> Positional encoding waves</li>
          <li><Check size={14} /> Full architecture diagram</li>
        </ul>
      </a>
      
      <a href="/cnn" class="feature-card glass-card">
        <div class="feature-icon">
          <Image size={48} />
        </div>
        <h3>CNN Architecture</h3>
        <p>Watch convolution and pooling operations in action with step-by-step animations</p>
        <ul class="feature-list">
          <li><Check size={14} /> Animated convolution</li>
          <li><Check size={14} /> Max/Avg pooling</li>
          <li><Check size={14} /> Kernel visualization</li>
          <li><Check size={14} /> Layer-by-layer diagram</li>
        </ul>
      </a>
    </div>
  </section>
</div>

<style>
  .home { position: relative; }
  
  .particles {
    position: absolute;
    top: 0;
    left: 50%;
    transform: translateX(-50%);
    pointer-events: none;
    opacity: 0.6;
  }
  
  .hero {
    min-height: 70vh;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: var(--space-3xl) var(--space-lg);
  }
  
  .hero-content { max-width: 800px; position: relative; z-index: 1; }
  
  .hero-title {
    font-size: 3.5rem;
    font-weight: 700;
    margin-bottom: var(--space-lg);
    line-height: 1.1;
  }
  
  .subtitle {
    font-size: 2rem;
    color: var(--color-text-secondary);
    font-weight: 400;
  }
  
  .hero-description {
    font-size: 1.2rem;
    color: var(--color-text-secondary);
    margin-bottom: var(--space-xl);
    line-height: 1.7;
  }
  
  .hero-actions { display: flex; gap: var(--space-md); justify-content: center; flex-wrap: wrap; }
  
  .btn-lg { padding: var(--space-md) var(--space-xl); font-size: 1rem; }
  
  .features { padding: var(--space-2xl) var(--space-lg); }
  
  .feature-card {
    padding: var(--space-xl);
    text-decoration: none;
    color: inherit;
    transition: all var(--transition-normal);
  }
  
  .feature-card:hover {
    transform: translateY(-5px);
    box-shadow: 0 12px 40px rgba(139, 92, 246, 0.2);
    border-color: var(--color-accent-primary);
  }
  
  .feature-icon { 
    margin-bottom: var(--space-md); 
    color: var(--color-accent-primary);
  }
  
  .feature-card h3 {
    font-size: 1.5rem;
    margin-bottom: var(--space-sm);
    color: var(--color-text-primary);
  }
  
  .feature-card p {
    color: var(--color-text-secondary);
    margin-bottom: var(--space-md);
  }
  
  .feature-list {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: var(--space-xs);
  }
  
  .feature-list li {
    color: var(--color-text-muted);
    font-size: 0.9rem;
    display: flex;
    align-items: center;
    gap: var(--space-sm);
  }
  
  .feature-list li :global(svg) {
    color: var(--color-accent-tertiary);
  }
  
  @media (max-width: 768px) {
    .hero-title { font-size: 2.5rem; }
    .subtitle { font-size: 1.5rem; }
  }
</style>
