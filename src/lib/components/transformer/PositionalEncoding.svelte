<script lang="ts">
  import { onMount } from 'svelte';
  import * as d3 from 'd3';
  import { positionalEncodingMatrix } from '$lib/utils/attention';
  
  let maxLen = $state(20);
  let dModel = $state(64);
  let selectedPos = $state<number | null>(null);
  let selectedDim = $state<number | null>(null);
  let viewMode = $state<'heatmap' | 'waves'>('heatmap');
  let svgContainer: SVGSVGElement;
  
  let encodingMatrix = $state<number[][]>([]);
  
  onMount(() => {
    computeEncoding();
  });
  
  function computeEncoding() {
    encodingMatrix = positionalEncodingMatrix(maxLen, dModel);
    drawVisualization();
  }
  
  function drawVisualization() {
    if (!svgContainer) return;
    
    const svg = d3.select(svgContainer);
    svg.selectAll('*').remove();
    
    if (viewMode === 'heatmap') {
      drawHeatmap(svg);
    } else {
      drawWaves(svg);
    }
  }
  
  function drawHeatmap(svg: d3.Selection<SVGSVGElement, unknown, null, undefined>) {
    const cellWidth = Math.min(12, 500 / dModel);
    const cellHeight = Math.min(18, 350 / maxLen);
    const legendWidth = 120;
    const matrixHeight = maxLen * cellHeight;
    const width = dModel * cellWidth + 100 + legendWidth;
    // Ensure minimum height for the legend (needs ~200px for legend + selected info)
    const height = Math.max(matrixHeight + 100, 280);
    
    svg.attr('viewBox', `0 0 ${width} ${height}`);
    
    // Color scale for positional encoding values (-1 to 1)
    const colorScale = d3.scaleDiverging<string>()
      .domain([-1, 0, 1])
      .interpolator(d3.interpolateRdBu);
    
    // Title
    svg.append('text')
      .attr('x', width / 2)
      .attr('y', 25)
      .attr('text-anchor', 'middle')
      .attr('fill', 'var(--color-text-primary)')
      .attr('font-size', '16px')
      .attr('font-weight', '600')
      .text('Positional Encoding Matrix');
    
    const matrixX = 70;
    const matrixY = 50;
    
    // Axis labels
    svg.append('text')
      .attr('x', matrixX + (dModel * cellWidth) / 2)
      .attr('y', matrixY - 10)
      .attr('text-anchor', 'middle')
      .attr('fill', 'var(--color-text-secondary)')
      .attr('font-size', '11px')
      .text('Dimension (d)');
    
    svg.append('text')
      .attr('x', matrixX - 25)
      .attr('y', matrixY + (maxLen * cellHeight) / 2)
      .attr('text-anchor', 'middle')
      .attr('fill', 'var(--color-text-secondary)')
      .attr('font-size', '11px')
      .attr('transform', `rotate(-90, ${matrixX - 25}, ${matrixY + (maxLen * cellHeight) / 2})`)
      .text('Position');
    
    // Draw matrix cells
    encodingMatrix.forEach((row, pos) => {
      row.forEach((val, dim) => {
        const isHighlighted = selectedPos === pos || selectedDim === dim;
        
        svg.append('rect')
          .attr('x', matrixX + dim * cellWidth)
          .attr('y', matrixY + pos * cellHeight)
          .attr('width', cellWidth - 0.5)
          .attr('height', cellHeight - 0.5)
          .attr('fill', colorScale(val))
          .attr('stroke', isHighlighted ? 'var(--color-accent-primary)' : 'none')
          .attr('stroke-width', isHighlighted ? 1 : 0)
          .attr('opacity', (selectedPos === null && selectedDim === null) || isHighlighted ? 1 : 0.3)
          .attr('cursor', 'pointer')
          .on('mouseenter', () => {
            selectedPos = pos;
            selectedDim = dim;
            drawVisualization();
          })
          .on('mouseleave', () => {
            selectedPos = null;
            selectedDim = null;
            drawVisualization();
          });
      });
    });
    
    // Position axis ticks
    for (let i = 0; i < maxLen; i += Math.max(1, Math.floor(maxLen / 10))) {
      svg.append('text')
        .attr('x', matrixX - 5)
        .attr('y', matrixY + i * cellHeight + cellHeight / 2 + 3)
        .attr('text-anchor', 'end')
        .attr('fill', 'var(--color-text-muted)')
        .attr('font-size', '9px')
        .text(i);
    }
    
    // Dimension axis ticks
    for (let i = 0; i < dModel; i += Math.max(1, Math.floor(dModel / 8))) {
      svg.append('text')
        .attr('x', matrixX + i * cellWidth + cellWidth / 2)
        .attr('y', matrixY + maxLen * cellHeight + 15)
        .attr('text-anchor', 'middle')
        .attr('fill', 'var(--color-text-muted)')
        .attr('font-size', '9px')
        .text(i);
    }
    
    // Color legend
    const legendBarX = matrixX + dModel * cellWidth + 30;
    const legendY = matrixY + 20;
    
    const legendGradient = svg.append('defs')
      .append('linearGradient')
      .attr('id', 'pe-gradient')
      .attr('x1', '0%')
      .attr('y1', '100%')
      .attr('x2', '0%')
      .attr('y2', '0%');
    
    legendGradient.append('stop').attr('offset', '0%').attr('stop-color', colorScale(-1));
    legendGradient.append('stop').attr('offset', '50%').attr('stop-color', colorScale(0));
    legendGradient.append('stop').attr('offset', '100%').attr('stop-color', colorScale(1));
    
    svg.append('rect')
      .attr('x', legendBarX)
      .attr('y', legendY)
      .attr('width', 15)
      .attr('height', 100)
      .attr('rx', 3)
      .attr('fill', 'url(#pe-gradient)');
    
    svg.append('text')
      .attr('x', legendBarX + 22)
      .attr('y', legendY + 5)
      .attr('fill', 'var(--color-text-secondary)')
      .attr('font-size', '10px')
      .text('+1');
    
    svg.append('text')
      .attr('x', legendBarX + 22)
      .attr('y', legendY + 55)
      .attr('fill', 'var(--color-text-secondary)')
      .attr('font-size', '10px')
      .text('0');
      
    svg.append('text')
      .attr('x', legendBarX + 22)
      .attr('y', legendY + 103)
      .attr('fill', 'var(--color-text-secondary)')
      .attr('font-size', '10px')
      .text('-1');
    
    // Selected info
    if (selectedPos !== null && selectedDim !== null) {
      const value = encodingMatrix[selectedPos]?.[selectedDim] ?? 0;
      const funcType = selectedDim % 2 === 0 ? 'sin' : 'cos';
      
      svg.append('text')
        .attr('x', legendBarX)
        .attr('y', legendY + 140)
        .attr('fill', 'var(--color-text-primary)')
        .attr('font-size', '11px')
        .text(`PE[${selectedPos}, ${selectedDim}]`);
      
      svg.append('text')
        .attr('x', legendBarX)
        .attr('y', legendY + 155)
        .attr('fill', 'var(--color-accent-primary)')
        .attr('font-size', '11px')
        .attr('font-family', 'var(--font-mono)')
        .text(`= ${value.toFixed(4)}`);
      
      svg.append('text')
        .attr('x', legendBarX)
        .attr('y', legendY + 170)
        .attr('fill', 'var(--color-text-muted)')
        .attr('font-size', '10px')
        .text(`(${funcType})`);
    }
  }
  
  function drawWaves(svg: d3.Selection<SVGSVGElement, unknown, null, undefined>) {
    const width = 700;
    const height = 400;
    const margin = { top: 50, right: 30, bottom: 50, left: 60 };
    const plotWidth = width - margin.left - margin.right;
    const plotHeight = height - margin.top - margin.bottom;
    
    svg.attr('viewBox', `0 0 ${width} ${height}`);
    
    // Title
    svg.append('text')
      .attr('x', width / 2)
      .attr('y', 25)
      .attr('text-anchor', 'middle')
      .attr('fill', 'var(--color-text-primary)')
      .attr('font-size', '16px')
      .attr('font-weight', '600')
      .text('Positional Encoding Waves');
    
    const g = svg.append('g')
      .attr('transform', `translate(${margin.left}, ${margin.top})`);
    
    // Scales
    const xScale = d3.scaleLinear().domain([0, maxLen - 1]).range([0, plotWidth]);
    const yScale = d3.scaleLinear().domain([-1.2, 1.2]).range([plotHeight, 0]);
    
    // Grid lines
    g.append('g')
      .attr('class', 'grid')
      .selectAll('line')
      .data([-1, -0.5, 0, 0.5, 1])
      .enter()
      .append('line')
      .attr('x1', 0)
      .attr('x2', plotWidth)
      .attr('y1', d => yScale(d))
      .attr('y2', d => yScale(d))
      .attr('stroke', 'var(--glass-border)')
      .attr('stroke-dasharray', '3,3');
    
    // Draw waves for selected dimensions
    const dimsToShow = [0, 1, 4, 5, 16, 17].filter(d => d < dModel);
    const colorPalette = ['#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ec4899', '#6366f1'];
    
    const line = d3.line<number>()
      .x((d, i) => xScale(i))
      .y(d => yScale(d))
      .curve(d3.curveMonotoneX);
    
    dimsToShow.forEach((dim, idx) => {
      const values = encodingMatrix.map(row => row[dim] ?? 0);
      
      g.append('path')
        .datum(values)
        .attr('fill', 'none')
        .attr('stroke', colorPalette[idx % colorPalette.length])
        .attr('stroke-width', 2)
        .attr('d', line)
        .attr('opacity', 0.8);
    });
    
    // Axes
    g.append('g')
      .attr('transform', `translate(0, ${plotHeight})`)
      .call(d3.axisBottom(xScale).ticks(10))
      .attr('color', 'var(--color-text-secondary)');
    
    g.append('g')
      .call(d3.axisLeft(yScale).ticks(5))
      .attr('color', 'var(--color-text-secondary)');
    
    // Axis labels
    svg.append('text')
      .attr('x', width / 2)
      .attr('y', height - 10)
      .attr('text-anchor', 'middle')
      .attr('fill', 'var(--color-text-secondary)')
      .attr('font-size', '12px')
      .text('Position');
    
    svg.append('text')
      .attr('x', 15)
      .attr('y', height / 2)
      .attr('text-anchor', 'middle')
      .attr('fill', 'var(--color-text-secondary)')
      .attr('font-size', '12px')
      .attr('transform', `rotate(-90, 15, ${height / 2})`)
      .text('Value');
    
    // Legend
    const legendX = plotWidth - 100;
    dimsToShow.forEach((dim, idx) => {
      g.append('line')
        .attr('x1', legendX)
        .attr('x2', legendX + 20)
        .attr('y1', 10 + idx * 18)
        .attr('y2', 10 + idx * 18)
        .attr('stroke', colorPalette[idx % colorPalette.length])
        .attr('stroke-width', 2);
      
      g.append('text')
        .attr('x', legendX + 25)
        .attr('y', 14 + idx * 18)
        .attr('fill', 'var(--color-text-secondary)')
        .attr('font-size', '10px')
        .text(`d=${dim}`);
    });
  }
  
  let prevMaxLen = maxLen;
  let prevDModel = dModel;
  let prevViewMode = viewMode;
  
  $effect(() => {
    // Only recompute when values actually change
    if (maxLen !== prevMaxLen || dModel !== prevDModel) {
      prevMaxLen = maxLen;
      prevDModel = dModel;
      computeEncoding();
    }
  });
  
  $effect(() => {
    if (viewMode !== prevViewMode) {
      prevViewMode = viewMode;
      drawVisualization();
    }
  });
