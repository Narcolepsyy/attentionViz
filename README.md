# NeuralViz ⚡

Interactive visualizations of **Transformer** and **CNN** architectures built with **Svelte** and **D3.js**.

![Svelte](https://img.shields.io/badge/Svelte-5-FF3E00?logo=svelte)
![D3.js](https://img.shields.io/badge/D3.js-7-F9A03C?logo=d3.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)

## Features

### Transformer Visualization
- **Self-Attention**: Interactive heatmap showing attention weights between tokens
- **Multi-Head Attention**: Adjustable head count (1-8) with clickable heads
- **Positional Encoding**: Heatmap & wave views with adjustable parameters
- **Architecture Diagram**: Interactive encoder-decoder diagram with hover tooltips

### CNN Visualization
- **Convolution**: Step-by-step animation with kernel selection (edge detect, sharpen, blur, etc.)
- **Pooling**: Max/Avg pooling toggle with hover-to-highlight input regions
- **Architecture**: 3D-style layer diagram showing Conv→Pool→Dense pipeline

## Tech Stack

- **Framework**: [SvelteKit](https://kit.svelte.dev/)
- **Visualization**: [D3.js](https://d3js.org/)
- **Icons**: [Lucide](https://lucide.dev/)
- **Styling**: Custom CSS with glassmorphism effects

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Project Structure

```
src/
├── lib/
│   ├── components/
│   │   ├── transformer/     # Transformer visualizations
│   │   │   ├── SelfAttention.svelte
│   │   │   ├── MultiHeadAttention.svelte
│   │   │   ├── PositionalEncoding.svelte
│   │   │   └── TransformerArchitecture.svelte
│   │   ├── cnn/             # CNN visualizations
│   │   │   ├── ConvolutionViz.svelte
│   │   │   ├── PoolingViz.svelte
│   │   │   └── CNNArchitecture.svelte
│   │   └── Navigation.svelte
│   ├── styles/
│   │   └── global.css       # Design system
│   └── utils/
│       ├── attention.ts     # Attention computations
│       ├── cnn.ts           # CNN operations
│       └── d3-helpers.ts    # D3 utilities
└── routes/
    ├── +page.svelte         # Home page
    ├── transformer/         # Transformer page
    └── cnn/                 # CNN page
```

## References

- [Attention Is All You Need](https://arxiv.org/abs/1706.03762) (Vaswani et al., 2017)
- [A Guide to Convolution Arithmetic](https://arxiv.org/abs/1603.07285)

## License

MIT
