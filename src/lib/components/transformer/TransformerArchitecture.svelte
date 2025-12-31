<script lang="ts">
  import { onMount } from 'svelte';
  import * as d3 from 'd3';
  
  let svgContainer: SVGSVGElement;
  let containerElement: HTMLDivElement;
  let selectedBlock = $state<string | null>(null);
  let tooltipPosition = $state<{ x: number; y: number } | null>(null);
  
  const blocks = [
    { id: 'input', name: 'Input Embedding', x: 100, y: 450, w: 120, h: 40, color: '#10b981' },
    { id: 'pos', name: 'Positional Encoding', x: 100, y: 390, w: 120, h: 40, color: '#06b6d4' },
    
    // Encoder
    { id: 'enc-mha', name: 'Multi-Head Attention', x: 100, y: 280, w: 120, h: 50, color: '#8b5cf6' },
    { id: 'enc-add1', name: 'Add & Norm', x: 100, y: 220, w: 120, h: 30, color: '#64748b' },
    { id: 'enc-ffn', name: 'Feed Forward', x: 100, y: 160, w: 120, h: 40, color: '#f59e0b' },
    { id: 'enc-add2', name: 'Add & Norm', x: 100, y: 110, w: 120, h: 30, color: '#64748b' },
    
    // Decoder
    { id: 'dec-input', name: 'Output Embedding', x: 380, y: 450, w: 120, h: 40, color: '#10b981' },
    { id: 'dec-pos', name: 'Positional Encoding', x: 380, y: 390, w: 120, h: 40, color: '#06b6d4' },
    { id: 'dec-mha1', name: 'Masked MHA', x: 380, y: 280, w: 120, h: 50, color: '#ec4899' },
    { id: 'dec-add1', name: 'Add & Norm', x: 380, y: 220, w: 120, h: 30, color: '#64748b' },
    { id: 'dec-mha2', name: 'Cross Attention', x: 380, y: 160, w: 120, h: 50, color: '#8b5cf6' },
    { id: 'dec-add2', name: 'Add & Norm', x: 380, y: 110, w: 120, h: 30, color: '#64748b' },
    { id: 'dec-ffn', name: 'Feed Forward', x: 380, y: 50, w: 120, h: 40, color: '#f59e0b' },
    { id: 'dec-add3', name: 'Add & Norm', x: 380, y: 10, w: 120, h: 30, color: '#64748b' },
    
    // Output
    { id: 'linear', name: 'Linear', x: 550, y: 10, w: 80, h: 30, color: '#06b6d4' },
    { id: 'softmax', name: 'Softmax', x: 550, y: 50, w: 80, h: 30, color: '#10b981' },
  ];
  
  const connections = [
    { from: 'input', to: 'pos' },
    { from: 'pos', to: 'enc-mha' },
    { from: 'enc-mha', to: 'enc-add1' },
    { from: 'enc-add1', to: 'enc-ffn' },
    { from: 'enc-ffn', to: 'enc-add2' },
    
    { from: 'dec-input', to: 'dec-pos' },
    { from: 'dec-pos', to: 'dec-mha1' },
    { from: 'dec-mha1', to: 'dec-add1' },
    { from: 'dec-add1', to: 'dec-mha2' },
    { from: 'dec-mha2', to: 'dec-add2' },
    { from: 'dec-add2', to: 'dec-ffn' },
    { from: 'dec-ffn', to: 'dec-add3' },
    { from: 'dec-add3', to: 'linear' },
    { from: 'linear', to: 'softmax' },
    
    // Cross attention connection
    { from: 'enc-add2', to: 'dec-mha2', type: 'cross' },
  ];
  
  const blockDescriptions: Record<string, string> = {
    'input': 'Converts input tokens to dense vector representations',
    'pos': 'Adds positional information using sinusoidal functions',
    'enc-mha': 'Self-attention: each position attends to all positions in input',
    'enc-add1': 'Residual connection + Layer Normalization',
    'enc-ffn': 'Two linear layers with ReLU activation in between',
    'enc-add2': 'Residual connection + Layer Normalization',
    'dec-input': 'Converts output tokens (shifted right) to embeddings',
    'dec-pos': 'Adds positional encoding to decoder input',
    'dec-mha1': 'Self-attention with masking to prevent attending to future tokens',
    'dec-add1': 'Residual connection + Layer Normalization',
    'dec-mha2': 'Attends to encoder output (keys & values from encoder)',
    'dec-add2': 'Residual connection + Layer Normalization',
    'dec-ffn': 'Position-wise Feed Forward Network',
    'dec-add3': 'Final layer normalization before output',
    'linear': 'Projects to vocabulary size',
    'softmax': 'Converts to probability distribution over tokens',
  };
  
  onMount(() => {
    drawArchitecture();
  });
  
  function drawArchitecture() {
    if (!svgContainer) return;
    
    const svg = d3.select(svgContainer);
    svg.selectAll('*').remove();
    
    const width = 700;
    const height = 550;
    
    svg.attr('viewBox', `0 0 ${width} ${height}`);
    
    // Add gradient definitions
    const defs = svg.append('defs');
    
    // Glow filter
    const filter = defs.append('filter').attr('id', 'glow');
    filter.append('feGaussianBlur').attr('stdDeviation', '3').attr('result', 'coloredBlur');
    const feMerge = filter.append('feMerge');
    feMerge.append('feMergeNode').attr('in', 'coloredBlur');
    feMerge.append('feMergeNode').attr('in', 'SourceGraphic');
    
    // Draw encoder/decoder boxes
    svg.append('rect')
      .attr('x', 80)
      .attr('y', 90)
      .attr('width', 160)
      .attr('height', 420)
      .attr('rx', 12)
      .attr('fill', 'none')
      .attr('stroke', 'var(--color-accent-primary)')
      .attr('stroke-width', 2)
      .attr('stroke-dasharray', '8,4')
      .attr('opacity', 0.5);
    
    svg.append('text')
      .attr('x', 160)
      .attr('y', 530)
      .attr('text-anchor', 'middle')
      .attr('fill', 'var(--color-accent-primary)')
      .attr('font-size', '14px')
      .attr('font-weight', '600')
      .text('ENCODER');
    
    svg.append('rect')
      .attr('x', 360)
      .attr('y', -10)
      .attr('width', 160)
      .attr('height', 520)
      .attr('rx', 12)
      .attr('fill', 'none')
      .attr('stroke', 'var(--color-accent-cnn)')
      .attr('stroke-width', 2)
      .attr('stroke-dasharray', '8,4')
      .attr('opacity', 0.5);
    
    svg.append('text')
      .attr('x', 440)
      .attr('y', 530)
      .attr('text-anchor', 'middle')
      .attr('fill', 'var(--color-accent-cnn)')
      .attr('font-size', '14px')
      .attr('font-weight', '600')
      .text('DECODER');
    
    // Draw connections first (behind blocks)
    connections.forEach(conn => {
      const fromBlock = blocks.find(b => b.id === conn.from);
      const toBlock = blocks.find(b => b.id === conn.to);
      
      if (fromBlock && toBlock) {
        const isCross = conn.type === 'cross';
        
        if (isCross) {
          const startX = fromBlock.x + fromBlock.w;
          const startY = fromBlock.y + fromBlock.h / 2;
          const endX = toBlock.x;
          const endY = toBlock.y + toBlock.h / 2;
          
          svg.append('path')
            .attr('d', `M${startX},${startY} C${startX + 50},${startY} ${endX - 50},${endY} ${endX},${endY}`)
            .attr('fill', 'none')
            .attr('stroke', 'var(--color-accent-secondary)')
            .attr('stroke-width', 2)
            .attr('stroke-dasharray', '5,3')
            .attr('marker-end', 'url(#arrow)');
        } else {
          const startX = fromBlock.x + fromBlock.w / 2;
          const startY = fromBlock.y;
          const endX = toBlock.x + toBlock.w / 2;
          const endY = toBlock.y + toBlock.h;
          
          svg.append('line')
            .attr('x1', startX)
            .attr('y1', startY)
            .attr('x2', endX)
            .attr('y2', endY)
            .attr('stroke', 'var(--glass-border)')
            .attr('stroke-width', 2);
        }
      }
    });
    
    // Arrow marker
    defs.append('marker')
      .attr('id', 'arrow')
      .attr('viewBox', '0 0 10 10')
      .attr('refX', 9)
      .attr('refY', 5)
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M 0 0 L 10 5 L 0 10 z')
      .attr('fill', 'var(--color-accent-secondary)');
    
    // Draw blocks
    blocks.forEach(block => {
      const isSelected = selectedBlock === block.id;
      
      const g = svg.append('g')
        .attr('cursor', 'pointer')
        .on('mouseenter', function(event) {
          selectedBlock = block.id;
          
          // Calculate tooltip position based on SVG coordinates
          const svgRect = svgContainer.getBoundingClientRect();
          const containerRect = containerElement.getBoundingClientRect();
          
          // Convert SVG coordinates to screen coordinates
          const svgWidth = svgRect.width;
          const svgHeight = svgRect.height;
          const viewBoxWidth = 700;
          const viewBoxHeight = 550;
          
          const scaleX = svgWidth / viewBoxWidth;
          const scaleY = svgHeight / viewBoxHeight;
          
          // Position tooltip to the right of the block
          const blockCenterX = block.x + block.w + 15;
          const blockCenterY = block.y + block.h / 2;
          
          tooltipPosition = {
            x: (blockCenterX * scaleX) + (svgRect.left - containerRect.left),
            y: (blockCenterY * scaleY) + (svgRect.top - containerRect.top)
          };
          
          drawArchitecture();
        })
        .on('mouseleave', () => {
          selectedBlock = null;
          tooltipPosition = null;
          drawArchitecture();
        });
      
      // Block background
      g.append('rect')
        .attr('x', block.x)
        .attr('y', block.y)
        .attr('width', block.w)
        .attr('height', block.h)
        .attr('rx', 8)
        .attr('fill', isSelected ? block.color : 'var(--color-bg-tertiary)')
        .attr('stroke', block.color)
        .attr('stroke-width', isSelected ? 3 : 2)
        .attr('filter', isSelected ? 'url(#glow)' : 'none')
        .attr('opacity', isSelected ? 1 : 0.9);
      
      // Block label
      g.append('text')
        .attr('x', block.x + block.w / 2)
        .attr('y', block.y + block.h / 2 + 4)
        .attr('text-anchor', 'middle')
        .attr('fill', isSelected ? 'white' : 'var(--color-text-primary)')
        .attr('font-size', '11px')
        .attr('font-weight', '500')
        .text(block.name);
    });
    
    // N× indicators
    svg.append('text')
      .attr('x', 250)
      .attr('y', 200)
      .attr('fill', 'var(--color-text-muted)')
      .attr('font-size', '12px')
      .attr('font-weight', '600')
      .text('×N');
    
    svg.append('text')
      .attr('x', 530)
      .attr('y', 200)
      .attr('fill', 'var(--color-text-muted)')
      .attr('font-size', '12px')
      .attr('font-weight', '600')
      .text('×N');
  }
