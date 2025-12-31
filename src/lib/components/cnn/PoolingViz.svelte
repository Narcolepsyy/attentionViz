<script lang="ts">
  import { onMount } from 'svelte';
  import * as d3 from 'd3';
  import { maxPool2D, avgPool2D, generateSampleInput } from '$lib/utils/cnn';
  import { featureMapColorScale } from '$lib/utils/d3-helpers';
  
  let poolType = $state<'max' | 'avg'>('max');
  let poolSize = $state(2);
  let stride = $state(2);
  let inputSize = $state(8);
  
  let svgContainer: SVGSVGElement;
  let input = $state<number[][]>([]);
  let output = $state<number[][]>([]);
  let hoveredPool = $state<{ inputStart: [number, number]; outputPos: [number, number] } | null>(null);
  
  const cellSize = 45;
  
  onMount(() => { generateInput(); });
  
  function generateInput() {
    input = generateSampleInput(inputSize);
    computeOutput();
  }
  
  function computeOutput() {
    output = poolType === 'max' ? maxPool2D(input, poolSize, stride) : avgPool2D(input, poolSize, stride);
    drawVisualization();
  }
  
  function drawVisualization() {
    if (!svgContainer) return;
    const svg = d3.select(svgContainer);
    svg.selectAll('*').remove();
    
    const inputGridWidth = inputSize * cellSize;
    const outputSize = output.length;
    const outputGridWidth = outputSize * cellSize;
    const width = inputGridWidth + outputGridWidth + 150;
    const height = Math.max(inputSize, outputSize) * cellSize + 100;
    
    svg.attr('viewBox', `0 0 ${width} ${height}`);
    const colorScale = featureMapColorScale();
    
    const inputX = 30, inputY = 60;
    
    svg.append('text').attr('x', inputX + inputGridWidth/2).attr('y', 30)
      .attr('text-anchor', 'middle').attr('fill', 'var(--color-text-primary)')
      .attr('font-size', '14px').attr('font-weight', '600').text('Input');
    
    input.forEach((row, i) => {
      row.forEach((val, j) => {
        const isHighlighted = hoveredPool && 
          i >= hoveredPool.inputStart[0] && i < hoveredPool.inputStart[0] + poolSize &&
          j >= hoveredPool.inputStart[1] && j < hoveredPool.inputStart[1] + poolSize;
        
        svg.append('rect').attr('x', inputX + j*cellSize).attr('y', inputY + i*cellSize)
          .attr('width', cellSize-1).attr('height', cellSize-1).attr('rx', 3)
          .attr('fill', colorScale(val))
          .attr('stroke', isHighlighted ? 'var(--color-accent-cnn)' : 'transparent')
          .attr('stroke-width', isHighlighted ? 2 : 0);
        
        svg.append('text').attr('x', inputX + j*cellSize + cellSize/2)
          .attr('y', inputY + i*cellSize + cellSize/2 + 4).attr('text-anchor', 'middle')
          .attr('fill', val > 0.5 ? '#1a1a25' : 'var(--color-text-primary)')
          .attr('font-size', '10px').attr('font-family', 'var(--font-mono)').text(val.toFixed(2));
      });
    });
    
    const arrowX = inputX + inputGridWidth + 30;
    svg.append('text').attr('x', arrowX).attr('y', inputY + inputSize*cellSize/2)
      .attr('text-anchor', 'middle').attr('fill', 'var(--color-accent-secondary)')
      .attr('font-size', '24px').text('→');
    
    const outputX = arrowX + 50;
    const outputY = inputY + (inputSize*cellSize - outputSize*cellSize)/2;
    
    svg.append('text').attr('x', outputX + outputGridWidth/2).attr('y', 30)
      .attr('text-anchor', 'middle').attr('fill', 'var(--color-text-primary)')
      .attr('font-size', '14px').attr('font-weight', '600').text('Output');
    
    output.forEach((row, i) => {
      row.forEach((val, j) => {
        const isHighlighted = hoveredPool?.outputPos[0] === i && hoveredPool?.outputPos[1] === j;
        
        svg.append('rect').attr('x', outputX + j*cellSize).attr('y', outputY + i*cellSize)
          .attr('width', cellSize-1).attr('height', cellSize-1).attr('rx', 3)
          .attr('fill', colorScale(val))
          .attr('stroke', isHighlighted ? 'var(--color-accent-cnn)' : 'transparent')
          .attr('stroke-width', isHighlighted ? 3 : 0)
          .attr('cursor', 'pointer')
          .on('mouseenter', () => { hoveredPool = { inputStart: [i*stride, j*stride], outputPos: [i,j] }; drawVisualization(); })
          .on('mouseleave', () => { hoveredPool = null; drawVisualization(); });
        
        svg.append('text').attr('x', outputX + j*cellSize + cellSize/2)
          .attr('y', outputY + i*cellSize + cellSize/2 + 4).attr('text-anchor', 'middle')
          .attr('fill', val > 0.5 ? '#1a1a25' : 'var(--color-text-primary)')
          .attr('font-size', '10px').attr('font-family', 'var(--font-mono)').text(val.toFixed(2));
      });
    });
  }
  
  let prevPoolType = poolType;
  let prevPoolSize = poolSize;
  let prevStride = stride;
  
  $effect(() => {
    if (poolType !== prevPoolType || poolSize !== prevPoolSize || stride !== prevStride) {
      prevPoolType = poolType;
      prevPoolSize = poolSize;
      prevStride = stride;
      computeOutput();
    }
  });
