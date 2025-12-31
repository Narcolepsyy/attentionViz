// CNN utility functions

/**
 * Apply 2D convolution operation
 */
export function convolve2D(
    input: number[][],
    kernel: number[][],
    stride: number = 1,
    padding: number = 0
): number[][] {
    const paddedInput = applyPadding(input, padding);
    const inputH = paddedInput.length;
    const inputW = paddedInput[0]?.length || 0;
    const kernelH = kernel.length;
    const kernelW = kernel[0]?.length || 0;

    const outputH = Math.floor((inputH - kernelH) / stride) + 1;
    const outputW = Math.floor((inputW - kernelW) / stride) + 1;

    const output: number[][] = [];

    for (let i = 0; i < outputH; i++) {
        output[i] = [];
        for (let j = 0; j < outputW; j++) {
            let sum = 0;
            for (let ki = 0; ki < kernelH; ki++) {
                for (let kj = 0; kj < kernelW; kj++) {
                    const row = i * stride + ki;
                    const col = j * stride + kj;
                    sum += (paddedInput[row]?.[col] || 0) * (kernel[ki]?.[kj] || 0);
                }
            }
            output[i][j] = sum;
        }
    }

    return output;
}

/**
 * Apply padding to input
 */
export function applyPadding(input: number[][], padding: number): number[][] {
    if (padding === 0) return input;

    const h = input.length;
    const w = input[0]?.length || 0;
    const newH = h + 2 * padding;
    const newW = w + 2 * padding;

    const padded: number[][] = [];

    for (let i = 0; i < newH; i++) {
        padded[i] = [];
        for (let j = 0; j < newW; j++) {
            if (i < padding || i >= h + padding || j < padding || j >= w + padding) {
                padded[i][j] = 0;
            } else {
                padded[i][j] = input[i - padding]?.[j - padding] || 0;
            }
        }
    }

    return padded;
}

/**
 * Max pooling operation
 */
export function maxPool2D(
    input: number[][],
    poolSize: number = 2,
    stride: number = 2
): number[][] {
    const inputH = input.length;
    const inputW = input[0]?.length || 0;

    const outputH = Math.floor((inputH - poolSize) / stride) + 1;
    const outputW = Math.floor((inputW - poolSize) / stride) + 1;

    const output: number[][] = [];

    for (let i = 0; i < outputH; i++) {
        output[i] = [];
        for (let j = 0; j < outputW; j++) {
            let maxVal = -Infinity;
            for (let pi = 0; pi < poolSize; pi++) {
                for (let pj = 0; pj < poolSize; pj++) {
                    const row = i * stride + pi;
                    const col = j * stride + pj;
                    maxVal = Math.max(maxVal, input[row]?.[col] || 0);
                }
            }
            output[i][j] = maxVal;
        }
    }

    return output;
}

/**
 * Average pooling operation
 */
export function avgPool2D(
    input: number[][],
    poolSize: number = 2,
    stride: number = 2
): number[][] {
    const inputH = input.length;
    const inputW = input[0]?.length || 0;

    const outputH = Math.floor((inputH - poolSize) / stride) + 1;
    const outputW = Math.floor((inputW - poolSize) / stride) + 1;

    const output: number[][] = [];

    for (let i = 0; i < outputH; i++) {
        output[i] = [];
        for (let j = 0; j < outputW; j++) {
            let sum = 0;
            for (let pi = 0; pi < poolSize; pi++) {
                for (let pj = 0; pj < poolSize; pj++) {
                    const row = i * stride + pi;
                    const col = j * stride + pj;
                    sum += input[row]?.[col] || 0;
                }
            }
            output[i][j] = sum / (poolSize * poolSize);
        }
    }

    return output;
}

/**
 * Apply ReLU activation
 */
export function relu(input: number[][]): number[][] {
    return input.map(row => row.map(val => Math.max(0, val)));
}

/**
 * Sample filter kernels
 */
export const KERNELS = {
    identity: [
        [0, 0, 0],
        [0, 1, 0],
        [0, 0, 0]
    ],
    edgeDetect: [
        [-1, -1, -1],
        [-1, 8, -1],
        [-1, -1, -1]
    ],
    edgeHorizontal: [
        [-1, -2, -1],
        [0, 0, 0],
        [1, 2, 1]
    ],
    edgeVertical: [
        [-1, 0, 1],
        [-2, 0, 2],
        [-1, 0, 1]
    ],
    sharpen: [
        [0, -1, 0],
        [-1, 5, -1],
        [0, -1, 0]
    ],
    blur: [
        [1 / 9, 1 / 9, 1 / 9],
        [1 / 9, 1 / 9, 1 / 9],
        [1 / 9, 1 / 9, 1 / 9]
    ],
    gaussianBlur: [
        [1 / 16, 2 / 16, 1 / 16],
        [2 / 16, 4 / 16, 2 / 16],
        [1 / 16, 2 / 16, 1 / 16]
    ],
    emboss: [
        [-2, -1, 0],
        [-1, 1, 1],
        [0, 1, 2]
    ]
};

/**
 * Generate sample input image (simple pattern)
 */
export function generateSampleInput(size: number = 8): number[][] {
    const input: number[][] = [];

    for (let i = 0; i < size; i++) {
        input[i] = [];
        for (let j = 0; j < size; j++) {
            // Create a pattern with diagonal lines and gradients
            const diagonal = (i + j) % 4 < 2 ? 1 : 0;
            const gradient = (i + j) / (2 * size);
            input[i][j] = diagonal * 0.7 + gradient * 0.3;
        }
    }

    return input;
}

/**
 * Normalize values to 0-1 range
 */
export function normalize(input: number[][]): number[][] {
    let minVal = Infinity;
    let maxVal = -Infinity;

    for (const row of input) {
        for (const val of row) {
            minVal = Math.min(minVal, val);
            maxVal = Math.max(maxVal, val);
        }
    }

    const range = maxVal - minVal || 1;

    return input.map(row => row.map(val => (val - minVal) / range));
}

/**
 * Get convolution step info for animation
 */
export function getConvolutionSteps(
    inputH: number,
    inputW: number,
    kernelH: number,
    kernelW: number,
    stride: number = 1,
    padding: number = 0
): { row: number; col: number; outputRow: number; outputCol: number }[] {
    const paddedH = inputH + 2 * padding;
    const paddedW = inputW + 2 * padding;

    const outputH = Math.floor((paddedH - kernelH) / stride) + 1;
    const outputW = Math.floor((paddedW - kernelW) / stride) + 1;

    const steps: { row: number; col: number; outputRow: number; outputCol: number }[] = [];

    for (let i = 0; i < outputH; i++) {
        for (let j = 0; j < outputW; j++) {
            steps.push({
                row: i * stride,
                col: j * stride,
                outputRow: i,
                outputCol: j
            });
        }
    }

    return steps;
}
