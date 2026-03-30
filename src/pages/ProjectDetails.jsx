import React, { useState, useMemo, useCallback, memo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Row, Col, Card, Typography, Tag, Progress, Avatar,
  Table, Timeline, Alert, Button,
} from 'antd';
import {
  CalendarOutlined, WarningOutlined,
  CheckCircleFilled, ClockCircleOutlined,
  BuildOutlined, TeamOutlined, CarOutlined, FileTextOutlined, InboxOutlined,
} from '@ant-design/icons';
import Badge from '../components/Badge';
import { formatBDT, formatDate, budgetUtilizationPercent, getInitials } from '../utils/helpers';

/* Task row — memo so re-renders only when its own task prop changes */
const TaskItem = memo(function TaskItem({ task }) {
  const [open, setOpen] = useState(false);
  const isDone  = task.progress === 100;
  const lastLog = task.activityLogs?.slice(-1)[0];
  return (
    <div style={{ border: '1px solid #F3F4F6', borderRadius: 10, padding: '14px 16px', marginBottom: 10, background: '#FAFAFA' }}>
      <div style={{ display: 'flex', gap: 12 }}>
        <div style={{ paddingTop: 2, flexShrink: 0 }}>
          {isDone
            ? <CheckCircleFilled style={{ fontSize: 18, color: '#059669' }} />
            : <ClockCircleOutlined style={{ fontSize: 18, color: '#D1D5DB' }} />
          }
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 5 }}>
            <span style={{ fontFamily: 'ui-monospace, monospace', fontSize: 11, fontWeight: 700, background: '#EFF6FF', color: '#2563EB', padding: '2px 8px', borderRadius: 5 }}>{task.taskId}</span>
            <span style={{ fontSize: 14, fontWeight: 600, textDecoration: isDone ? 'line-through' : 'none', color: isDone ? '#9CA3AF' : '#111827' }}>{task.title}</span>
            <Badge status={task.priority} variant="priority" />
          </div>
          <Typography.Text style={{ fontSize: 12, color: '#9CA3AF', display: 'block', marginBottom: 8, fontWeight: 500 }}>
            {task.assignedTeam} · {task.progress}% Complete
          </Typography.Text>
          <Progress percent={task.progress} size="small" status={isDone ? 'success' : task.progress >= 90 ? 'exception' : 'normal'} />
          {task.subTasks?.length > 0 && (
            <>
              <Button size="small" type="link" style={{ paddingLeft: 0, marginTop: 8, fontSize: 12, fontWeight: 600 }} onClick={() => setOpen(o => !o)}>
                {open ? '▴ Hide' : '▾ Show'} subtasks ({task.subTasks.length})
              </Button>
              {open && (
                <div style={{ marginTop: 8, background: '#F9FAFB', borderRadius: 8, border: '1px solid #F3F4F6' }}>
                  {task.subTasks.map(st => (
                    <div key={st.subTaskId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 12px', borderBottom: '1px solid #F3F4F6' }}>
                      <Typography.Text style={{ fontSize: 13 }}>{st.title}</Typography.Text>
                      <Badge status={st.status} />
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
          {lastLog && (
            <Typography.Text style={{ fontSize: 12, color: '#6B7280', display: 'block', marginTop: 8, paddingTop: 8, borderTop: '1px dashed #F3F4F6' }}>
              Last update ({formatDate(lastLog.date)}): {lastLog.remark} — {lastLog.updatedBy}
            </Typography.Text>
          )}
        </div>
      </div>
    </div>
  );
});

const { Text } = Typography;

const SectionTitle = ({ children }) => (
  <span style={{ fontWeight: 700, fontSize: 14, letterSpacing: '-0.01em', color: '#111827' }}>{children}</span>
);

const CAT_COLOR = {
  Materials: '#2563EB',
  Labor:     '#D97706',
  Logistics: '#6B7280',
  Planning:  '#06B6D4',
};
const CAT_ICON = {
  Materials: BuildOutlined,
  Labor:     TeamOutlined,
  Logistics: CarOutlined,
  Planning:  FileTextOutlined,
};

const AVATAR_COLORS = ['#2563EB', '#D97706', '#059669', '#6B7280'];

export default function ProjectDetails({ company }) {
  const { id }    = useParams();
  const navigate  = useNavigate();
  const project      = useMemo(() => company.projects.find(p => p.projectId === id), [company, id]);
  const [openInv, setOpenInv] = useState({});
  const toggleInv    = useCallback(pid => setOpenInv(s => ({ ...s, [pid]: !s[pid] })), []);
  const goBack       = useCallback(() => navigate('/projects'), [navigate]);

  if (!project) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <Card style={{ textAlign: 'center', maxWidth: 420 }}>
          <div style={{ fontSize: 20, fontWeight: 700, marginBottom: 8, color: '#111827' }}>Project Not Found</div>
          <Text style={{ display: 'block', marginBottom: 20, color: '#6B7280' }}>No project exists with the ID "{id}".</Text>
          <Button type="primary" onClick={goBack}>← Back to Projects</Button>
        </Card>
      </div>
    );
  }

  const sortedTasks = [...project.tasks].sort((a, b) => {
    const rank = t => t.progress === 100 ? 2 : t.progress === 0 ? 1 : 0;
    return rank(a) - rank(b);
  });

  // Payment table columns
  const payColumns = [
    { title: 'ID',          dataIndex: 'paymentId',   key: 'id',     render: v => <Text strong style={{ color: '#2563EB', fontFamily: 'monospace' }}>{v}</Text> },
    { title: 'Requested By',dataIndex: 'requestedBy', key: 'by',     render: (v, r) => <><div style={{ fontWeight: 600 }}>{v}</div><Text type="secondary" style={{ fontSize: 12 }}>{formatDate(r.requestDate)}</Text></> },
    { title: 'Amount',      dataIndex: 'amount',       key: 'amount', render: v => <Text strong style={{ fontSize: 13 }}>{formatBDT(v)}</Text> },
    { title: 'Status',      dataIndex: ['approvalFlow', 'status'], key: 'status', render: v => <Badge status={v} /> },
    {
      title: 'Invoices', key: 'inv',
      render: (_, r) => r.invoices?.length > 0
        ? <Button size="small" type="link" onClick={() => toggleInv(r.paymentId)}>
            {r.invoices.length} inv {openInv[r.paymentId] ? '▴' : '▾'}
          </Button>
        : <Text type="secondary">—</Text>,
    },
  ];

  return (
    <div className="page-container">

      {/* ── Project Info Bar ── */}
      <div style={{
        background: '#fff', border: '1px solid #E5E7EB', borderRadius: 12,
        padding: '16px 20px', marginBottom: 18,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        flexWrap: 'wrap', gap: 14,
      }}>
        {/* Left: name + meta */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6, flexWrap: 'wrap' }}>
            <div style={{ fontSize: 18, fontWeight: 800, color: '#111827', letterSpacing: '-0.02em', lineHeight: 1.2 }}>{project.name}</div>
            <Badge status={project.status} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
            <Text style={{ fontWeight: 700, color: '#2563EB', fontSize: 11, fontFamily: 'ui-monospace, monospace' }}>{project.projectId}</Text>
            <Text style={{ fontSize: 12, color: '#6B7280' }}>
              <CalendarOutlined style={{ marginRight: 5, color: '#D1D5DB' }} />
              {formatDate(project.timeline.startDate)} — {formatDate(project.timeline.endDate)}
            </Text>
          </div>
        </div>
        {/* Right: manager */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Avatar size={34} style={{ background: 'linear-gradient(135deg,#2563EB,#4F46E5)', fontWeight: 700, fontSize: 12, flexShrink: 0 }}>
            {getInitials(project.manager.name)}
          </Avatar>
          <div>
            <div style={{ fontWeight: 600, fontSize: 13, color: '#111827', lineHeight: 1.3 }}>{project.manager.name}</div>
            <Text style={{ fontSize: 11, color: '#9CA3AF' }}>
              {project.manager.designation} · <a href={`mailto:${project.manager.email}`} style={{ color: '#2563EB' }}>{project.manager.email}</a>
            </Text>
          </div>
        </div>
      </div>

      {/* Two-column grid */}
      <Row gutter={[14, 14]}>
        {/* LEFT */}
        <Col xs={24} lg={16}>

          {/* ── Budget Utilization ── */}
          <Card
            title={<SectionTitle>Budget Utilization</SectionTitle>}
            extra={<><Text style={{ fontSize: 11, marginRight: 8, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#9CA3AF', fontWeight: 600 }}>Total</Text><Text style={{ color: '#2563EB', fontSize: 15, fontWeight: 700 }}>{formatBDT(project.budget.total)}</Text></>}
            style={{ marginBottom: 16 }}
          >
            <Row gutter={[12, 12]}>
              {project.budget.categories.map(cat => {
                const pct     = Math.round(budgetUtilizationPercent(cat.spent, cat.allocated));
                const color   = CAT_COLOR[cat.name] ?? '#6B7280';
                const CatIcon = CAT_ICON[cat.name]  ?? InboxOutlined;
                return (
                  <Col xs={24} sm={8} key={cat.name}>
                    <div style={{ border: `1px solid #F3F4F6`, borderLeft: `4px solid ${color}`, borderRadius: 10, padding: 16, background: '#FAFAFA' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                        <div style={{ width: 32, height: 32, borderRadius: 8, background: `${color}14`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <CatIcon style={{ fontSize: 16, color }} />
                        </div>
                        <Text style={{ color, fontSize: 16, fontWeight: 800, letterSpacing: '-0.02em' }}>{pct}%</Text>
                      </div>
                      <div style={{ fontWeight: 700, fontSize: 13, letterSpacing: '0.02em', color: '#111827', marginBottom: 2 }}>{cat.name}</div>
                      <Text style={{ fontSize: 11, color: '#9CA3AF', display: 'block', marginBottom: 10, fontWeight: 500 }}>
                        {formatBDT(cat.spent)} / {formatBDT(cat.allocated)}
                      </Text>
                      <Progress percent={Math.min(pct, 100)} size="small" showInfo={false} strokeColor={color} trailColor="#F3F4F6" />
                      {(cat.subCategories || []).length > 0 && (
                        <div style={{ borderTop: '1px solid #F3F4F6', marginTop: 12, paddingTop: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
                          {cat.subCategories.map(sub => {
                            const sp = Math.round(budgetUtilizationPercent(sub.spent, sub.allocated));
                            return (
                              <div key={sub.name}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                                  <Text style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', color: '#9CA3AF' }}>{sub.name}</Text>
                                  <Text style={{ fontSize: 11, fontWeight: 700, color: '#6B7280' }}>{sp}%</Text>
                                </div>
                                <Progress percent={Math.min(sp, 100)} size={[null, 4]} showInfo={false} strokeColor={color} trailColor="#F3F4F6" />
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </Col>
                );
              })}
            </Row>
          </Card>

          {/* ── Project Tasks ── */}
          <Card
            title={<SectionTitle>Project Tasks</SectionTitle>}
            extra={<Tag style={{ borderRadius: 20 }}>{project.tasks.length} total</Tag>}
            style={{ marginBottom: 16 }}
          >
            {sortedTasks.length === 0
              ? <Text style={{ color: '#9CA3AF' }}>No tasks assigned.</Text>
              : sortedTasks.map(task => <TaskItem key={task.taskId} task={task} />)
            }
          </Card>

          {/* ── Financial Approvals ── */}
          <Card
            title={<SectionTitle>Financial Approvals</SectionTitle>}
            extra={<Tag style={{ borderRadius: 20 }}>{project.payments.length} record{project.payments.length !== 1 ? 's' : ''}</Tag>}
          >
            {project.payments.length === 0
              ? <Text style={{ color: '#9CA3AF' }}>No payments recorded.</Text>
              : <>
                  <Table
                    dataSource={project.payments}
                    columns={payColumns}
                    rowKey="paymentId"
                    pagination={false}
                    size="small"
                  />
                  {project.payments.map(pay =>
                    openInv[pay.paymentId] && pay.invoices?.map(inv => (
                      <div key={inv.invoiceId} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 16px', background: '#F9FAFB', borderTop: '1px dashed #F3F4F6', fontSize: 13 }}>
                        <span><Text strong>{inv.invoiceId}</Text> — {inv.vendor}</span>
                        <Text strong>{formatBDT(inv.amount)}</Text>
                      </div>
                    ))
                  )}
                </>
            }
          </Card>
        </Col>

        {/* RIGHT */}
        <Col xs={24} lg={8}>

          {/* ── Deployment Team ── */}
          <Card title={<SectionTitle>Deployment Team</SectionTitle>} style={{ marginBottom: 16 }}>
            {project.teams.length === 0
              ? <Text style={{ color: '#9CA3AF' }}>No teams assigned.</Text>
              : project.teams.map((team, ti) => (
                <div key={team.teamId} style={{ marginBottom: 16 }}>
                  <Text style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#9CA3AF', display: 'block', marginBottom: 10 }}>
                    {team.name}
                  </Text>
                  {team.members.map((m, i) => (
                    <div key={m.name} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                      <Avatar size={32} style={{ background: AVATAR_COLORS[(ti * 3 + i) % AVATAR_COLORS.length], fontSize: 11, fontWeight: 700, letterSpacing: '0.02em' }}>
                        {getInitials(m.name)}
                      </Avatar>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 13, color: '#111827', lineHeight: 1.3 }}>{m.name}</div>
                        <Text style={{ fontSize: 11, color: '#9CA3AF', fontWeight: 500 }}>{m.role}</Text>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
          </Card>

          {/* ── Milestones ── */}
          <Card title={<SectionTitle>Project Milestones</SectionTitle>} style={{ marginBottom: 16 }}>
            {project.timeline.milestones.length === 0
              ? <Text style={{ color: '#9CA3AF' }}>No milestones defined.</Text>
              : <Timeline
                  items={project.timeline.milestones.map(ms => {
                    const isDone = ms.status === 'Completed';
                    return {
                      dot: isDone
                        ? <CheckCircleFilled style={{ color: '#059669', fontSize: 14 }} />
                        : <ClockCircleOutlined style={{ color: '#F59E0B', fontSize: 14 }} />,
                      color: isDone ? 'green' : 'orange',
                      children: (
                        <div>
                          <Text style={{ fontSize: 11, fontWeight: 700, color: '#2563EB', display: 'block', fontFamily: 'ui-monospace, monospace' }}>{ms.milestoneId}</Text>
                          <Text style={{ fontSize: 13, fontWeight: 600, color: '#111827', display: 'block' }}>{ms.title}</Text>
                          <Tag color={isDone ? 'success' : 'warning'} style={{ marginTop: 5, fontSize: 11, borderRadius: 20 }}>{ms.status}</Tag>
                        </div>
                      ),
                    };
                  })}
                />
            }
          </Card>

          {/* ── Risk Register ── */}
          <Card title={<SectionTitle>Risk Register</SectionTitle>}>
            {project.risks.length === 0
              ? <Text style={{ color: '#9CA3AF' }}>No risks recorded.</Text>
              : project.risks.map(r => {
                const alertType = r.severity === 'High' ? 'error' : r.severity === 'Medium' ? 'warning' : 'success';
                return (
                  <Alert
                    key={r.riskId}
                    type={alertType}
                    style={{ marginBottom: 10, borderRadius: 10 }}
                    message={
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Text style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                          {r.riskId} · {r.severity} Severity
                        </Text>
                        <WarningOutlined />
                      </div>
                    }
                    description={
                      <div>
                        <div style={{ fontWeight: 600, marginBottom: 6, fontSize: 13, color: '#374151' }}>{r.description}</div>
                        <div style={{ background: 'rgba(255,255,255,0.55)', borderRadius: 7, padding: '7px 10px' }}>
                          <Text style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: 3, color: '#6B7280' }}>
                            Mitigation
                          </Text>
                          <Text style={{ fontSize: 12 }}>{r.mitigation}</Text>
                        </div>
                      </div>
                    }
                    showIcon={false}
                  />
                );
              })}
          </Card>
        </Col>
      </Row>
    </div>
  );
}
