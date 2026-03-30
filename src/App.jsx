import React, { useState, lazy, Suspense, memo } from 'react';
import { BrowserRouter, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import { ConfigProvider, Layout, Menu, theme, Avatar, Tooltip, Typography, Skeleton } from 'antd';
import {
  DashboardOutlined, ProjectOutlined, TeamOutlined, DollarOutlined,
  MenuFoldOutlined, MenuUnfoldOutlined, BuildOutlined, RightOutlined,
} from '@ant-design/icons';
import data from './data/data';
import './styles/global.css';

/* ── Lazy-loaded pages (each becomes a separate JS chunk) ───── */
const Dashboard         = lazy(() => import('./pages/Dashboard'));
const ProjectList       = lazy(() => import('./pages/ProjectList'));
const ProjectDetails    = lazy(() => import('./pages/ProjectDetails'));
const TasksTeam         = lazy(() => import('./pages/TasksTeam'));
const PaymentsApprovals = lazy(() => import('./pages/PaymentsApprovals'));

/* ── Page loading fallback ──────────────────────────────────── */
const PageLoader = () => (
  <div style={{ padding: '8px 0', display: 'flex', flexDirection: 'column', gap: 12 }}>
    <Skeleton.Input active style={{ width: 220, height: 20 }} />
    <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
      {[1, 2, 3, 4].map(i => (
        <Skeleton.Input key={i} active style={{ width: '23%', height: 90, borderRadius: 10 }} />
      ))}
    </div>
    <Skeleton active paragraph={{ rows: 6 }} style={{ marginTop: 8 }} />
  </div>
);

const { Sider, Content, Header } = Layout;
const { Text } = Typography;

const NAV_ITEMS = [
  { key: '/',         icon: <DashboardOutlined />, label: 'Dashboard'            },
  { key: '/projects', icon: <ProjectOutlined  />, label: 'Projects'              },
  { key: '/tasks',    icon: <TeamOutlined     />, label: 'Tasks & Team'          },
  { key: '/payments', icon: <DollarOutlined   />, label: 'Payments & Approvals'  },
];

/* ── Top Header Bar ──────────────────────────────────────────── */
const TopBar = memo(function TopBar({ company }) {
  const location = useLocation();
  const navigate = useNavigate();

  const today = new Date().toLocaleDateString('en-GB', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
  });

  const getMeta = (pathname) => {
    if (pathname === '/') return { title: 'Dashboard', parent: null };
    if (pathname.startsWith('/projects/')) {
      const id      = pathname.split('/')[2];
      const project = company.projects.find(p => p.projectId === id);
      return { title: project?.name ?? 'Project Details', parent: { label: 'Projects', path: '/projects' } };
    }
    if (pathname.startsWith('/projects')) return { title: 'Projects', parent: null };
    if (pathname.startsWith('/tasks'))    return { title: 'Tasks & Team', parent: null };
    if (pathname.startsWith('/payments')) return { title: 'Payments & Approvals', parent: null };
    return { title: 'Dashboard', parent: null };
  };

  const { title, parent } = getMeta(location.pathname);

  return (
    <Header style={{
      background:    '#FFFFFF',
      height:        56,
      lineHeight:    '56px',
      padding:       '0 28px',
      borderBottom:  '1px solid #F3F4F6',
      position:      'sticky',
      top:           0,
      zIndex:        150,
      display:       'flex',
      alignItems:    'center',
      justifyContent:'space-between',
      flexShrink:    0,
    }}>
      {/* Left — breadcrumb + title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        {parent ? (
          <>
            <span
              onClick={() => navigate(parent.path)}
              style={{ fontSize: 13, fontWeight: 500, color: '#9CA3AF', cursor: 'pointer', userSelect: 'none', transition: 'color 0.15s' }}
              onMouseEnter={e => { e.currentTarget.style.color = '#2563EB'; }}
              onMouseLeave={e => { e.currentTarget.style.color = '#9CA3AF'; }}
            >
              {parent.label}
            </span>
            <RightOutlined style={{ fontSize: 10, color: '#D1D5DB' }} />
          </>
        ) : null}
        <span style={{ fontSize: 15, fontWeight: 700, color: '#111827', letterSpacing: '-0.01em' }}>{title}</span>
      </div>

      {/* Right — date */}
      <Text style={{ fontSize: 12, color: '#9CA3AF', fontWeight: 500 }}>{today}</Text>
    </Header>
  );
});

