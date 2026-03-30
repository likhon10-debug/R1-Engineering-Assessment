import React, { useMemo, memo } from 'react';
import { Row, Col, Card, Progress, Typography, Table } from 'antd';
import {
  FolderOutlined, DollarOutlined, BarChartOutlined, ClockCircleOutlined,
} from '@ant-design/icons';
import Badge from '../components/Badge';
import { formatBDT, formatDate, formatPercent, budgetUtilizationPercent } from '../utils/helpers';

const { Text } = Typography;

const SH = memo(({ children }) => (
  <span style={{ fontWeight: 700, fontSize: 13, color: '#111827', letterSpacing: '-0.01em' }}>{children}</span>
));

/* ── Static column definitions (no component state referenced) ── */
const MILESTONE_COLS = [
  {
    dataIndex: 'title', key: 'title',
    render: (v, r) => (
      <div>
        <div style={{ fontWeight: 600, fontSize: 13, color: '#111827', lineHeight: 1.35 }}>{v}</div>
        <Text style={{ fontSize: 12, color: '#9CA3AF' }}>{r.projectName}</Text>
      </div>
    ),
  },
  {
    dataIndex: 'status', key: 'status',
    render: v => <Badge status={v} />,
    width: 120, align: 'right',
  },
];

const PAYMENT_COLS = [
  {
    dataIndex: 'paymentId', key: 'id',
    render: (v, r) => (
      <div>
        <div style={{ fontWeight: 700, color: '#2563EB', fontSize: 12, fontFamily: 'ui-monospace, monospace' }}>{v}</div>
        <Text style={{ fontSize: 12, color: '#9CA3AF' }}>{r.projectName}</Text>
      </div>
    ),
  },
  {
    dataIndex: 'requestDate', key: 'date',
    render: v => <Text style={{ fontSize: 12, color: '#6B7280' }}>{formatDate(v)}</Text>,
    width: 105,
  },
  {
    dataIndex: 'amount', key: 'amount',
    render: v => <Text style={{ fontWeight: 700, fontSize: 13 }}>{formatBDT(v)}</Text>,
    width: 165,
  },
  {
    dataIndex: ['approvalFlow', 'status'], key: 'status',
    render: v => <Badge status={v} />,
    width: 105, align: 'right',
  },
];

/* ── Static KPI icon/color/label config ── */
const KPI_CONFIG = [
  { Icon: FolderOutlined,      color: '#2563EB', label: 'Total Projects'   },
  { Icon: DollarOutlined,      color: '#059669', label: 'Total Budget'     },
  { Icon: BarChartOutlined,    color: '#D97706', label: 'Total Spent'      },
  { Icon: ClockCircleOutlined, color: '#EF4444', label: 'Pending Approvals' },
];

const STATUS_META = [
  { key: 'In Progress', color: '#2563EB', bg: '#EFF6FF', border: '#BFDBFE' },
  { key: 'Planning',    color: '#D97706', bg: '#FFFBEB', border: '#FDE68A' },
  { key: 'Completed',   color: '#059669', bg: '#ECFDF5', border: '#A7F3D0' },
  { key: 'On Hold',     color: '#6B7280', bg: '#F9FAFB', border: '#E5E7EB' },
];

