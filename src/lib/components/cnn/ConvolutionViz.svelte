<script lang="ts">
  import { onMount } from 'svelte';
  import * as d3 from 'd3';
  import { convolve2D, applyPadding, generateSampleInput, normalize, KERNELS, getConvolutionSteps } from '$lib/utils/cnn';
  import { featureMapColorScale } from '$lib/utils/d3-helpers';
  
  let kernelType = $state<keyof typeof KERNELS>('edgeDetect');
  let stride = $state(1);
  let padding = $state(0);
  let inputSize = $state(8);
  let animationStep = $state(0);
  let isAnimating = $state(false);
  let animationSpeed = $state(500);
  
  let svgContainer: SVGSVGElement;
  let input = $state<number[][]>([]);
  let output = $state<number[][]>([]);
  let kernel = $state<number[][]>([]);
  let steps = $state<ReturnType<typeof getConvolutionSteps>>([]);
  
  const cellSize = 40;
  const kernelCellSize = 50;
  
  onMount(() => {
    generateInput();
  });
  
  function generateInput() {
    input = generateSampleInput(inputSize);
    kernel = KERNELS[kernelType];
    computeOutput();
  }
  
  function computeOutput() {
    const paddedInput = applyPadding(input, padding);
    steps = getConvolutionSteps(input.length, input[0]?.length || 0, kernel.length, kernel[0]?.length || 0, stride, padding);
    output = normalize(convolve2D(input, kernel, stride, padding));
    drawVisualization();
  }
  
  function drawVisualization() {
    if (!svgContainer) return;
    
    const svg = d3.select(svgContainer);
    svg.selectAll('*').remove();
    
    const paddedInput = applyPadding(input, padding);
    const paddedSize = paddedInput.length;
    const outputSize = output.length;
    const kernelSize = kernel.length;
    
    const inputGridWidth = paddedSize * cellSize;
    const kernelGridWidth = kernelSize * kernelCellSize;
    const outputGridWidth = outputSize * cellSize;
    
    const totalWidth = inputGridWidth + kernelGridWidth + outputGridWidth + 200;
    const height = Math.max(paddedSize * cellSize, outputSize * cellSize) + 150;
    
    svg.attr('viewBox', `0 0 ${totalWidth} ${height}`);
    
    const colorScale = featureMapColorScale();
    const kernelColorScale = d3.scaleDiverging<string>()
      .domain([-2, 0, 2])
      .interpolator(d3.interpolateRdBu);
    
    // Current step for animation
    const currentStep = steps[animationStep % steps.length] || { row: 0, col: 0, outputRow: 0, outputCol: 0 };
    
    // Input grid
    const inputX = 30;
    const inputY = 60;
    
    svg.append('text')
      .attr('x', inputX + inputGridWidth / 2)
      .attr('y', 30)
      .attr('text-anchor', 'middle')
      .attr('fill', 'var(--color-text-primary)')
      .attr('font-size', '14px')
      .attr('font-weight', '600')
      .text('Input' + (padding > 0 ? ' (padded)' : ''));
    
    paddedInput.forEach((row, i) => {
      row.forEach((val, j) => {
        const isPadding = i < padding || i >= paddedSize - padding || j < padding || j >= paddedSize - padding;
        const isInKernelWindow = 
          i >= currentStep.row && i < currentStep.row + kernelSize &&
          j >= currentStep.col && j < currentStep.col + kernelSize;
        
        svg.append('rect')
          .attr('x', inputX + j * cellSize)
          .attr('y', inputY + i * cellSize)
          .attr('width', cellSize - 1)
          .attr('height', cellSize - 1)
          .attr('rx', 3)
          .attr('fill', isPadding ? 'var(--color-bg-tertiary)' : colorScale(val))
          .attr('stroke', isInKernelWindow ? 'var(--color-accent-primary)' : 'transparent')
          .attr('stroke-width', isInKernelWindow ? 3 : 0)
          .attr('opacity', isPadding ? 0.5 : 1);
        
        if (cellSize >= 35) {
          svg.append('text')
            .attr('x', inputX + j * cellSize + cellSize / 2)
            .attr('y', inputY + i * cellSize + cellSize / 2 + 4)
            .attr('text-anchor', 'middle')
            .attr('fill', val > 0.5 ? '#1a1a25' : 'var(--color-text-primary)')
            .attr('font-size', '9px')
            .attr('font-family', 'var(--font-mono)')
            .text(val.toFixed(1));
        }
      });
    });
    
    // Kernel
    const kernelX = inputX + inputGridWidth + 40;
    const kernelY = inputY + (paddedSize * cellSize - kernelSize * kernelCellSize) / 2;
    
    svg.append('text')
      .attr('x', kernelX + kernelGridWidth / 2)
      .attr('y', 30)
      .attr('text-anchor', 'middle')
      .attr('fill', 'var(--color-text-primary)')
      .attr('font-size', '14px')
      .attr('font-weight', '600')
      .text('Kernel');
    
    kernel.forEach((row, i) => {
      row.forEach((val, j) => {
        svg.append('rect')
          .attr('x', kernelX + j * kernelCellSize)
          .attr('y', kernelY + i * kernelCellSize)
          .attr('width', kernelCellSize - 2)
          .attr('height', kernelCellSize - 2)
          .attr('rx', 4)
          .attr('fill', kernelColorScale(val))
          .attr('stroke', 'var(--color-accent-primary)')
          .attr('stroke-width', 2);
        
        svg.append('text')
          .attr('x', kernelX + j * kernelCellSize + kernelCellSize / 2)
          .attr('y', kernelY + i * kernelCellSize + kernelCellSize / 2 + 5)
          .attr('text-anchor', 'middle')
          .attr('fill', 'var(--color-text-primary)')
          .attr('font-size', '12px')
          .attr('font-family', 'var(--font-mono)')
          .attr('font-weight', '600')
          .text(val.toFixed(val % 1 === 0 ? 0 : 2));
      });
    });
    
    // Convolution symbol
    const symbolX = kernelX + kernelGridWidth + 25;
    const symbolY = inputY + (paddedSize * cellSize) / 2;
    
    svg.append('text')
      .attr('x', symbolX)
      .attr('y', symbolY)
      .attr('text-anchor', 'middle')
      .attr('fill', 'var(--color-accent-secondary)')
      .attr('font-size', '30px')
      .text('*');
    
    svg.append('text')
      .attr('x', symbolX)
      .attr('y', symbolY + 30)
      .attr('text-anchor', 'middle')
      .attr('fill', 'var(--color-text-muted)')
      .attr('font-size', '10px')
      .text('convolve');
    
    // Output grid
    const outputX = symbolX + 50;
    const outputY = inputY + (paddedSize * cellSize - outputSize * cellSize) / 2;
    
    svg.append('text')
      .attr('x', outputX + outputGridWidth / 2)
      .attr('y', 30)
      .attr('text-anchor', 'middle')
      .attr('fill', 'var(--color-text-primary)')
      .attr('font-size', '14px')
      .attr('font-weight', '600')
      .text('Output');
    
    output.forEach((row, i) => {
      row.forEach((val, j) => {
        const isCurrentOutput = i === currentStep.outputRow && j === currentStep.outputCol;
        
        svg.append('rect')
          .attr('x', outputX + j * cellSize)
          .attr('y', outputY + i * cellSize)
          .attr('width', cellSize - 1)
          .attr('height', cellSize - 1)
          .attr('rx', 3)
          .attr('fill', colorScale(val))
          .attr('stroke', isCurrentOutput ? 'var(--color-accent-tertiary)' : 'transparent')
          .attr('stroke-width', isCurrentOutput ? 3 : 0);
        
        if (cellSize >= 35) {
          svg.append('text')
            .attr('x', outputX + j * cellSize + cellSize / 2)
            .attr('y', outputY + i * cellSize + cellSize / 2 + 4)
            .attr('text-anchor', 'middle')
            .attr('fill', val > 0.5 ? '#1a1a25' : 'var(--color-text-primary)')
            .attr('font-size', '9px')
            .attr('font-family', 'var(--font-mono)')
            .text(val.toFixed(1));
        }
      });
    });
    
    // Step indicator
    svg.append('text')
      .attr('x', totalWidth / 2)
      .attr('y', height - 20)
      .attr('text-anchor', 'middle')
      .attr('fill', 'var(--color-text-secondary)')
      .attr('font-size', '12px')
      .text(`Step ${animationStep + 1} of ${steps.length}`);
  }
  
  function startAnimation() {
    if (isAnimating) return;
    isAnimating = true;
    animationStep = 0;
    
    const interval = setInterval(() => {
      animationStep = (animationStep + 1);
      drawVisualization();
      
      if (animationStep >= steps.length - 1) {
        clearInterval(interval);
        isAnimating = false;
      }
    }, animationSpeed);
  }
  
  function resetAnimation() {
    isAnimating = false;
    animationStep = 0;
    drawVisualization();
  }
  
  function nextStep() {
    animationStep = (animationStep + 1) % steps.length;
    drawVisualization();
  }
  
  function prevStep() {
    animationStep = (animationStep - 1 + steps.length) % steps.length;
    drawVisualization();
  }
  
  let prevKernelType = kernelType;
  let prevStride = stride;
  let prevPadding = padding;
  
  $effect(() => {
    if (kernelType !== prevKernelType) {
      prevKernelType = kernelType;
      kernel = KERNELS[kernelType];
      computeOutput();
    }
  });
  
  $effect(() => {
    if (stride !== prevStride || padding !== prevPadding) {
      prevStride = stride;
      prevPadding = padding;
      computeOutput();
    }
  });