</script>

<div class="pooling-viz">
  <div class="controls">
    <div class="control-group">
      <button class="btn" class:btn-primary={poolType === 'max'} class:btn-secondary={poolType !== 'max'} onclick={() => poolType = 'max'}>Max Pool</button>
      <button class="btn" class:btn-primary={poolType === 'avg'} class:btn-secondary={poolType !== 'avg'} onclick={() => poolType = 'avg'}>Avg Pool</button>
    </div>
    <div class="control-group">
      <label>Pool Size:</label>
      <select bind:value={poolSize}><option value={2}>2×2</option><option value={3}>3×3</option></select>
    </div>
    <div class="control-group">
      <label>Stride:</label>
      <input type="range" min="1" max="4" bind:value={stride} />
      <span class="value">{stride}</span>
    </div>
    <button class="btn btn-secondary" onclick={generateInput}>New</button>
  </div>
  
  <div class="viz-container"><svg bind:this={svgContainer}></svg></div>
  
  <div class="explanation glass-card">
    <h4>Pooling Layer</h4>
    <p>Hover over output cells to see the corresponding input region. Pooling reduces spatial dimensions while providing translation invariance.</p>
  </div>
</div>

<style>
  .pooling-viz { display: flex; flex-direction: column; gap: var(--space-lg); }
  .controls { display: flex; flex-wrap: wrap; gap: var(--space-md); align-items: center; padding: var(--space-md); background: var(--glass-bg); border-radius: var(--radius-md); border: 1px solid var(--glass-border); }
  .control-group { display: flex; align-items: center; gap: var(--space-sm); }
  .control-group label { color: var(--color-text-secondary); font-size: 0.9rem; }
  .control-group select { padding: var(--space-xs) var(--space-sm); background: var(--color-bg-secondary); border: 1px solid var(--glass-border); border-radius: var(--radius-sm); color: var(--color-text-primary); }
  .control-group input[type="range"] { width: 80px; }
  .value { min-width: 25px; text-align: center; font-family: var(--font-mono); color: var(--color-accent-primary); }
  .viz-container { background: var(--glass-bg); border-radius: var(--radius-lg); border: 1px solid var(--glass-border); padding: var(--space-lg); overflow-x: auto; }
  .viz-container svg { width: 100%; height: auto; min-width: 500px; }
  .explanation { padding: var(--space-lg); }
  .explanation h4 { margin-bottom: var(--space-sm); color: var(--color-text-primary); }
  .explanation p { color: var(--color-text-secondary); }
</style>
