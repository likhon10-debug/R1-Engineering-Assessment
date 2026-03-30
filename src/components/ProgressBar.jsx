import React from 'react';
import { Progress } from 'antd';

export default function ProgressBar({ value = 0 }) {
  const raw  = Math.round(value);
  const disp = Math.min(raw, 100);
  const status = raw >= 100 ? 'success' : raw >= 90 ? 'exception' : 'normal';
  return (
    <Progress
      percent={disp}
      size="small"
      status={status}
      format={pct => `${raw}%`}
      strokeColor={raw >= 90 && raw < 100 ? '#D97706' : undefined}
    />
  );
}
