import React, { Profiler } from 'react';

import type { DecoratorFunction } from 'storybook/internal/types';

import { addons } from 'storybook/preview-api';

import { EVENT_RENDER_STATS, type RenderStats } from './constants';

const channel = addons.getChannel();

/**
 * Decorator that measures actual React render time using the Profiler API.
 *
 * The Profiler's `actualDuration` measures the time React spent rendering the component tree,
 * including any synchronous blocking code.
 */
const withPerformanceMonitor: DecoratorFunction<any> = (StoryFn, context) => {
  const handleRender = (id: string, phase: 'mount' | 'update', actualDuration: number) => {
    const stats: RenderStats = {
      storyId: context.id,
      renderTime: actualDuration,
      phase,
    };
    channel.emit(EVENT_RENDER_STATS, stats);
  };

  return (
    <Profiler id={context.id} onRender={handleRender}>
      {StoryFn()}
    </Profiler>
  );
};

// Export named annotations for definePreviewAddon
export const decorators = [withPerformanceMonitor];
