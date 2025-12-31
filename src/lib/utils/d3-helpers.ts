// D3 helper utilities
import * as d3 from 'd3';

/**
 * Create a color scale for heatmaps
 */
export function createHeatmapScale(
    domain: [number, number] = [0, 1],
    colors: string[] = ['#1a1a25', '#8b5cf6', '#06b6d4']
): d3.ScaleLinear<string, string> {
    return d3.scaleLinear<string>()
        .domain(colors.length === 3
            ? [domain[0], (domain[0] + domain[1]) / 2, domain[1]]
            : d3.range(colors.length).map(i => domain[0] + (domain[1] - domain[0]) * i / (colors.length - 1))
        )
        .range(colors as any)
        .interpolate(d3.interpolateRgb as any);
}

/**
 * Create attention heatmap color scale
 */
export function attentionColorScale(): d3.ScaleSequential<string> {
    return d3.scaleSequential()
        .domain([0, 1])
        .interpolator(d3.interpolateViridis);
}

/**
 * Create CNN feature map color scale
 */
export function featureMapColorScale(): d3.ScaleSequential<string> {
    return d3.scaleSequential()
        .domain([0, 1])
        .interpolator(d3.interpolatePlasma);
}

/**
 * Create diverging color scale (for weights that can be negative)
 */
export function divergingColorScale(
    domain: [number, number] = [-1, 1]
): d3.ScaleDiverging<string> {
    return d3.scaleDiverging<string>()
        .domain([domain[0], 0, domain[1]])
        .interpolator(d3.interpolateRdBu);
}

/**
 * Animate path drawing
 */
export function animatePath(
    path: d3.Selection<SVGPathElement, unknown, null, undefined>,
    duration: number = 1000
): void {
    const totalLength = path.node()?.getTotalLength() || 0;

    path
        .attr('stroke-dasharray', `${totalLength} ${totalLength}`)
        .attr('stroke-dashoffset', totalLength)
        .transition()
        .duration(duration)
        .ease(d3.easeQuadInOut)
        .attr('stroke-dashoffset', 0);
}

/**
 * Create smooth transition configuration
 */
export function smoothTransition(
    selection: d3.Selection<any, any, any, any>,
    duration: number = 500
): d3.Transition<any, any, any, any> {
    return selection.transition()
        .duration(duration)
        .ease(d3.easeCubicInOut);
}

/**
 * Create tooltip
 */
export function createTooltip(
    container: HTMLElement
): {
    show: (content: string, x: number, y: number) => void;
    hide: () => void;
    element: HTMLDivElement;
} {
    const tooltip = document.createElement('div');
    tooltip.className = 'tooltip';
    container.appendChild(tooltip);

    return {
        show: (content: string, x: number, y: number) => {
            tooltip.innerHTML = content;
            tooltip.style.left = `${x + 10}px`;
            tooltip.style.top = `${y - 10}px`;
            tooltip.classList.add('visible');
        },
        hide: () => {
            tooltip.classList.remove('visible');
        },
        element: tooltip
    };
}

/**
 * Draw matrix as grid
 */
export function drawMatrixGrid(
    svg: d3.Selection<SVGSVGElement, unknown, null, undefined>,
    matrix: number[][],
    x: number,
    y: number,
    cellSize: number,
    colorScale: (val: number) => string,
    showValues: boolean = true
): d3.Selection<SVGGElement, unknown, null, undefined> {
    const g = svg.append('g')
        .attr('transform', `translate(${x}, ${y})`);

    const rows = matrix.length;
    const cols = matrix[0]?.length || 0;

    // Draw cells
    for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
            const value = matrix[i]?.[j] || 0;

            g.append('rect')
                .attr('x', j * cellSize)
                .attr('y', i * cellSize)
                .attr('width', cellSize - 1)
                .attr('height', cellSize - 1)
                .attr('rx', 2)
                .attr('fill', colorScale(value))
                .attr('class', 'matrix-cell')
                .attr('data-row', i)
                .attr('data-col', j)
                .attr('data-value', value.toFixed(3));

            if (showValues && cellSize >= 30) {
                g.append('text')
                    .attr('x', j * cellSize + cellSize / 2)
                    .attr('y', i * cellSize + cellSize / 2)
                    .attr('text-anchor', 'middle')
                    .attr('dominant-baseline', 'middle')
                    .attr('fill', value > 0.5 ? '#1a1a25' : '#f1f5f9')
                    .attr('font-size', cellSize > 40 ? '10px' : '8px')
                    .attr('font-family', 'var(--font-mono)')
                    .text(value.toFixed(2));
            }
        }
    }

    return g;
}

/**
 * Draw connection lines between nodes
 */
export function drawConnections(
    svg: d3.Selection<SVGSVGElement, unknown, null, undefined>,
    from: { x: number; y: number }[],
    to: { x: number; y: number }[],
    weights: number[][] | null = null,
    colorScale: ((val: number) => string) | null = null
): d3.Selection<SVGGElement, unknown, null, undefined> {
    const g = svg.append('g').attr('class', 'connections');

    from.forEach((fromNode, i) => {
        to.forEach((toNode, j) => {
            const weight = weights?.[i]?.[j] ?? 0.5;
            const color = colorScale ? colorScale(weight) : 'rgba(139, 92, 246, 0.3)';

            g.append('line')
                .attr('x1', fromNode.x)
                .attr('y1', fromNode.y)
                .attr('x2', toNode.x)
                .attr('y2', toNode.y)
                .attr('stroke', color)
                .attr('stroke-width', Math.max(0.5, weight * 3))
                .attr('opacity', 0.6);
        });
    });

    return g;
}

/**
 * Draw neural network layer
 */
export function drawLayer(
    svg: d3.Selection<SVGSVGElement, unknown, null, undefined>,
    x: number,
    y: number,
    nodes: number,
    nodeRadius: number,
    spacing: number,
    color: string = '#8b5cf6'
): { x: number; y: number }[] {
    const positions: { x: number; y: number }[] = [];
    const totalHeight = (nodes - 1) * spacing;
    const startY = y - totalHeight / 2;

    for (let i = 0; i < nodes; i++) {
        const nodeY = startY + i * spacing;
        positions.push({ x, y: nodeY });

        svg.append('circle')
            .attr('cx', x)
            .attr('cy', nodeY)
            .attr('r', nodeRadius)
            .attr('fill', color)
            .attr('class', 'layer-node');
    }

    return positions;
}

/**
 * Create animated data flow indicator
 */
export function createDataFlowAnimation(
    svg: d3.Selection<SVGSVGElement, unknown, null, undefined>,
    path: string,
    duration: number = 2000
): d3.Selection<SVGCircleElement, unknown, null, undefined> {
    const pathElement = svg.append('path')
        .attr('d', path)
        .attr('fill', 'none')
        .attr('stroke', 'none');

    const marker = svg.append('circle')
        .attr('r', 4)
        .attr('fill', '#06b6d4')
        .attr('class', 'data-flow-marker');

    function animate() {
        marker
            .transition()
            .duration(duration)
            .ease(d3.easeLinear)
            .attrTween('transform', () => {
                const pathNode = pathElement.node();
                if (!pathNode) return () => '';
                const length = pathNode.getTotalLength();
                return (t: number) => {
                    const point = pathNode.getPointAtLength(t * length);
                    return `translate(${point.x}, ${point.y})`;
                };
            })
            .on('end', animate);
    }

    animate();
    return marker;
}
