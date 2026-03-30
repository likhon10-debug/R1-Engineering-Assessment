import React, { useMemo, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Row, Col, Card, Typography, Progress, Avatar, Select, Badge as AntBadge } from 'antd';
import { CheckCircleFilled, ClockCircleOutlined, MinusCircleOutlined } from '@ant-design/icons';
import Badge from '../components/Badge';
import { getInitials, truncate } from '../utils/helpers';

const { Text } = Typography;

const AVATAR_COLORS = ['#2563EB', '#D97706', '#059669', '#6B7280', '#7C3AED', '#0891B2'];

const COL_META = [
  { key: 'notStarted', label: 'Not Started', color: '#6B7280', bg: '#F9FAFB', border: '#E5E7EB', dot: <MinusCircleOutlined style={{ color: '#9CA3AF' }} />,  filter: t => t.progress === 0 },
  { key: 'inProgress', label: 'In Progress',  color: '#2563EB', bg: '#EFF6FF', border: '#DBEAFE', dot: <ClockCircleOutlined  style={{ color: '#2563EB' }} />,  filter: t => t.progress > 0 && t.progress < 100 },
  { key: 'completed',  label: 'Completed',    color: '#059669', bg: '#ECFDF5', border: '#A7F3D0', dot: <CheckCircleFilled    style={{ color: '#059669' }} />,  filter: t => t.progress === 100 },
];

function flatTasks(projects) {
  return projects.flatMap(p => p.tasks.map(t => ({ ...t, projectId: p.projectId, projectName: p.name })));
}

function uniqueMembers(projects) {
  const seen = new Map();
  projects.forEach(p =>
    p.teams.forEach(team =>
      team.members.forEach(m => {
        const k = m.name.trim().toLowerCase();
        if (!seen.has(k)) seen.set(k, { ...m, projectName: p.name, projectId: p.projectId });
      })
    )
  );
  return [...seen.values()];
}

const SH = ({ children }) => (
  <span style={{ fontWeight: 700, fontSize: 13, color: '#111827', letterSpacing: '-0.01em' }}>{children}</span>
);

