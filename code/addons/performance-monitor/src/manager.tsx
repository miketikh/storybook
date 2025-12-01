import React, { useState } from 'react';

import { IconButton } from 'storybook/internal/components';

import { addons, types, useChannel } from 'storybook/manager-api';

import { ADDON_ID, EVENT_RENDER_STATS, type RenderStats, TOOL_ID } from './constants';
import { getColor, getTooltip } from './utils';

function PerformanceTool() {
  const [renderTime, setRenderTime] = useState<number | null>(null);

  useChannel({
    [EVENT_RENDER_STATS]: (stats: RenderStats) => {
      setRenderTime(stats.renderTime);
    },
  });

  const tooltip = getTooltip(renderTime);

  return (
    <IconButton
      title={tooltip}
      aria-label={tooltip}
      style={{
        color: getColor(renderTime),
        fontFamily: 'monospace',
        fontSize: '12px',
        fontWeight: 'bold',
      }}
    >
      ⚡ {renderTime !== null ? `${renderTime.toFixed(0)}ms` : '--'}
    </IconButton>
  );
}

addons.register(ADDON_ID, () => {
  addons.add(TOOL_ID, {
    type: types.TOOL,
    title: 'Performance Monitor',
    render: () => <PerformanceTool />,
  });
});