</script>

<div class="architecture-viz" bind:this={containerElement}>
  <div class="viz-container">
    <svg bind:this={svgContainer}></svg>
    
    {#if selectedBlock && tooltipPosition}
      <div 
        class="floating-tooltip glass-card"
        style="left: {tooltipPosition.x}px; top: {tooltipPosition.y}px;"
      >
        <h4 style="color: {blocks.find(b => b.id === selectedBlock)?.color}">
          {blocks.find(b => b.id === selectedBlock)?.name}
        </h4>
        <p>{blockDescriptions[selectedBlock]}</p>
      </div>
    {/if}
  </div>
  
  <div class="legend glass-card">
    <div class="legend-item">
      <span class="dot" style="background: #8b5cf6"></span>
      <span>Attention</span>
    </div>
    <div class="legend-item">
      <span class="dot" style="background: #f59e0b"></span>
      <span>Feed Forward</span>
    </div>
    <div class="legend-item">
      <span class="dot" style="background: #10b981"></span>
      <span>Embedding</span>
    </div>
    <div class="legend-item">
      <span class="dot" style="background: #06b6d4"></span>
      <span>Positional/Linear</span>
    </div>
    <div class="legend-item">
      <span class="dot" style="background: #ec4899"></span>
      <span>Masked Attention</span>
    </div>
  </div>
</div>

<style>
  .architecture-viz {
    display: flex;
    flex-direction: column;
    gap: var(--space-lg);
  }
  
  .viz-container {
    position: relative;
    background: var(--glass-bg);
    border-radius: var(--radius-lg);
    border: 1px solid var(--glass-border);
    padding: var(--space-xl);
    min-height: 550px;
    display: flex;
    justify-content: center;
  }
  
  .viz-container svg {
    max-width: 100%;
    height: auto;
  }
  
  .floating-tooltip {
    position: absolute;
    padding: var(--space-md);
    max-width: 250px;
    pointer-events: none;
    z-index: 10;
    transform: translateY(-50%);
    animation: fadeIn 0.15s ease-out;
  }
  
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(-50%) translateX(-10px); }
    to { opacity: 1; transform: translateY(-50%) translateX(0); }
  }
  
  .floating-tooltip h4 {
    margin-bottom: var(--space-xs);
    font-size: 0.9rem;
  }
  
  .floating-tooltip p {
    color: var(--color-text-secondary);
    font-size: 0.85rem;
    line-height: 1.4;
    margin: 0;
  }
  
  .legend {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-lg);
    padding: var(--space-md) var(--space-lg);
  }
  
  .legend-item {
    display: flex;
    align-items: center;
    gap: var(--space-sm);
    font-size: 0.85rem;
    color: var(--color-text-secondary);
  }
  
  .dot {
    width: 12px;
    height: 12px;
    border-radius: 3px;
  }
</style>
