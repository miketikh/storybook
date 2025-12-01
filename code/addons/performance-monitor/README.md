# Storybook Performance Monitor Addon

The @storybook/addon-performance-monitor displays real-time render timing for stories in the Storybook toolbar.

## Features

- **⚡ Green** (≤50ms) - Fast render
- **⚡ Orange** (50-100ms) - Medium render
- **⚡ Red** (>100ms) - Slow render

Uses React's built-in `<Profiler>` component to measure actual render duration, providing accurate timing that includes synchronous blocking code.

## Getting Started

### Add the addon to an existing Storybook

```bash
npx storybook add @storybook/addon-performance-monitor
```

### Manual installation

1. Install the addon:

```bash
npm install @storybook/addon-performance-monitor --save-dev
```

2. Add to your `.storybook/main.ts`:

```typescript
export default {
  addons: ['@storybook/addon-performance-monitor'],
};
```

3. Add to your `.storybook/preview.ts`:

```typescript
import performanceMonitor from '@storybook/addon-performance-monitor';

export default {
  addons: [performanceMonitor()],
};
```

## Usage

Once installed, you'll see a ⚡ icon in the toolbar displaying the render time of the current story. The color indicates performance:

| Color  | Render Time | Meaning                        |
| ------ | ----------- | ------------------------------ |
| Green  | ≤ 50ms      | Fast - optimal performance     |
| Orange | 50-100ms    | Medium - may need optimization |
| Red    | > 100ms     | Slow - consider optimizing     |

Learn more about Storybook at [storybook.js.org](https://storybook.js.org/?ref=readme).