</script>

<div class="positional-viz">
  <div class="controls">
    <div class="control-group">
      <label>Sequence Length:</label>
      <input type="range" min="5" max="50" bind:value={maxLen} />
      <span class="value">{maxLen}</span>
    </div>
    
    <div class="control-group">
      <label>Model Dimension:</label>
      <input type="range" min="16" max="128" step="8" bind:value={dModel} />
      <span class="value">{dModel}</span>
    </div>
    
    <div class="control-group view-toggle">
      <button 
        class="btn" 
        class:btn-primary={viewMode === 'heatmap'} 
        class:btn-secondary={viewMode !== 'heatmap'}
        onclick={() => viewMode = 'heatmap'}
      >
         Heatmap
      </button>
      <button 
        class="btn" 
        class:btn-primary={viewMode === 'waves'} 
        class:btn-secondary={viewMode !== 'waves'}
        onclick={() => viewMode = 'waves'}
      >
        〰️ Waves
      </button>
    </div>
  </div>
  
  <div class="viz-container">
    <svg bind:this={svgContainer}></svg>
  </div>
  
  <div class="explanation glass-card">
    <h4>Positional Encoding</h4>
    <p>
      Since transformers have no recurrence, positional information is injected using sinusoidal functions:
    </p>
    <div class="formula">
      <code>PE<sub>(pos, 2i)</sub> = sin(pos / 10000<sup>2i/d<sub>model</sub></sup>)</code>
      <code>PE<sub>(pos, 2i+1)</sub> = cos(pos / 10000<sup>2i/d<sub>model</sub></sup>)</code>
    </div>
    <p class="note">
      Lower dimensions have higher frequency waves, capturing fine-grained position. 
      Higher dimensions have lower frequency, capturing coarser patterns.
    </p>
  </div>
</div>

<style>
  .positional-viz {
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
    gap: var(--space-sm);
  }
  
  .control-group label {
    color: var(--color-text-secondary);
    font-size: 0.9rem;
    white-space: nowrap;
  }
  
  .control-group input[type="range"] {
    width: 120px;
  }
  
  .value {
    min-width: 40px;
    text-align: center;
    font-family: var(--font-mono);
    color: var(--color-accent-primary);
    font-weight: 600;
  }
  
  .view-toggle {
    gap: var(--space-xs);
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
    min-width: 500px;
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
  
  .formula {
    display: flex;
    flex-direction: column;
    gap: var(--space-sm);
    padding: var(--space-md);
    background: var(--color-bg-secondary);
    border-radius: var(--radius-md);
    margin-bottom: var(--space-md);
  }
  
  .formula code {
    color: var(--color-accent-primary);
    font-size: 0.9rem;
  }
  
  .note {
    font-size: 0.9rem;
    font-style: italic;
  }
</style>
