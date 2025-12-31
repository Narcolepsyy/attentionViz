<script lang="ts">
  import { onMount } from 'svelte';
  import * as d3 from 'd3';
  import { computeAttention, createSampleEmbeddings, splitHeads } from '$lib/utils/attention';
  import { attentionColorScale } from '$lib/utils/d3-helpers';
  
  let numHeads = $state(4);
  let selectedHead = $state<number | null>(null);
  let tokens = $state(['The', 'quick', 'brown', 'fox']);
  let headAttentions = $state<number[][][]>([]);
  let svgContainer: SVGSVGElement;
  
  const dim = 32;
  const cellSize = 35;
  
  onMount(() => {
    computeHeads();
  });
  
  function computeHeads() {
    const embeddings = createSampleEmbeddings(tokens, dim);
    
    // Split into heads
    const Qs = splitHeads(embeddings, numHeads);
    const Ks = splitHeads(embeddings, numHeads);
    const Vs = splitHeads(embeddings, numHeads);
    
    // Compute attention for each head
    headAttentions = Qs.map((Q, i) => {
      const K = Ks[i];
      const V = Vs[i];
      const { scores } = computeAttention(Q, K, V, true);
      return scores;
    });
    
    drawVisualization();
  }
  
  function drawVisualization() {
    if (!svgContainer) return;
    
    const svg = d3.select(svgContainer);
    svg.selectAll('*').remove();
    
    const headWidth = tokens.length * cellSize + 60;
    const headHeight = tokens.length * cellSize + 60;
    const cols = Math.min(numHeads, 4);
    const rows = Math.ceil(numHeads / cols);
    const gap = 30;
    
    const width = cols * headWidth + (cols - 1) * gap + 40;
    const height = rows * headHeight + (rows - 1) * gap + 80;
    
    svg.attr('viewBox', `0 0 ${width} ${height}`);
    
    const colorScale = attentionColorScale();
    
    // Title
    svg.append('text')
      .attr('x', width / 2)
      .attr('y', 25)
      .attr('text-anchor', 'middle')
      .attr('fill', 'var(--color-text-primary)')
      .attr('font-size', '16px')
      .attr('font-weight', '600')
      .text(`Multi-Head Attention (${numHeads} heads)`);
    
    // Draw each attention head
    headAttentions.forEach((attention, headIdx) => {
      const col = headIdx % cols;
      const row = Math.floor(headIdx / cols);
      const x = 20 + col * (headWidth + gap);
      const y = 50 + row * (headHeight + gap);
      
      const isSelected = selectedHead === headIdx;
      const opacity = selectedHead === null || isSelected ? 1 : 0.3;
      
      const headGroup = svg.append('g')
        .attr('transform', `translate(${x}, ${y})`)
        .attr('opacity', opacity)
        .attr('cursor', 'pointer')
        .on('click', () => {
          selectedHead = selectedHead === headIdx ? null : headIdx;
          drawVisualization();
        });
      
      // Head background
      headGroup.append('rect')
        .attr('x', -5)
        .attr('y', -5)
        .attr('width', tokens.length * cellSize + 55)
        .attr('height', tokens.length * cellSize + 35)
        .attr('rx', 8)
        .attr('fill', isSelected ? 'rgba(139, 92, 246, 0.1)' : 'transparent')
        .attr('stroke', isSelected ? 'var(--color-accent-primary)' : 'var(--glass-border)')
        .attr('stroke-width', isSelected ? 2 : 1);
      
      // Head label
      headGroup.append('text')
        .attr('x', (tokens.length * cellSize + 45) / 2)
        .attr('y', -12)
        .attr('text-anchor', 'middle')
        .attr('fill', isSelected ? 'var(--color-accent-primary)' : 'var(--color-text-secondary)')
        .attr('font-size', '12px')
        .attr('font-weight', '500')
        .text(`Head ${headIdx + 1}`);
      
      // Draw matrix
      const matrixX = 45;
      const matrixY = 20;
      
      // Column labels
      tokens.forEach((token, i) => {
        headGroup.append('text')
          .attr('x', matrixX + i * cellSize + cellSize / 2)
          .attr('y', matrixY - 5)
          .attr('text-anchor', 'middle')
          .attr('fill', 'var(--color-text-muted)')
          .attr('font-size', '9px')
          .text(token.substring(0, 3));
      });
      
      // Rows
      attention.forEach((row, i) => {
        // Row label
        headGroup.append('text')
          .attr('x', matrixX - 5)
          .attr('y', matrixY + i * cellSize + cellSize / 2 + 3)
          .attr('text-anchor', 'end')
          .attr('fill', 'var(--color-text-muted)')
          .attr('font-size', '9px')
          .text(tokens[i].substring(0, 3));
        
        row.forEach((weight, j) => {
          headGroup.append('rect')
            .attr('x', matrixX + j * cellSize)
            .attr('y', matrixY + i * cellSize)
            .attr('width', cellSize - 1)
            .attr('height', cellSize - 1)
            .attr('rx', 3)
            .attr('fill', colorScale(weight));
          
          if (cellSize >= 30) {
            headGroup.append('text')
              .attr('x', matrixX + j * cellSize + cellSize / 2)
              .attr('y', matrixY + i * cellSize + cellSize / 2 + 3)
              .attr('text-anchor', 'middle')
              .attr('fill', weight > 0.5 ? '#1a1a25' : 'var(--color-text-primary)')
              .attr('font-size', '8px')
              .attr('font-family', 'var(--font-mono)')
              .text(weight.toFixed(2));
          }
        });
      });
    });
    
    // Concatenation visualization at bottom
    if (selectedHead !== null) {
      const concatY = height - 30;
      svg.append('text')
        .attr('x', width / 2)
        .attr('y', concatY)
        .attr('text-anchor', 'middle')
        .attr('fill', 'var(--color-text-secondary)')
        .attr('font-size', '12px')
        .text(`Click head again to deselect. All heads are concatenated and projected.`);
    }
  }
  
  let prevNumHeads = numHeads;
  
  $effect(() => {
    // Only recompute when numHeads actually changes
    if (numHeads !== prevNumHeads) {
      prevNumHeads = numHeads;
      computeHeads();
    }
  });