/* ── Sidebar ─────────────────────────────────────────────────── */
const AppSidebar = memo(function AppSidebar({ collapsed, onToggle }) {
  const location = useLocation();
  const navigate = useNavigate();

  const activeKey = NAV_ITEMS.find(n => n.key !== '/' && location.pathname.startsWith(n.key))?.key
    ?? (location.pathname === '/' ? '/' : '/');

  return (
    <Sider
      collapsed={collapsed}
      trigger={null}
      width={240}
      collapsedWidth={68}
      style={{
        background:     '#0F172A',
        position:       'fixed',
        height:         '100vh',
        left: 0, top: 0, bottom: 0,
        zIndex:         200,
        display:        'flex',
        flexDirection:  'column',
        boxShadow:      '1px 0 0 rgba(255,255,255,0.04)',
      }}
    >
      {/* ── Brand ── */}
      <div style={{
        height:        64,
        display:       'flex',
        alignItems:    'center',
        gap:           10,
        padding:       collapsed ? '0 17px' : '0 18px',
        borderBottom:  '1px solid rgba(255,255,255,0.06)',
        flexShrink:    0,
        overflow:      'hidden',
      }}>
        <div style={{
          width: 32, height: 32, borderRadius: 8,
          background: 'linear-gradient(135deg, #F59E0B 0%, #EF4444 100%)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0, boxShadow: '0 2px 6px rgba(245,158,11,0.30)',
        }}>
          <BuildOutlined style={{ color: '#fff', fontSize: 16 }} />
        </div>
        {!collapsed && (
          <div style={{ overflow: 'hidden' }}>
            <div style={{ color: '#F1F5F9', fontWeight: 700, fontSize: 13, letterSpacing: '-0.01em', whiteSpace: 'nowrap', lineHeight: 1.25 }}>
              ABC Construction
            </div>
            <div style={{ color: '#475569', fontSize: 10, fontWeight: 600, letterSpacing: '0.07em', textTransform: 'uppercase', marginTop: 1 }}>
              ERP Platform
            </div>
          </div>
        )}
      </div>

      {/* ── Navigation ── */}
      <div style={{ flex: 1, paddingTop: 6, overflow: 'hidden' }}>
        <Menu
          mode="inline"
          selectedKeys={[activeKey]}
          onClick={({ key }) => navigate(key)}
          inlineCollapsed={collapsed}
          theme="dark"
          style={{ background: 'transparent', border: 'none' }}
          items={NAV_ITEMS.map(item => ({
            ...item,
            label: collapsed
              ? <Tooltip title={item.label} placement="right">{item.label}</Tooltip>
              : item.label,
          }))}
        />
      </div>

      {/* ── Collapse toggle ── */}
      <div
        onClick={onToggle}
        style={{
          height:         42,
          display:        'flex',
          alignItems:     'center',
          justifyContent: collapsed ? 'center' : 'space-between',
          padding:        collapsed ? 0 : '0 18px',
          cursor:         'pointer',
          color:          '#4B5563',
          borderTop:      '1px solid rgba(255,255,255,0.06)',
          flexShrink:     0,
          transition:     'color 0.15s',
          userSelect:     'none',
        }}
        onMouseEnter={e => { e.currentTarget.style.color = '#9CA3AF'; }}
        onMouseLeave={e => { e.currentTarget.style.color = '#4B5563'; }}
      >
        {!collapsed && <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>Collapse</span>}
        {collapsed
          ? <MenuUnfoldOutlined style={{ fontSize: 14 }} />
          : <MenuFoldOutlined   style={{ fontSize: 14 }} />
        }
      </div>

      {/* ── User ── */}
      <div style={{
        height:         58,
        display:        'flex',
        alignItems:     'center',
        gap:            10,
        padding:        collapsed ? '0 18px' : '0 16px',
        borderTop:      '1px solid rgba(255,255,255,0.06)',
        overflow:       'hidden',
        flexShrink:     0,
        justifyContent: collapsed ? 'center' : 'flex-start',
      }}>
        <Avatar size={30} style={{ background: 'linear-gradient(135deg,#3B82F6,#6366F1)', fontSize: 11, fontWeight: 700, flexShrink: 0 }}>
          AC
        </Avatar>
        {!collapsed && (
          <div style={{ overflow: 'hidden' }}>
            <div style={{ color: '#E2E8F0', fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap', lineHeight: 1.35 }}>Admin User</div>
            <div style={{ color: '#4B5563', fontSize: 11 }}>Project Admin</div>
          </div>
        )}
      </div>
    </Sider>
  );
});

/* ── App Shell ───────────────────────────────────────────────── */
function AppShell() {
  const [collapsed, setCollapsed] = useState(false);
  const company = data.company;
  const siderW  = collapsed ? 68 : 240;

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <AppSidebar collapsed={collapsed} onToggle={() => setCollapsed(c => !c)} />
      <Layout style={{
        marginLeft: siderW,
        transition: 'margin-left 0.22s cubic-bezier(0.4,0,0.2,1)',
        background: '#F7F9FC',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
      }}>
        <TopBar company={company} />
        <Content style={{ padding: '24px 28px', flex: 1 }}>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/"             element={<Dashboard         company={company} />} />
              <Route path="/projects"     element={<ProjectList       company={company} />} />
              <Route path="/projects/:id" element={<ProjectDetails    company={company} />} />
              <Route path="/tasks"        element={<TasksTeam         company={company} />} />
              <Route path="/payments"     element={<PaymentsApprovals company={company} />} />
            </Routes>
          </Suspense>
        </Content>
      </Layout>
    </Layout>
  );
}

/* ── Root ────────────────────────────────────────────────────── */
export default function App() {
  return (
    <ConfigProvider
      theme={{
        algorithm: theme.defaultAlgorithm,
        token: {
          colorPrimary:          '#2563EB',
          colorSuccess:          '#10B981',
          colorWarning:          '#F59E0B',
          colorError:            '#EF4444',
          colorInfo:             '#06B6D4',
          borderRadius:          8,
          borderRadiusLG:        12,
          borderRadiusSM:        6,
          borderRadiusXS:        4,
          fontFamily:            "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
          fontSize:              14,
          fontSizeLG:            15,
          lineHeight:            1.6,
          colorBgContainer:      '#FFFFFF',
          colorBgLayout:         '#F7F9FC',
          colorBorder:           '#E5E7EB',
          colorBorderSecondary:  '#F3F4F6',
          colorText:             '#111827',
          colorTextSecondary:    '#6B7280',
          colorTextTertiary:     '#9CA3AF',
          colorTextPlaceholder:  '#D1D5DB',
          boxShadow:             '0 1px 3px rgba(0,0,0,0.07), 0 1px 2px rgba(0,0,0,0.04)',
          boxShadowSecondary:    '0 4px 12px rgba(0,0,0,0.08), 0 2px 6px rgba(0,0,0,0.04)',
        },
        components: {
          Card: {
            borderRadiusLG:     12,
            paddingLG:          20,
          },
          Table: {
            headerBg:           '#F9FAFB',
            headerColor:        '#6B7280',
            headerSplitColor:   '#F3F4F6',
            rowHoverBg:         '#F9FAFB',
            cellPaddingBlock:   11,
            cellPaddingInline:  14,
            borderColor:        '#F3F4F6',
          },
          Menu: {
            darkItemBg:             'transparent',
            darkItemSelectedBg:     'rgba(59,130,246,0.12)',
            darkItemSelectedColor:  '#FFFFFF',
            darkItemColor:          '#94A3B8',
            darkItemHoverBg:        'rgba(255,255,255,0.05)',
            darkItemHoverColor:     '#E2E8F0',
            itemBorderRadius:       7,
            itemMarginInline:       8,
            itemPaddingInline:      12,
            iconSize:               16,
            collapsedIconSize:      18,
          },
          Button: {
            borderRadius:       8,
            fontWeight:         600,
            primaryShadow:      '0 2px 4px rgba(37,99,235,0.25)',
          },
          Input:    { borderRadius: 8 },
          Select:   { borderRadius: 8 },
          Segmented: {
            borderRadius:     8,
            itemSelectedBg:   '#FFFFFF',
            trackBg:          '#F3F4F6',
          },
          Tag: {
            borderRadius: 6,
            fontWeight:   500,
          },
          Progress: {
            remainingColor:   '#F3F4F6',
            lineBorderRadius: 99,
          },
          Timeline: {
            dotSize:   14,
            tailColor: '#E5E7EB',
          },
          Alert: {
            borderRadiusLG: 10,
          },
        },
      }}
    >
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </ConfigProvider>
  );
}
