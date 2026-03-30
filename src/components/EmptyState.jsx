import React from 'react';
import { Empty } from 'antd';

export default function EmptyState({ message, icon }) {
  return (
    <Empty
      image={Empty.PRESENTED_IMAGE_SIMPLE}
      description={<span style={{ color: '#94A3B8', fontSize: 13 }}>{message}</span>}
      style={{ margin: '24px 0' }}
    />
  );
}
