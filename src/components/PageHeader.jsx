import React from 'react';
import { Typography, Space } from 'antd';

const { Title, Text } = Typography;

export default function PageHeader({ title, subtitle, eyebrow, extra }) {
  return (
    <div style={{ marginBottom: 24, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
      <div>
        {eyebrow && (
          <Text style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: '#94A3B8', display: 'block', marginBottom: 4 }}>
            {eyebrow}
          </Text>
        )}
        <Title level={2} style={{ margin: 0, fontSize: 24, fontFamily: 'Sora, sans-serif', fontWeight: 800 }}>{title}</Title>
        {subtitle && <Text type="secondary" style={{ fontSize: 14, marginTop: 4, display: 'block' }}>{subtitle}</Text>}
      </div>
      {extra && <Space>{extra}</Space>}
    </div>
  );
}
