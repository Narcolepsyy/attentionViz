<script lang="ts">
  import { onMount } from 'svelte';
  import * as d3 from 'd3';
  import { computeAttention, createSampleEmbeddings, softmax } from '$lib/utils/attention';
  import { attentionColorScale } from '$lib/utils/d3-helpers';
  
  // Sample tokens for visualization
  let tokens = $state(['The', 'cat', 'sat', 'on', 'mat']);
  let selectedToken = $state<number | null>(null);
  let animationStep = $state(0);
  let isAnimating = $state(false);
  let showWeights = $state(true);
  
  // Computed attention scores
  let attentionWeights = $state<number[][]>([]);
  let svgContainer: SVGSVGElement;
  
  const dim = 8;
  const cellSize = 50;
  const tokenSpacing = 70;
  
  // Initialize on mount
  onMount(() => {
    computeAndDraw();
  });
  
  function computeAndDraw() {
    // Create sample embeddings
    const embeddings = createSampleEmbeddings(tokens, dim);
    
    // Simplified Q, K, V (in real transformer these are learned projections)
    const Q = embeddings;
    const K = embeddings;
    const V = embeddings;
    
    // Compute attention
    const { scores } = computeAttention(Q, K, V, true);
    attentionWeights = scores;
    
    drawVisualization();
  }
  
  function drawVisualization() {
    if (!svgContainer) return;
    
    const svg = d3.select(svgContainer);
    svg.selectAll('*').remove();
    
    const width = 700;
    const height = 500;
    const colorScale = attentionColorScale();
    
    svg.attr('viewBox', `0 0 ${width} ${height}`);
    
    // Title
    svg.append('text')
      .attr('x', width / 2)
      .attr('y', 30)
      .attr('text-anchor', 'middle')
      .attr('fill', 'var(--color-text-primary)')
      .attr('font-size', '16px')
      .attr('font-weight', '600')
      .text('Self-Attention Weights');
    
    // Draw attention matrix
    const matrixX = (width - tokens.length * cellSize) / 2;
    const matrixY = 80;
    
    // Column labels (Keys)
    tokens.forEach((token, i) => {
      svg.append('text')
        .attr('x', matrixX + i * cellSize + cellSize / 2)
        .attr('y', matrixY - 10)
        .attr('text-anchor', 'middle')
        .attr('fill', selectedToken === i ? 'var(--color-accent-primary)' : 'var(--color-text-secondary)')
        .attr('font-size', '12px')
        .attr('font-family', 'var(--font-mono)')
        .text(token);
    });
    
    // Row labels (Queries) and cells
    attentionWeights.forEach((row, i) => {
      // Row label
      svg.append('text')
        .attr('x', matrixX - 15)
        .attr('y', matrixY + i * cellSize + cellSize / 2 + 4)
        .attr('text-anchor', 'end')
        .attr('fill', selectedToken === i ? 'var(--color-accent-primary)' : 'var(--color-text-secondary)')
        .attr('font-size', '12px')
        .attr('font-family', 'var(--font-mono)')
        .text(tokens[i]);
      
      // Cells
      row.forEach((weight, j) => {
        const isHighlighted = selectedToken === i || selectedToken === j;
        const isSelected = selectedToken === i && selectedToken !== null;
        
        // Cell background
        svg.append('rect')
          .attr('x', matrixX + j * cellSize)
          .attr('y', matrixY + i * cellSize)
          .attr('width', cellSize - 2)
          .attr('height', cellSize - 2)
          .attr('rx', 4)
          .attr('fill', colorScale(weight))
          .attr('stroke', isHighlighted ? 'var(--color-accent-primary)' : 'transparent')
          .attr('stroke-width', isHighlighted ? 2 : 0)
          .attr('opacity', selectedToken === null || isHighlighted ? 1 : 0.3)
          .attr('cursor', 'pointer')
          .on('click', () => {
            selectedToken = selectedToken === i ? null : i;
            drawVisualization();
          })
          .on('mouseenter', function() {
            d3.select(this).attr('stroke', 'var(--color-accent-secondary)').attr('stroke-width', 2);
          })
          .on('mouseleave', function() {
            d3.select(this).attr('stroke', isHighlighted ? 'var(--color-accent-primary)' : 'transparent');
          });
        
        // Value text
        if (showWeights) {
          svg.append('text')
            .attr('x', matrixX + j * cellSize + cellSize / 2)
            .attr('y', matrixY + i * cellSize + cellSize / 2 + 4)
            .attr('text-anchor', 'middle')
            .attr('fill', weight > 0.5 ? '#1a1a25' : 'var(--color-text-primary)')
            .attr('font-size', '10px')
            .attr('font-family', 'var(--font-mono)')
            .attr('pointer-events', 'none')
            .text(weight.toFixed(2));
        }
      });
    });
    
    // Formula explanation
    const formulaY = matrixY + tokens.length * cellSize + 50;
    
    svg.append('text')
      .attr('x', width / 2)
      .attr('y', formulaY)
      .attr('text-anchor', 'middle')
      .attr('fill', 'var(--color-text-secondary)')
      .attr('font-size', '14px')
      .attr('font-family', 'var(--font-mono)')
      .text('Attention(Q, K, V) = softmax(QKᵀ / √dₖ) · V');
    
    // Color scale legend
    const legendWidth = 200;
    const legendHeight = 15;
    const legendX = (width - legendWidth) / 2;
    const legendY = formulaY + 40;
    
    const legendScale = d3.scaleLinear().domain([0, 1]).range([0, legendWidth]);
    
    // Gradient
    const defs = svg.append('defs');
    const gradient = defs.append('linearGradient')
      .attr('id', 'attention-gradient');
    
    for (let i = 0; i <= 10; i++) {
      gradient.append('stop')
        .attr('offset', `${i * 10}%`)
        .attr('stop-color', colorScale(i / 10));
    }
    
    svg.append('rect')
      .attr('x', legendX)
      .attr('y', legendY)
      .attr('width', legendWidth)
      .attr('height', legendHeight)
      .attr('rx', 4)
      .attr('fill', 'url(#attention-gradient)');
    
    svg.append('text')
      .attr('x', legendX)
      .attr('y', legendY + legendHeight + 15)
      .attr('fill', 'var(--color-text-secondary)')
      .attr('font-size', '11px')
      .text('0.0 (low)');
    
    svg.append('text')
      .attr('x', legendX + legendWidth)
      .attr('y', legendY + legendHeight + 15)
      .attr('text-anchor', 'end')
      .attr('fill', 'var(--color-text-secondary)')
      .attr('font-size', '11px')
      .text('1.0 (high)');
  }
  
  function addToken() {
    if (tokens.length < 8) {
      tokens = [...tokens, `t${tokens.length + 1}`];
      computeAndDraw();
    }
  }
  
  function removeToken() {
    if (tokens.length > 2) {
      tokens = tokens.slice(0, -1);
      selectedToken = null;
      computeAndDraw();
    }
  }
  
  function randomizeWeights() {
    // Re-compute with slight variations
    tokens = tokens.map(t => t); // Trigger reactivity
    computeAndDraw();
  }