export default function TasksTeam({ company }) {
  const [priority, setPriority] = useState('All');
  const handlePriority = useCallback(v => setPriority(v), []);
  const allTasks = useMemo(() => flatTasks(company.projects),     [company]);
  const members  = useMemo(() => uniqueMembers(company.projects), [company]);

  const filtered = useMemo(() =>
    priority === 'All' ? allTasks : allTasks.filter(t => t.priority === priority),
    [allTasks, priority]
  );

  const summary = useMemo(() => ({
    total:      allTasks.length,
    completed:  allTasks.filter(t => t.progress === 100).length,
    inProgress: allTasks.filter(t => t.progress > 0 && t.progress < 100).length,
    notStarted: allTasks.filter(t => t.progress === 0).length,
  }), [allTasks]);

  const buckets = useMemo(() => ({
    notStarted: filtered.filter(t => t.progress === 0),
    inProgress: filtered.filter(t => t.progress > 0 && t.progress < 100),
    completed:  filtered.filter(t => t.progress === 100),
  }), [filtered]);

  const BARS = useMemo(() => [
    { label: 'Not Started', value: summary.notStarted, color: '#6B7280', trail: '#F3F4F6' },
    { label: 'In Progress',  value: summary.inProgress, color: '#2563EB', trail: '#DBEAFE' },
    { label: 'Completed',    value: summary.completed,  color: '#059669', trail: '#D1FAE5' },
  ], [summary]);

  return (
    <div className="page-container">

      {/* ── Task Status Overview ── */}
      <Card
        title={<SH>Task Status Overview</SH>}
        extra={<Text style={{ fontSize: 12, color: '#9CA3AF' }}>{summary.total} tasks total</Text>}
        style={{ marginBottom: 16 }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {BARS.map(({ label, value, color, trail }) => {
            const pct = summary.total > 0 ? Math.round((value / summary.total) * 100) : 0;
            return (
              <div key={label}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ width: 7, height: 7, borderRadius: '50%', background: color, display: 'inline-block', flexShrink: 0 }} />
                    <Text style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>{label}</Text>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Text style={{ fontSize: 18, fontWeight: 800, color, letterSpacing: '-0.02em', lineHeight: 1 }}>{value}</Text>
                    <Text style={{ fontSize: 11, color: '#9CA3AF', fontWeight: 500, minWidth: 32, textAlign: 'right' }}>{pct}%</Text>
                  </div>
                </div>
                <Progress percent={pct} showInfo={false} strokeColor={color} trailColor={trail} strokeWidth={8} />
              </div>
            );
          })}
        </div>
      </Card>

      {/* ── Priority filter row ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
        <Text style={{ fontSize: 12, color: '#9CA3AF', fontWeight: 500 }}>
          {filtered.length} task{filtered.length !== 1 ? 's' : ''}
        </Text>
        <Select
          value={priority}
          onChange={handlePriority}
          style={{ width: 170 }}
          options={[
            { value: 'All',    label: 'All Priorities' },
            { value: 'High',   label: 'High' },
            { value: 'Medium', label: 'Medium' },
            { value: 'Low',    label: 'Low' },
          ]}
        />
      </div>

      {/* ── Kanban Board ── */}
      <Row gutter={[14, 14]} style={{ marginBottom: 24 }}>
        {COL_META.map(({ key, label, color, bg, border, dot }) => {
          const tasks = buckets[key];
          return (
            <Col xs={24} md={8} key={key}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8, padding: '0 2px' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  {dot}
                  <Text style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color }}>{label}</Text>
                </span>
                <AntBadge count={tasks.length} style={{ backgroundColor: color }} />
              </div>

              <div style={{ background: bg, border: `1px solid ${border}`, borderRadius: 10, padding: 8, minHeight: 160, display: 'flex', flexDirection: 'column', gap: 7 }}>
                {tasks.length === 0 ? (
                  <Text style={{ fontSize: 12, color: '#9CA3AF', textAlign: 'center', display: 'block', marginTop: 28 }}>No tasks</Text>
                ) : (
                  tasks.map(t => (
                    <div key={`${t.projectId}-${t.taskId}`} style={{
                      background: '#fff', borderRadius: 8, padding: '11px 13px',
                      boxShadow: '0 1px 2px rgba(0,0,0,0.05)', border: '1px solid #F3F4F6',
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
                        <span style={{ fontFamily: 'ui-monospace, monospace', fontSize: 10, fontWeight: 700, color: '#2563EB', background: '#EFF6FF', padding: '2px 7px', borderRadius: 4 }}>{t.taskId}</span>
                        <Badge status={t.priority} variant="priority" />
                      </div>
                      <Text style={{ fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 4, color: t.progress === 100 ? '#9CA3AF' : '#111827', textDecoration: t.progress === 100 ? 'line-through' : 'none', lineHeight: 1.35 }}>
                        {t.title}
                      </Text>
                      <Text style={{ fontSize: 11, color: '#9CA3AF', display: 'block', marginBottom: 7, fontWeight: 500 }}>
                        <Link to={`/projects/${t.projectId}`} style={{ color: '#2563EB', fontWeight: 600 }}>{t.projectName}</Link>
                        {' · '}{t.assignedTeam}
                      </Text>
                      <Progress percent={t.progress} size="small" status={t.progress === 100 ? 'success' : 'normal'} strokeColor={color} />
                      {t.subTasks?.length > 0 && (
                        <Text style={{ fontSize: 11, color: '#9CA3AF', marginTop: 4, display: 'block' }}>
                          {t.subTasks.length} subtask{t.subTasks.length !== 1 ? 's' : ''}
                        </Text>
                      )}
                      {t.activityLogs?.length > 0 && (
                        <Text style={{ fontSize: 11, color: '#9CA3AF', marginTop: 3, display: 'block', lineHeight: 1.4 }}>
                          {truncate(t.activityLogs.at(-1).remark, 65)}
                        </Text>
                      )}
                    </div>
                  ))
                )}
              </div>
            </Col>
          );
        })}
      </Row>

      {/* ── Team Directory ── */}
      <Card
        title={<SH>Team Directory</SH>}
        extra={<Text style={{ fontSize: 12, color: '#9CA3AF' }}>{members.length} members</Text>}
      >
        <Row gutter={[10, 10]}>
          {members.map((m, i) => (
            <Col xs={24} sm={12} md={8} lg={6} key={m.name}>
              <div style={{ background: '#F9FAFB', border: '1px solid #F3F4F6', borderRadius: 10, padding: '16px 14px', textAlign: 'center' }}>
                <Avatar size={42} style={{ background: AVATAR_COLORS[i % AVATAR_COLORS.length], fontWeight: 700, fontSize: 14, marginBottom: 10 }}>
                  {getInitials(m.name)}
                </Avatar>
                <div style={{ fontWeight: 700, fontSize: 13, color: '#111827', marginBottom: 2, lineHeight: 1.3 }}>{m.name}</div>
                <Text style={{ fontSize: 12, fontWeight: 600, color: '#2563EB', display: 'block', marginBottom: 2 }}>{m.role}</Text>
                <Text style={{ fontSize: 11, color: '#9CA3AF' }}>{m.projectName}</Text>
              </div>
            </Col>
          ))}
        </Row>
      </Card>

    </div>
  );
}
