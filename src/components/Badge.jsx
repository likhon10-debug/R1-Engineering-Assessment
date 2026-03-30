import React, { memo } from 'react';

const STATUS_MAP = {
  'In Progress': { bg: '#EFF6FF', color: '#1D4ED8', border: '#BFDBFE' },
  'Planning':    { bg: '#FFFBEB', color: '#B45309', border: '#FDE68A' },
  'Completed':   { bg: '#ECFDF5', color: '#065F46', border: '#A7F3D0' },
  'On Hold':     { bg: '#F9FAFB', color: '#4B5563', border: '#E5E7EB' },
  'Approved':    { bg: '#ECFDF5', color: '#065F46', border: '#A7F3D0' },
  'Pending':     { bg: '#FFFBEB', color: '#B45309', border: '#FDE68A' },
  'Rejected':    { bg: '#FEF2F2', color: '#991B1B', border: '#FECACA' },
  'High':        { bg: '#FEF2F2', color: '#991B1B', border: '#FECACA' },
  'Medium':      { bg: '#FFFBEB', color: '#92400E', border: '#FDE68A' },
  'Low':         { bg: '#F0FDF4', color: '#14532D', border: '#BBF7D0' },
  'Not Started': { bg: '#F9FAFB', color: '#4B5563', border: '#E5E7EB' },
};

const BADGE_STYLE = {
  display: 'inline-flex',
  alignItems: 'center',
  padding: '2px 10px',
  borderRadius: 20,
  fontSize: 11,
  fontWeight: 600,
  lineHeight: 1.6,
  whiteSpace: 'nowrap',
  letterSpacing: '0.01em',
};

const Badge = memo(function Badge({ status }) {
  const s = STATUS_MAP[status] ?? { bg: '#F3F4F6', color: '#374151', border: '#E5E7EB' };
  return (
    <span style={{ ...BADGE_STYLE, background: s.bg, color: s.color, border: `1px solid ${s.border}` }}>
      {status}
    </span>
  );
});

export default Badge;