</script>

<div class="self-attention-viz">
  <div class="controls">
    <div class="control-group">
      <label>Tokens:</label>
      <button class="btn btn-secondary" onclick={removeToken} disabled={tokens.length <= 2}>−</button>
      <span class="token-count">{tokens.length}</span>
      <button class="btn btn-secondary" onclick={addToken} disabled={tokens.length >= 8}>+</button>
    </div>
    
    <div class="control-group">
      <label>
        <input type="checkbox" bind:checked={showWeights} onchange={drawVisualization} />
        Show Values
      </label>
    </div>
    
    <button class="btn btn-primary" onclick={randomizeWeights}>
      Randomize
    </button>
  </div>
  
  <div class="viz-container">
    <svg bind:this={svgContainer}></svg>
  </div>
  
  <div class="explanation glass-card">
    <h4>How Self-Attention Works</h4>
    <p>
      Each token computes attention weights over all tokens (including itself). 
      Click on a row to highlight how that token "attends" to others.
    </p>
    <ul>
      <li><strong>Query (Q):</strong> What the token is looking for</li>
      <li><strong>Key (K):</strong> What each token offers</li>
      <li><strong>Value (V):</strong> The actual content to aggregate</li>
    </ul>
  </div>
</div>

<style>
  .self-attention-viz {
    display: flex;
    flex-direction: column;
    gap: var(--space-lg);
  }
  
  .controls {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-md);
    align-items: center;
    padding: var(--space-md);
    background: var(--glass-bg);
    border-radius: var(--radius-md);
    border: 1px solid var(--glass-border);
  }
  
  .control-group {
    display: flex;
    align-items: center;
    gap: var(--space-sm);
  }
  
  .control-group label {
    color: var(--color-text-secondary);
    font-size: 0.9rem;
    display: flex;
    align-items: center;
    gap: var(--space-xs);
    cursor: pointer;
  }
  
  .token-count {
    min-width: 30px;
    text-align: center;
    font-family: var(--font-mono);
    color: var(--color-accent-primary);
  }
  
  .viz-container {
    background: var(--glass-bg);
    border-radius: var(--radius-lg);
    border: 1px solid var(--glass-border);
    padding: var(--space-lg);
    min-height: 500px;
  }
  
  .viz-container svg {
    width: 100%;
    height: auto;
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
    gap: var(--space-sm);
  }
  
  .explanation li {
    color: var(--color-text-secondary);
    font-size: 0.9rem;
  }
  
  .explanation strong {
    color: var(--color-accent-primary);
  }
</style>
