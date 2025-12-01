// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest';

import React from 'react';

import { EVENT_RENDER_STATS } from './constants';
// Import after mock setup
import { decorators } from './preview';

// Hoist mock functions to ensure they're available before module import
const mocks = vi.hoisted(() => ({
  emit: vi.fn(),
}));

vi.mock('storybook/preview-api', () => ({
  addons: {
    getChannel: () => ({
      emit: mocks.emit,
    }),
  },
}));

describe('preview', () => {
  const withPerformanceMonitor = decorators[0];

  const createContext = (overrides = {}) =>
    ({
      id: 'test-story-id',
      ...overrides,
    }) as any;

  const MockStory = () => <div>Test Story</div>;

  it('exports a decorators array with one decorator', () => {
    expect(decorators).toHaveLength(1);
    expect(typeof decorators[0]).toBe('function');
  });

  it('wraps the story in a React Profiler', () => {
    const context = createContext();
    const result = withPerformanceMonitor(MockStory, context);

    // The result should be a Profiler element
    expect(React.isValidElement(result)).toBe(true);
    expect((result as React.ReactElement).type).toBe(React.Profiler);
  });

  it('passes the story id to the Profiler', () => {
    const context = createContext({ id: 'my-custom-story-id' });
    const result = withPerformanceMonitor(MockStory, context) as React.ReactElement;

    expect(result.props.id).toBe('my-custom-story-id');
  });

  it('renders the story as a child of the Profiler', () => {
    const context = createContext();
    const result = withPerformanceMonitor(MockStory, context) as React.ReactElement;

    // The Profiler's children should be the result of calling StoryFn()
    expect(result.props.children).toBeDefined();
  });

  it('has an onRender callback that emits EVENT_RENDER_STATS', () => {
    const context = createContext({ id: 'emit-test-story' });
    const result = withPerformanceMonitor(MockStory, context) as React.ReactElement;

    // Get the onRender callback from the Profiler props
    const onRender = result.props.onRender;
    expect(typeof onRender).toBe('function');

    // Call the onRender callback with mock Profiler data
    mocks.emit.mockClear();
    onRender('emit-test-story', 'mount', 42.5);

    expect(mocks.emit).toHaveBeenCalledWith(EVENT_RENDER_STATS, {
      storyId: 'emit-test-story',
      renderTime: 42.5,
      phase: 'mount',
    });
  });

  it('emits correct data for update phase', () => {
    const context = createContext({ id: 'update-test-story' });
    const result = withPerformanceMonitor(MockStory, context) as React.ReactElement;

    const onRender = result.props.onRender;
    mocks.emit.mockClear();
    onRender('update-test-story', 'update', 15.3);

    expect(mocks.emit).toHaveBeenCalledWith(EVENT_RENDER_STATS, {
      storyId: 'update-test-story',
      renderTime: 15.3,
      phase: 'update',
    });
  });
});