</script>

<div class="convolution-viz">
  <div class="controls">
    <div class="control-group">
      <label>Kernel:</label>
      <select bind:value={kernelType}>
        <option value="identity">Identity</option>
        <option value="edgeDetect">Edge Detect</option>
        <option value="edgeHorizontal">Sobel H</option>
        <option value="edgeVertical">Sobel V</option>
        <option value="sharpen">Sharpen</option>
        <option value="blur">Blur</option>
        <option value="gaussianBlur">Gaussian</option>
        <option value="emboss">Emboss</option>
      </select>
    </div>
    
    <div class="control-group">
      <label>Stride:</label>
      <input type="range" min="1" max="3" bind:value={stride} />
      <span class="value">{stride}</span>
    </div>
    
    <div class="control-group">
      <label>Padding:</label>
      <input type="range" min="0" max="2" bind:value={padding} />
      <span class="value">{padding}</span>
    </div>
    
    <button class="btn btn-secondary" onclick={generateInput}>
      New Input
    </button>
  </div>
  
  <div class="animation-controls">
    <button class="btn btn-secondary" onclick={prevStep} disabled={isAnimating}>⏮ Prev</button>
    <button class="btn btn-primary" onclick={startAnimation} disabled={isAnimating}>
      ▶ Animate
    </button>
    <button class="btn btn-secondary" onclick={nextStep} disabled={isAnimating}>Next ⏭</button>
    <button class="btn btn-secondary" onclick={resetAnimation}>↺ Reset</button>
  </div>
  
  <div class="viz-container">
    <svg bind:this={svgContainer}></svg>
  </div>
  
  <div class="explanation glass-card">
    <h4>2D Convolution</h4>
    <p>
      The kernel slides over the input, computing element-wise products and summing them at each position.
    </p>
    <div class="params">
      <span><strong>Output size:</strong> {output.length}×{output[0]?.length || 0}</span>
      <span><strong>Formula:</strong> ⌊(n + 2p - k) / s⌋ + 1</span>
    </div>
  </div>
</div>

<style>
  .convolution-viz {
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
  }
  
  .control-group select {
    padding: var(--space-xs) var(--space-sm);
    background: var(--color-bg-secondary);
    border: 1px solid var(--glass-border);
    border-radius: var(--radius-sm);
    color: var(--color-text-primary);
    font-size: 0.9rem;
  }
  
  .control-group input[type="range"] {
    width: 80px;
  }
  
  .value {
    min-width: 25px;
    text-align: center;
    font-family: var(--font-mono);
    color: var(--color-accent-primary);
  }
  
  .animation-controls {
    display: flex;
    gap: var(--space-sm);
    justify-content: center;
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
  
  .params {
    display: flex;
    gap: var(--space-xl);
    font-size: 0.9rem;
    color: var(--color-text-secondary);
  }
  
  .params strong {
    color: var(--color-accent-cnn);
  }
</style>
