import React from 'react';
import { Card, Statistic } from 'antd';

export default function StatCard({ label, value, subtext, icon, accentColor }) {
  return (
    <Card
      size="small"
      style={{ borderTop: `3px solid ${accentColor || '#2563EB'}` }}
      bodyStyle={{ padding: '16px 20px' }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
        <Statistic
          title={<span style={{ fontWeight: 600, fontSize: 13, color: '#475569' }}>{label}</span>}
          value={value}
          valueStyle={{ fontFamily: 'Sora, sans-serif', fontSize: 22, fontWeight: 700, color: '#0F172A' }}
        />
        {icon && <span style={{ fontSize: 26, opacity: 0.7 }}>{icon}</span>}
      </div>
      {subtext && <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 4 }}>{subtext}</div>}
    </Card>
  );
}
