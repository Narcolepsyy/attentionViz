// Attention mechanism utility functions

/**
 * Compute attention scores using Q, K, V matrices
 */
export function computeAttention(
    queries: number[][],
    keys: number[][],
    values: number[][],
    scale: boolean = true
): { scores: number[][], attended: number[][] } {
    const dk = keys[0]?.length || 1;
    const scaleFactor = scale ? Math.sqrt(dk) : 1;

    // Compute Q * K^T
    const rawScores = matMul(queries, transpose(keys));

    // Scale
    const scaledScores = rawScores.map(row =>
        row.map(val => val / scaleFactor)
    );

    // Apply softmax per row
    const scores = scaledScores.map(row => softmax(row));

    // Multiply by V
    const attended = matMul(scores, values);

    return { scores, attended };
}

/**
 * Softmax function
 */
export function softmax(arr: number[]): number[] {
    const maxVal = Math.max(...arr);
    const expArr = arr.map(x => Math.exp(x - maxVal));
    const sumExp = expArr.reduce((a, b) => a + b, 0);
    return expArr.map(x => x / sumExp);
}

/**
 * Matrix multiplication
 */
export function matMul(a: number[][], b: number[][]): number[][] {
    const rowsA = a.length;
    const colsA = a[0]?.length || 0;
    const colsB = b[0]?.length || 0;

    const result: number[][] = [];

    for (let i = 0; i < rowsA; i++) {
        result[i] = [];
        for (let j = 0; j < colsB; j++) {
            let sum = 0;
            for (let k = 0; k < colsA; k++) {
                sum += (a[i]?.[k] || 0) * (b[k]?.[j] || 0);
            }
            result[i][j] = sum;
        }
    }

    return result;
}

/**
 * Transpose a matrix
 */
export function transpose(matrix: number[][]): number[][] {
    if (matrix.length === 0) return [];
    const rows = matrix.length;
    const cols = matrix[0]?.length || 0;

    const result: number[][] = [];
    for (let j = 0; j < cols; j++) {
        result[j] = [];
        for (let i = 0; i < rows; i++) {
            result[j][i] = matrix[i]?.[j] || 0;
        }
    }

    return result;
}

/**
 * Generate positional encoding
 */
export function positionalEncoding(position: number, dModel: number): number[] {
    const encoding: number[] = [];

    for (let i = 0; i < dModel; i++) {
        const divTerm = Math.pow(10000, (2 * Math.floor(i / 2)) / dModel);
        if (i % 2 === 0) {
            encoding.push(Math.sin(position / divTerm));
        } else {
            encoding.push(Math.cos(position / divTerm));
        }
    }

    return encoding;
}

/**
 * Generate full positional encoding matrix
 */
export function positionalEncodingMatrix(maxLen: number, dModel: number): number[][] {
    const matrix: number[][] = [];
    for (let pos = 0; pos < maxLen; pos++) {
        matrix.push(positionalEncoding(pos, dModel));
    }
    return matrix;
}

/**
 * Create sample embeddings for visualization
 */
export function createSampleEmbeddings(tokens: string[], dim: number): number[][] {
    // Generate pseudo-random embeddings based on token hash
    return tokens.map(token => {
        const hash = simpleHash(token);
        const embedding: number[] = [];
        for (let i = 0; i < dim; i++) {
            const seed = hash * (i + 1);
            embedding.push(Math.sin(seed) * 0.5 + Math.cos(seed * 1.7) * 0.3);
        }
        return embedding;
    });
}

/**
 * Simple string hash
 */
function simpleHash(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return Math.abs(hash);
}

/**
 * Split into multi-head attention
 */
export function splitHeads(
    tensor: number[][],
    numHeads: number
): number[][][] {
    const seqLen = tensor.length;
    const dModel = tensor[0]?.length || 0;
    const headDim = Math.floor(dModel / numHeads);

    const heads: number[][][] = [];

    for (let h = 0; h < numHeads; h++) {
        const head: number[][] = [];
        for (let i = 0; i < seqLen; i++) {
            const start = h * headDim;
            const end = start + headDim;
            head.push(tensor[i]?.slice(start, end) || []);
        }
        heads.push(head);
    }

    return heads;
}
