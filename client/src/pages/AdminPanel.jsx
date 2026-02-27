// client/src/pages/AdminPanel.jsx
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

export default function AdminPanel() {
  const navigate = useNavigate()
  const [teachers, setTeachers] = useState([])
  const [stats, setStats] = useState({ totalTeachers: 0, totalAssessments: 0, activeTeachers: 0 })
  const [loading, setLoading] = useState(true)
  const [activeNav, setActiveNav] = useState('dashboard')

  const token = localStorage.getItem('adminToken')

  useEffect(() => {
    if (!token) { navigate('/admin/login'); return }
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` }
      const [teachersRes, statsRes] = await Promise.all([
        axios.get('/admin/teachers', { headers }),
        axios.get('/admin/stats', { headers }),
      ])
      setTeachers(teachersRes.data)
      setStats(statsRes.data)
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        localStorage.removeItem('adminToken')
        navigate('/admin/login')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('adminToken')
    navigate('/')
  }

  const navItems = [
    { id: 'dashboard', icon: '📊', label: 'Dashboard' },
    { id: 'teachers', icon: '👩‍🏫', label: 'Teachers' },
    { id: 'assessments', icon: '📋', label: 'Assessments' },
    { id: 'settings', icon: '⚙️', label: 'Settings' },
  ]

  if (loading) return (
    <div style={{ ...styles.container, justifyContent: 'center', alignItems: 'center' }}>
      <div style={styles.loadingDot}>Loading...</div>
    </div>
  )

  return (
    <div style={styles.container}>
      {/* Sidebar */}
      <aside style={styles.sidebar}>
        <div style={styles.sidebarHeader}>
          <span style={styles.sidebarIcon}>📚</span>
          <div>
            <div style={styles.sidebarTitle}>CRM Admin</div>
            <div style={styles.sidebarSub}>Control Panel</div>
          </div>
        </div>

        <div style={styles.sidebarDivider} />

        <nav style={styles.nav}>
          {navItems.map(item => (
            <div
              key={item.id}
              style={{
                ...styles.navItem,
                ...(activeNav === item.id ? styles.navItemActive : {})
              }}
              onClick={() => setActiveNav(item.id)}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
              {activeNav === item.id && <div style={styles.navIndicator} />}
            </div>
          ))}
        </nav>

        <button style={styles.logoutBtn} onClick={handleLogout}>
          🚪 Logout
        </button>
      </aside>

      {/* Main */}
      <main style={styles.main}>
        {/* Top bar */}
        <div style={styles.topBar}>
          <div>
            <h1 style={styles.pageTitle}>Dashboard Overview</h1>
            <p style={styles.pageDate}>{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>
          <div style={styles.adminTag}>
            <span style={styles.adminDot} />
            Admin
          </div>
        </div>

        {/* Stats */}
        <div style={styles.statsGrid}>
          {[
            { icon: '👩‍🏫', label: 'Total Teachers', value: stats.totalTeachers ?? teachers.length, color: 'rgb(132,177,121)' },
            { icon: '📋', label: 'Assessments', value: stats.totalAssessments ?? 0, color: 'rgb(162,203,139)' },
            { icon: '✅', label: 'Active Teachers', value: stats.activeTeachers ?? teachers.length, color: 'rgb(199,234,187)' },
            { icon: '📈', label: 'This Month', value: '—', color: 'rgb(232,245,189)' },
          ].map((s, i) => (
            <div key={i} style={styles.statCard}>
              <div style={{ ...styles.statIconBox, background: `${s.color}18`, border: `1px solid ${s.color}40` }}>
                <span style={styles.statIcon}>{s.icon}</span>
              </div>
              <div style={styles.statNum}>{s.value}</div>
              <div style={styles.statLabel}>{s.label}</div>
              <div style={{ ...styles.statBar, background: `linear-gradient(90deg, ${s.color}, transparent)` }} />
            </div>
          ))}
        </div>

        {/* Teachers Table */}
        <div style={styles.tableCard}>
          <div style={styles.tableHeader}>
            <h2 style={styles.tableTitle}>👩‍🏫 Registered Teachers</h2>
            <div style={styles.tableBadge}>{teachers.length} total</div>
          </div>
          <div style={styles.tableDivider} />
          {teachers.length === 0 ? (
            <div style={styles.empty}>No teachers registered yet.</div>
          ) : (
            <table style={styles.table}>
              <thead>
                <tr>
                  {['#', 'Name', 'Email', 'Joined', 'Status'].map(h => (
                    <th key={h} style={styles.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {teachers.map((t, i) => (
                  <tr key={i} style={styles.tr}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(132,177,121,0.06)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <td style={styles.tdNum}>{i + 1}</td>
                    <td style={styles.td}>{t.name || '—'}</td>
                    <td style={styles.td}>{t.email}</td>
                    <td style={styles.td}>{t.createdAt ? new Date(t.createdAt).toLocaleDateString() : '—'}</td>
                    <td style={styles.td}>
                      <span style={styles.activeBadge}>● Active</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  )
}

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    background: '#080f1e',
    fontFamily: "'Trebuchet MS', sans-serif",
    color: '#fff',
  },
  loadingDot: {
    color: 'rgb(132,177,121)',
    fontSize: '18px',
    letterSpacing: '2px',
  },
  sidebar: {
    width: '240px',
    minHeight: '100vh',
    background: 'linear-gradient(180deg, #0a1628 0%, #0d1f38 100%)',
    borderRight: '1px solid rgba(132,177,121,0.15)',
    display: 'flex',
    flexDirection: 'column',
    padding: '0',
  },
  sidebarHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '28px 20px',
    borderBottom: '1px solid rgba(132,177,121,0.1)',
  },
  sidebarIcon: { fontSize: '24px' },
  sidebarTitle: {
    color: 'rgb(199,234,187)',
    fontWeight: '700',
    fontSize: '15px',
    letterSpacing: '1px',
  },
  sidebarSub: {
    color: 'rgba(132,177,121,0.5)',
    fontSize: '11px',
    letterSpacing: '1px',
    textTransform: 'uppercase',
  },
  sidebarDivider: {
    height: '1px',
    background: 'rgba(132,177,121,0.08)',
    margin: '8px 0',
  },
  nav: {
    flex: 1,
    padding: '8px 12px',
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '11px 14px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    color: 'rgba(255,255,255,0.4)',
    transition: 'all 0.2s',
    position: 'relative',
    letterSpacing: '0.5px',
  },
  navItemActive: {
    background: 'rgba(132,177,121,0.12)',
    color: 'rgb(199,234,187)',
    borderLeft: '2px solid rgb(132,177,121)',
  },
  navIndicator: {
    position: 'absolute',
    right: '12px',
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    background: 'rgb(132,177,121)',
  },
  logoutBtn: {
    margin: '12px',
    background: 'rgba(239,68,68,0.08)',
    border: '1px solid rgba(239,68,68,0.2)',
    borderRadius: '8px',
    color: '#f87171',
    padding: '11px 14px',
    cursor: 'pointer',
    fontSize: '13px',
    textAlign: 'left',
    letterSpacing: '0.5px',
  },
  main: {
    flex: 1,
    padding: '32px',
    overflowY: 'auto',
    background: '#080f1e',
  },
  topBar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '32px',
  },
  pageTitle: {
    fontSize: '24px',
    fontWeight: '700',
    margin: '0 0 4px',
    color: 'rgb(232,245,189)',
    letterSpacing: '0.5px',
  },
  pageDate: {
    color: 'rgba(132,177,121,0.5)',
    fontSize: '13px',
    margin: 0,
    letterSpacing: '0.5px',
  },
  adminTag: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    background: 'rgba(132,177,121,0.1)',
    border: '1px solid rgba(132,177,121,0.25)',
    color: 'rgb(162,203,139)',
    padding: '8px 16px',
    borderRadius: '20px',
    fontSize: '13px',
    fontWeight: '600',
    letterSpacing: '1px',
  },
  adminDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    background: 'rgb(132,177,121)',
    display: 'inline-block',
    boxShadow: '0 0 6px rgb(132,177,121)',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '20px',
    marginBottom: '32px',
  },
  statCard: {
    background: 'rgba(10,22,40,0.8)',
    border: '1px solid rgba(132,177,121,0.15)',
    borderRadius: '12px',
    padding: '24px 20px',
    position: 'relative',
    overflow: 'hidden',
  },
  statIconBox: {
    width: '44px',
    height: '44px',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '14px',
  },
  statIcon: { fontSize: '20px' },
  statNum: {
    fontSize: '32px',
    fontWeight: '700',
    color: 'rgb(232,245,189)',
    lineHeight: 1,
    marginBottom: '4px',
  },
  statLabel: {
    color: 'rgba(199,234,187,0.5)',
    fontSize: '12px',
    letterSpacing: '1px',
    textTransform: 'uppercase',
    marginBottom: '16px',
  },
  statBar: {
    height: '2px',
    borderRadius: '1px',
    opacity: 0.4,
  },
  tableCard: {
    background: 'rgba(10,22,40,0.8)',
    border: '1px solid rgba(132,177,121,0.15)',
    borderRadius: '12px',
    padding: '24px',
    overflow: 'hidden',
  },
  tableHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
  },
  tableTitle: {
    fontSize: '16px',
    fontWeight: '600',
    margin: 0,
    color: 'rgb(199,234,187)',
    letterSpacing: '0.5px',
  },
  tableBadge: {
    background: 'rgba(132,177,121,0.1)',
    border: '1px solid rgba(132,177,121,0.2)',
    color: 'rgb(132,177,121)',
    padding: '4px 12px',
    borderRadius: '12px',
    fontSize: '12px',
    letterSpacing: '0.5px',
  },
  tableDivider: {
    height: '1px',
    background: 'rgba(132,177,121,0.1)',
    marginBottom: '16px',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  th: {
    textAlign: 'left',
    padding: '10px 14px',
    color: 'rgba(132,177,121,0.6)',
    fontSize: '11px',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '1.5px',
    borderBottom: '1px solid rgba(132,177,121,0.1)',
  },
  tr: {
    transition: 'background 0.15s',
    cursor: 'default',
  },
  tdNum: {
    padding: '13px 14px',
    fontSize: '13px',
    color: 'rgba(132,177,121,0.4)',
  },
  td: {
    padding: '13px 14px',
    fontSize: '13px',
    color: 'rgba(255,255,255,0.7)',
    borderBottom: '1px solid rgba(132,177,121,0.05)',
  },
  activeBadge: {
    color: 'rgb(132,177,121)',
    fontSize: '12px',
    letterSpacing: '0.5px',
  },
  empty: {
    color: 'rgba(132,177,121,0.4)',
    textAlign: 'center',
    padding: '40px',
    letterSpacing: '1px',
  },
}