</script>

<div class="multihead-viz">
  <div class="controls">
    <div class="control-group">
      <label>Number of Heads:</label>
      <input 
        type="range" 
        min="1" 
        max="8" 
        bind:value={numHeads}
        class="slider"
      />
      <span class="value">{numHeads}</span>
    </div>
    
    <div class="control-group">
      <button class="btn btn-primary" onclick={computeHeads}>
         Regenerate
      </button>
    </div>
  </div>
  
  <div class="viz-container">
    <svg bind:this={svgContainer}></svg>
  </div>
  
  <div class="explanation glass-card">
    <h4>Multi-Head Attention</h4>
    <p>
      Instead of a single attention function, multi-head attention runs <strong>{numHeads}</strong> 
      attention operations in parallel. Each "head" can learn to focus on different aspects:
    </p>
    <ul>
      <li>Head 1 might focus on syntactic relationships</li>
      <li>Head 2 might capture semantic similarity</li>
      <li>Head 3 might track positional patterns</li>
      <li>The outputs are concatenated and linearly projected</li>
    </ul>
    <code>MultiHead(Q,K,V) = Concat(head₁,...,headₕ)Wᴼ</code>
  </div>
</div>

<style>
  .multihead-viz {
    display: flex;
    flex-direction: column;
    gap: var(--space-lg);
  }
  
  .controls {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-lg);
    align-items: center;
    padding: var(--space-md);
    background: var(--glass-bg);
    border-radius: var(--radius-md);
    border: 1px solid var(--glass-border);
  }
  
  .control-group {
    display: flex;
    align-items: center;
    gap: var(--space-md);
  }
  
  .control-group label {
    color: var(--color-text-secondary);
    font-size: 0.9rem;
  }
  
  .slider {
    width: 150px;
  }
  
  .value {
    min-width: 30px;
    text-align: center;
    font-family: var(--font-mono);
    color: var(--color-accent-primary);
    font-weight: 600;
    font-size: 1.1rem;
  }
  
  .viz-container {
    background: var(--glass-bg);
    border-radius: var(--radius-lg);
    border: 1px solid var(--glass-border);
    padding: var(--space-lg);
    overflow-x: auto;
  }
  
  .viz-container svg {
    width: 100%;
    height: auto;
    min-width: 600px;
  }
  
  .explanation {
    padding: var(--space-lg);
  }
  
  .explanation h4 {
    margin-bottom: var(--space-sm);
    color: var(--color-text-primary);
  }
  
  .explanation p {
    color: var(--color-text-secondary);
    margin-bottom: var(--space-md);
  }
  
  .explanation ul {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: var(--space-xs);
    margin-bottom: var(--space-md);
  }
  
  .explanation li {
    color: var(--color-text-secondary);
    font-size: 0.9rem;
    padding-left: 1rem;
    position: relative;
  }
  
  .explanation li::before {
    content: '→';
    position: absolute;
    left: 0;
    color: var(--color-accent-secondary);
  }
  
  .explanation code {
    display: block;
    padding: var(--space-sm) var(--space-md);
    background: var(--color-bg-secondary);
    border-radius: var(--radius-sm);
    color: var(--color-accent-primary);
    font-size: 0.85rem;
  }
</style>
