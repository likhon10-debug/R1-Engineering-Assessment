import React, { useMemo, useState, useCallback } from 'react';
import { Row, Col, Card, Typography, Table, Segmented } from 'antd';
import {
  CheckCircleOutlined, ClockCircleOutlined, CloseCircleOutlined, DollarCircleOutlined,
} from '@ant-design/icons';
import Badge from '../components/Badge';
import { formatBDT, formatDate } from '../utils/helpers';

const { Text } = Typography;

const STATUS_FILTERS = ['All', 'Approved', 'Pending', 'Rejected'];

/* ── Static table columns (no component state referenced) ─── */
const PAYMENT_COLS = [
  {
    title: 'Payment ID', dataIndex: 'paymentId', key: 'id', width: 120,
    render: v => <Text style={{ fontWeight: 700, color: '#2563EB', fontFamily: 'ui-monospace, monospace', fontSize: 12 }}>{v}</Text>,
  },
  {
    title: 'Project', dataIndex: 'projectName', key: 'project',
    render: v => <Text style={{ fontSize: 13 }}>{v}</Text>,
  },
  {
    title: 'Requested By', dataIndex: 'requestedBy', key: 'by',
    render: v => <Text style={{ fontSize: 13 }}>{v}</Text>,
  },
  {
    title: 'Date', dataIndex: 'requestDate', key: 'date', width: 110,
    render: v => <Text style={{ fontSize: 12, color: '#6B7280' }}>{formatDate(v)}</Text>,
  },
  {
    title: 'Amount', dataIndex: 'amount', key: 'amount', width: 170,
    render: v => <Text style={{ fontWeight: 700, fontSize: 13 }}>{formatBDT(v)}</Text>,
  },
  {
    title: 'Status', dataIndex: ['approvalFlow', 'status'], key: 'status', width: 110,
    render: v => <Badge status={v} />,
  },
  {
    title: 'Approved By', dataIndex: ['approvalFlow', 'approvedBy'], key: 'approvedBy', width: 145,
    render: v => <Text style={{ fontSize: 12, color: '#6B7280' }}>{v || '—'}</Text>,
  },
];

const KPI_META = [
  { label: 'Total Requests', Icon: DollarCircleOutlined, color: '#2563EB', key: 'total'    },
  { label: 'Approved',        Icon: CheckCircleOutlined,  color: '#059669', key: 'approved' },
  { label: 'Pending',         Icon: ClockCircleOutlined,  color: '#D97706', key: 'pending'  },
  { label: 'Rejected',        Icon: CloseCircleOutlined,  color: '#EF4444', key: 'rejected' },
];

export default function PaymentsApprovals({ company }) {
  const [filter, setFilter]           = useState('All');
  const [expandedRows, setExpandedRows] = useState([]);

  const allPayments = useMemo(() =>
    company.projects.flatMap(p =>
      (p.payments || []).map(pay => ({ ...pay, projectName: p.name, projectId: p.projectId }))
    ).sort((a, b) => new Date(b.requestDate) - new Date(a.requestDate)),
    [company]
  );

  const kpi = useMemo(() => ({
    total:    allPayments.length,
    approved: allPayments.filter(p => p.approvalFlow.status === 'Approved').length,
    pending:  allPayments.filter(p => p.approvalFlow.status === 'Pending').length,
    rejected: allPayments.filter(p => p.approvalFlow.status === 'Rejected').length,
    totalAmt: allPayments.reduce((s, p) => s + p.amount, 0),
  }), [allPayments]);

  const filtered = useMemo(() =>
    filter === 'All' ? allPayments : allPayments.filter(p => p.approvalFlow.status === filter),
    [allPayments, filter]
  );

  const handleExpandChange = useCallback(keys => setExpandedRows(keys), []);

  return (
    <div className="page-container">

      {/* ── KPIs ── */}
      <Row gutter={[14, 14]} style={{ marginBottom: 16 }}>
        {KPI_META.map(({ label, Icon, color, key }) => (
          <Col xs={12} lg={6} key={key}>
            <Card style={{ borderTop: `3px solid ${color}` }} bodyStyle={{ padding: '18px 20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                <Text style={{ fontSize: 12, fontWeight: 600, color: '#6B7280' }}>{label}</Text>
                <div style={{ width: 34, height: 34, borderRadius: 8, background: `${color}12`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon style={{ fontSize: 16, color }} />
                </div>
              </div>
              <div style={{ fontSize: 28, fontWeight: 800, color, letterSpacing: '-0.02em', lineHeight: 1 }}>
                {kpi[key]}
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      {/* ── Total Volume Banner ── */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        flexWrap: 'wrap', gap: 12,
        background: '#fff', border: '1px solid #E5E7EB', borderLeft: '4px solid #2563EB',
        borderRadius: 10, padding: '16px 22px', marginBottom: 16,
      }}>
        <div>
          <Text style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#9CA3AF', display: 'block', marginBottom: 4 }}>
            Total Payment Volume
          </Text>
          <div style={{ fontSize: 26, fontWeight: 800, color: '#111827', letterSpacing: '-0.025em', lineHeight: 1 }}>{formatBDT(kpi.totalAmt)}</div>
        </div>
        <Text style={{ fontSize: 13, color: '#6B7280' }}>
          {kpi.total} payment request{kpi.total !== 1 ? 's' : ''}
        </Text>
      </div>

      {/* ── Records Table ── */}
      <Card
        title={<span style={{ fontWeight: 700, fontSize: 13, color: '#111827' }}>Payment Records</span>}
        extra={
          <Segmented
            options={STATUS_FILTERS}
            value={filter}
            onChange={setFilter}
            size="small"
          />
        }
      >
        <Table
          dataSource={filtered}
          columns={PAYMENT_COLS}
          rowKey="paymentId"
          pagination={{ pageSize: 10, showSizeChanger: false, showTotal: t => `${t} records` }}
          size="middle"
          scroll={{ x: 900 }}
          locale={{ emptyText: 'No payments found for this filter.' }}
          expandable={{
            expandedRowKeys: expandedRows,
            onExpandedRowsChange: handleExpandChange,
            expandedRowRender: record =>
              record.invoices?.length > 0 ? (
                <div style={{ padding: '8px 4px' }}>
                  <Text style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#9CA3AF', display: 'block', marginBottom: 8 }}>
                    Invoices ({record.invoices.length})
                  </Text>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                    {record.invoices.map(inv => (
                      <div key={inv.invoiceId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 14px', background: '#F9FAFB', borderRadius: 7, border: '1px solid #F3F4F6' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <Text style={{ fontWeight: 700, color: '#2563EB', fontFamily: 'ui-monospace, monospace', fontSize: 12 }}>{inv.invoiceId}</Text>
                          <Text style={{ fontSize: 13, color: '#374151' }}>{inv.vendor}</Text>
                        </span>
                        <Text style={{ fontWeight: 700, fontSize: 13 }}>{formatBDT(inv.amount)}</Text>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null,
            rowExpandable: record => (record.invoices?.length ?? 0) > 0,
          }}
        />
      </Card>

    </div>
  );
}
