import React, { useMemo, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Row, Col, Card, Typography, Progress, Avatar, Segmented, Input, Space } from 'antd';
import { SearchOutlined, CalendarOutlined, ArrowRightOutlined } from '@ant-design/icons';
import Badge from '../components/Badge';
import { formatBDT, formatDate, budgetUtilizationPercent, getInitials } from '../utils/helpers';

const { Text } = Typography;

const STATUS_FILTERS = ['All', 'In Progress', 'Planning', 'Completed', 'On Hold'];

const STATUS_COLOR = {
  'In Progress': '#2563EB',
  'Planning':    '#D97706',
  'Completed':   '#059669',
  'On Hold':     '#6B7280',
};

export default function ProjectList({ company }) {
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const handleSearch = useCallback(e => setSearch(e.target.value), []);

  const filtered = useMemo(() => {
    let list = company.projects;
    if (filter !== 'All') list = list.filter(p => p.status === filter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(p =>
        p.name.toLowerCase().includes(q) || p.projectId.toLowerCase().includes(q)
      );
    }
    return list;
  }, [company.projects, filter, search]);

  return (
    <div className="page-container">

      {/* ── Toolbar ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 20 }}>
        <Space wrap>
          <Segmented options={STATUS_FILTERS} value={filter} onChange={setFilter} />
        </Space>
        <Input
          placeholder="Search by name or ID"
          prefix={<SearchOutlined style={{ color: '#D1D5DB' }} />}
          value={search}
          onChange={handleSearch}
          style={{ width: 230 }}
          allowClear
        />
      </div>

      {/* ── Result count ── */}
      <Text style={{ fontSize: 12, color: '#9CA3AF', fontWeight: 500, display: 'block', marginBottom: 14 }}>
        {filtered.length} project{filtered.length !== 1 ? 's' : ''} shown
      </Text>

      {/* ── Grid ── */}
      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 0' }}>
          <Text style={{ color: '#9CA3AF', fontSize: 14 }}>No projects match the current filter.</Text>
        </div>
      ) : (
        <Row gutter={[14, 14]}>
          {filtered.map(p => {
            const pct   = Math.round(budgetUtilizationPercent(p.budget.spent, p.budget.total));
            const color = STATUS_COLOR[p.status] ?? '#6B7280';
            const isOver = pct >= 90;
            return (
              <Col xs={24} md={12} xl={8} key={p.projectId}>
                <Card
                  hoverable
                  style={{ borderTop: `3px solid ${color}`, height: '100%' }}
                  bodyStyle={{ display: 'flex', flexDirection: 'column', height: '100%', padding: 20 }}
                >
                  {/* ── Header ── */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14, gap: 8 }}>
                    <div style={{ minWidth: 0 }}>
                      <Text style={{ fontSize: 10, fontWeight: 700, color, textTransform: 'uppercase', letterSpacing: '0.07em', display: 'block', marginBottom: 4, fontFamily: 'ui-monospace, monospace' }}>
                        {p.projectId}
                      </Text>
                      <div style={{ fontSize: 15, fontWeight: 700, color: '#111827', letterSpacing: '-0.01em', lineHeight: 1.35 }}>
                        {p.name}
                      </div>
                    </div>
                    <Badge status={p.status} />
                  </div>

                  {/* ── Manager ── */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px', background: '#F9FAFB', borderRadius: 8, border: '1px solid #F3F4F6', marginBottom: 12 }}>
                    <Avatar size={30} style={{ background: color, fontSize: 11, fontWeight: 700, flexShrink: 0 }}>
                      {getInitials(p.manager.name)}
                    </Avatar>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: '#111827', lineHeight: 1.3 }}>{p.manager.name}</div>
                      <div style={{ fontSize: 11, color: '#9CA3AF' }}>{p.manager.designation}</div>
                    </div>
                  </div>

                  {/* ── Dates ── */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#6B7280', marginBottom: 14, fontWeight: 500 }}>
                    <CalendarOutlined style={{ color: '#D1D5DB', fontSize: 12 }} />
                    <span>{formatDate(p.timeline.startDate)} — {formatDate(p.timeline.endDate)}</span>
                  </div>

                  {/* ── Budget ── */}
                  <div style={{ marginBottom: 4 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <Text style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: '#9CA3AF' }}>Budget</Text>
                      <Text style={{ fontSize: 11, color: '#6B7280', fontWeight: 500 }}>{formatBDT(p.budget.spent)} / {formatBDT(p.budget.total)}</Text>
                    </div>
                    <Progress
                      percent={Math.min(pct, 100)}
                      size="small"
                      showInfo={false}
                      strokeColor={isOver ? '#EF4444' : color}
                      trailColor="#F3F4F6"
                    />
                    <Text style={{ fontSize: 11, color: isOver ? '#EF4444' : '#9CA3AF', marginTop: 3, display: 'block', fontWeight: isOver ? 600 : 400 }}>
                      {pct}% utilized{isOver ? ' — over threshold' : ''}
                    </Text>
                  </div>

                  {/* ── Footer ── */}
                  <div style={{ marginTop: 'auto', paddingTop: 12, borderTop: '1px solid #F3F4F6', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text style={{ fontSize: 12, color: '#9CA3AF' }}>
                      {p.timeline.milestones.length} milestone{p.timeline.milestones.length !== 1 ? 's' : ''}
                    </Text>
                    <Link to={`/projects/${p.projectId}`} style={{ fontWeight: 700, fontSize: 12, color: '#2563EB', display: 'flex', alignItems: 'center', gap: 4 }}>
                      View Details <ArrowRightOutlined style={{ fontSize: 10 }} />
                    </Link>
                  </div>
                </Card>
              </Col>
            );
          })}
        </Row>
      )}
    </div>
  );
}
