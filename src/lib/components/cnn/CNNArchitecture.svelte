<script lang="ts">
  import { onMount } from 'svelte';
  import * as d3 from 'd3';
  
  let svgContainer: SVGSVGElement;
  let selectedLayer = $state<string | null>(null);
  
  const layers = [
    { id: 'input', name: 'Input', type: 'input', x: 50, dims: '224×224×3', color: '#10b981' },
    { id: 'conv1', name: 'Conv2D', type: 'conv', x: 150, dims: '224×224×32', color: '#8b5cf6' },
    { id: 'pool1', name: 'MaxPool', type: 'pool', x: 250, dims: '112×112×32', color: '#06b6d4' },
    { id: 'conv2', name: 'Conv2D', type: 'conv', x: 350, dims: '112×112×64', color: '#8b5cf6' },
    { id: 'pool2', name: 'MaxPool', type: 'pool', x: 450, dims: '56×56×64', color: '#06b6d4' },
    { id: 'conv3', name: 'Conv2D', type: 'conv', x: 550, dims: '56×56×128', color: '#8b5cf6' },
    { id: 'flatten', name: 'Flatten', type: 'flatten', x: 650, dims: '401408', color: '#f59e0b' },
    { id: 'fc1', name: 'Dense', type: 'fc', x: 750, dims: '256', color: '#ec4899' },
    { id: 'output', name: 'Output', type: 'output', x: 850, dims: '10', color: '#10b981' },
  ];
  
  const descriptions: Record<string, string> = {
    'input': 'RGB image input (e.g., 224×224 pixels with 3 color channels)',
    'conv1': 'First convolution: 32 filters of 3×3, learns low-level features like edges',
    'pool1': 'Max pooling 2×2: reduces spatial dimensions by half',
    'conv2': 'Second convolution: 64 filters, learns mid-level patterns',
    'pool2': 'Max pooling 2×2: further spatial reduction',
    'conv3': 'Third convolution: 128 filters, learns high-level features',
    'flatten': 'Reshape 3D feature maps to 1D vector for dense layers',
    'fc1': 'Fully connected layer with 256 neurons + ReLU activation',
    'output': 'Output layer with softmax for 10-class classification',
  };
  
  onMount(() => { drawArchitecture(); });
  
  function drawArchitecture() {
    if (!svgContainer) return;
    const svg = d3.select(svgContainer);
    svg.selectAll('*').remove();
    
    const width = 950;
    const height = 350;
    svg.attr('viewBox', `0 0 ${width} ${height}`);
    
    const centerY = 150;
    
    // Draw connections
    for (let i = 0; i < layers.length - 1; i++) {
      svg.append('line')
        .attr('x1', layers[i].x + 40).attr('y1', centerY)
        .attr('x2', layers[i+1].x - 40).attr('y2', centerY)
        .attr('stroke', 'var(--glass-border)').attr('stroke-width', 2)
        .attr('marker-end', 'url(#arrow)');
    }
    
    // Arrow marker
    svg.append('defs').append('marker').attr('id', 'arrow').attr('viewBox', '0 0 10 10')
      .attr('refX', 9).attr('refY', 5).attr('markerWidth', 6).attr('markerHeight', 6)
      .attr('orient', 'auto').append('path').attr('d', 'M 0 0 L 10 5 L 0 10 z')
      .attr('fill', 'var(--glass-border)');
    
    // Draw layers
    layers.forEach(layer => {
      const isSelected = selectedLayer === layer.id;
      const g = svg.append('g').attr('cursor', 'pointer')
        .on('mouseenter', () => { selectedLayer = layer.id; drawArchitecture(); })
        .on('mouseleave', () => { selectedLayer = null; drawArchitecture(); });
      
      // Different shapes based on layer type
      if (layer.type === 'conv' || layer.type === 'input') {
        // 3D-ish cube for conv layers
        const w = 60, h = 80, d = 20;
        g.append('polygon')
          .attr('points', `${layer.x},${centerY-h/2} ${layer.x+w},${centerY-h/2} ${layer.x+w+d},${centerY-h/2+d} ${layer.x+d},${centerY-h/2+d}`)
          .attr('fill', isSelected ? layer.color : 'var(--color-bg-tertiary)')
          .attr('stroke', layer.color).attr('stroke-width', 2);
        g.append('rect').attr('x', layer.x).attr('y', centerY-h/2).attr('width', w).attr('height', h)
          .attr('fill', isSelected ? layer.color : 'var(--color-bg-tertiary)')
          .attr('stroke', layer.color).attr('stroke-width', 2);
        g.append('polygon')
          .attr('points', `${layer.x+w},${centerY-h/2} ${layer.x+w+d},${centerY-h/2+d} ${layer.x+w+d},${centerY+h/2+d} ${layer.x+w},${centerY+h/2}`)
          .attr('fill', isSelected ? layer.color : 'var(--color-bg-tertiary)')
          .attr('stroke', layer.color).attr('stroke-width', 2).attr('opacity', 0.8);
      } else if (layer.type === 'pool') {
        g.append('rect').attr('x', layer.x).attr('y', centerY-30).attr('width', 50).attr('height', 60).attr('rx', 8)
          .attr('fill', isSelected ? layer.color : 'var(--color-bg-tertiary)')
          .attr('stroke', layer.color).attr('stroke-width', 2);
      } else if (layer.type === 'flatten') {
        g.append('rect').attr('x', layer.x).attr('y', centerY-50).attr('width', 30).attr('height', 100).attr('rx', 4)
          .attr('fill', isSelected ? layer.color : 'var(--color-bg-tertiary)')
          .attr('stroke', layer.color).attr('stroke-width', 2);
      } else {
        g.append('circle').attr('cx', layer.x + 25).attr('cy', centerY).attr('r', 30)
          .attr('fill', isSelected ? layer.color : 'var(--color-bg-tertiary)')
          .attr('stroke', layer.color).attr('stroke-width', 2);
      }
      
      // Layer name
      g.append('text').attr('x', layer.x + 30).attr('y', centerY + 70).attr('text-anchor', 'middle')
        .attr('fill', isSelected ? layer.color : 'var(--color-text-secondary)')
        .attr('font-size', '11px').attr('font-weight', '500').text(layer.name);
      
      // Dimensions
      g.append('text').attr('x', layer.x + 30).attr('y', centerY + 85).attr('text-anchor', 'middle')
        .attr('fill', 'var(--color-text-muted)').attr('font-size', '9px').attr('font-family', 'var(--font-mono)')
        .text(layer.dims);
    });
  }