export default function Dashboard({ company }) {
  const { projects } = company;

  const m = useMemo(() => {
    const totalBudget  = projects.reduce((s, p) => s + p.budget.total, 0);
    const totalSpent   = projects.reduce((s, p) => s + p.budget.spent, 0);
    const statusCounts = { 'In Progress': 0, Planning: 0, Completed: 0, 'On Hold': 0 };
    projects.forEach(p => { if (statusCounts[p.status] != null) statusCounts[p.status]++; });

    const allPayments = projects.flatMap(p =>
      (p.payments || []).map(pay => ({ ...pay, projectName: p.name }))
    );
    const pending = allPayments.filter(pay => pay.approvalFlow.status !== 'Approved').length;

    const milestones = projects
      .flatMap(p => p.timeline.milestones.map(ms => ({ ...ms, projectName: p.name })))
      .sort((a, b) => (a.status === 'Completed' ? 1 : 0) - (b.status === 'Completed' ? 1 : 0))
      .slice(0, 6);

    const recentPayments = projects
      .filter(p => p.payments?.length > 0)
      .map(p => ({ ...p.payments[p.payments.length - 1], projectName: p.name, projectId: p.projectId }))
      .sort((a, b) => new Date(b.requestDate) - new Date(a.requestDate));

    const spentPct = Math.min(100, Math.round(budgetUtilizationPercent(totalSpent, totalBudget)));
    return { totalBudget, totalSpent, statusCounts, pending, milestones, recentPayments, spentPct };
  }, [projects]);

  const { totalBudget, totalSpent, statusCounts, pending, milestones, recentPayments, spentPct } = m;

  const KPI_ITEMS = useMemo(() => [
    { ...KPI_CONFIG[0], value: String(projects.length), sub: `${statusCounts['In Progress']} in progress`         },
    { ...KPI_CONFIG[1], value: formatBDT(totalBudget),  sub: 'Across all projects'                                 },
    { ...KPI_CONFIG[2], value: formatBDT(totalSpent),   sub: `${formatPercent(totalSpent, totalBudget)} of budget` },
    { ...KPI_CONFIG[3], value: String(pending),         sub: 'Awaiting action'                                     },
  ], [projects.length, statusCounts, totalBudget, totalSpent, pending]);

  return (
    <div className="page-container">

      {/* ── KPI Row ── */}
      <Row gutter={[14, 14]} style={{ marginBottom: 16 }}>
        {KPI_ITEMS.map(({ Icon, color, label, value, sub }) => (
          <Col xs={24} sm={12} xl={6} key={label}>
            <Card style={{ borderTop: `3px solid ${color}` }} bodyStyle={{ padding: '18px 20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                <Text style={{ fontSize: 12, fontWeight: 600, color: '#6B7280' }}>{label}</Text>
                <div style={{ width: 34, height: 34, borderRadius: 8, background: `${color}12`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon style={{ fontSize: 16, color }} />
                </div>
              </div>
              <div style={{ fontSize: 22, fontWeight: 800, color: '#111827', letterSpacing: '-0.02em', lineHeight: 1.2, marginBottom: 5, wordBreak: 'break-word' }}>
                {value}
              </div>
              <Text style={{ fontSize: 11, color: '#9CA3AF' }}>{sub}</Text>
            </Card>
          </Col>
        ))}
      </Row>

      {/* ── Budget + Status ── */}
      <Row gutter={[14, 14]} style={{ marginBottom: 16 }}>
        <Col xs={24} lg={15}>
          <Card
            title={<SH>Budget Utilization</SH>}
            extra={<Text style={{ fontSize: 12, fontWeight: 600, color: '#2563EB' }}>{formatPercent(totalSpent, totalBudget)} spent</Text>}
          >
            <Progress
              percent={spentPct}
              strokeColor={spentPct >= 90
                ? { '0%': '#F59E0B', '100%': '#EF4444' }
                : { '0%': '#3B82F6', '100%': '#2563EB' }
              }
              status={spentPct >= 100 ? 'exception' : 'normal'}
              strokeWidth={10}
              style={{ marginBottom: 22 }}
            />
            <Row gutter={16}>
              {[
                { label: 'Spent',            value: formatBDT(totalSpent),                            color: '#2563EB' },
                { label: 'Remaining',        value: formatBDT(Math.max(0, totalBudget - totalSpent)), color: '#059669' },
                { label: 'Total Allocation', value: formatBDT(totalBudget),                           color: '#111827' },
              ].map(({ label, value, color }) => (
                <Col span={8} key={label}>
                  <Text style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: '#9CA3AF', display: 'block', marginBottom: 4 }}>{label}</Text>
                  <Text style={{ fontSize: 15, fontWeight: 700, color }}>{value}</Text>
                </Col>
              ))}
            </Row>
          </Card>
        </Col>

        <Col xs={24} lg={9}>
          <Card title={<SH>Project Status</SH>} style={{ height: '100%' }}>
            <Row gutter={[10, 10]}>
              {STATUS_META.map(({ key, color, bg, border }) => (
                <Col span={12} key={key}>
                  <div style={{ background: bg, border: `1px solid ${border}`, borderRadius: 10, padding: '14px 16px' }}>
                    <div style={{ fontSize: 28, fontWeight: 800, color, lineHeight: 1, letterSpacing: '-0.02em' }}>{statusCounts[key]}</div>
                    <div style={{ fontSize: 11, color: '#6B7280', marginTop: 5, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 5 }}>
                      <span style={{ width: 6, height: 6, borderRadius: '50%', background: color, display: 'inline-block', flexShrink: 0 }} />
                      {key}
                    </div>
                  </div>
                </Col>
              ))}
            </Row>
          </Card>
        </Col>
      </Row>

      {/* ── Milestones + Payments ── */}
      <Row gutter={[14, 14]}>
        <Col xs={24} lg={12}>
          <Card title={<SH>Milestones</SH>} extra={<Text style={{ fontSize: 12, color: '#9CA3AF' }}>{milestones.length} shown</Text>}>
            <Table
              dataSource={milestones}
              columns={MILESTONE_COLS}
              rowKey="milestoneId"
              pagination={false}
              size="small"
              showHeader={false}
              locale={{ emptyText: 'No milestones yet.' }}
            />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title={<SH>Recent Payments</SH>}>
            <Table
              dataSource={recentPayments}
              columns={PAYMENT_COLS}
              rowKey="paymentId"
              pagination={false}
              size="small"
              showHeader={false}
              locale={{ emptyText: 'No payments recorded yet.' }}
            />
          </Card>
        </Col>
      </Row>

    </div>
  );
}