</script>

<div class="cnn-arch-viz">
  <div class="viz-container"><svg bind:this={svgContainer}></svg></div>
  
  <div class="info-panel glass-card">
    {#if selectedLayer}
      <h4>{layers.find(l => l.id === selectedLayer)?.name}</h4>
      <p>{descriptions[selectedLayer]}</p>
      <span class="dims">Output: {layers.find(l => l.id === selectedLayer)?.dims}</span>
    {:else}
      <h4>CNN Architecture</h4>
      <p>Hover over layers to learn more. A typical CNN stacks Conv → Pool → Conv → Pool → FC layers to progressively extract hierarchical features.</p>
    {/if}
  </div>
  
  <div class="legend glass-card">
    <div class="legend-item"><span class="dot" style="background: #8b5cf6"></span><span>Convolution</span></div>
    <div class="legend-item"><span class="dot" style="background: #06b6d4"></span><span>Pooling</span></div>
    <div class="legend-item"><span class="dot" style="background: #f59e0b"></span><span>Flatten</span></div>
    <div class="legend-item"><span class="dot" style="background: #ec4899"></span><span>Dense</span></div>
    <div class="legend-item"><span class="dot" style="background: #10b981"></span><span>Input/Output</span></div>
  </div>
</div>

<style>
  .cnn-arch-viz { display: flex; flex-direction: column; gap: var(--space-lg); }
  .viz-container { background: var(--glass-bg); border-radius: var(--radius-lg); border: 1px solid var(--glass-border); padding: var(--space-xl); overflow-x: auto; }
  .viz-container svg { width: 100%; height: auto; min-width: 900px; }
  .info-panel { padding: var(--space-lg); min-height: 80px; }
  .info-panel h4 { color: var(--color-accent-cnn); margin-bottom: var(--space-sm); }
  .info-panel p { color: var(--color-text-secondary); margin-bottom: var(--space-sm); }
  .dims { font-family: var(--font-mono); font-size: 0.85rem; color: var(--color-accent-primary); }
  .legend { display: flex; flex-wrap: wrap; gap: var(--space-lg); padding: var(--space-md) var(--space-lg); }
  .legend-item { display: flex; align-items: center; gap: var(--space-sm); font-size: 0.85rem; color: var(--color-text-secondary); }
  .dot { width: 12px; height: 12px; border-radius: 3px; }
</style>
