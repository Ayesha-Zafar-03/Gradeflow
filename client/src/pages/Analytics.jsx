import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line
} from 'recharts'

const API = import.meta.env.VITE_API_BASE_URL

const COLORS = ['#16a34a', '#6366f1', '#f59e0b', '#ef4444']

export default function Analytics() {
  const { accessToken } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`${API}/sessions/analytics`, {
      headers: { Authorization: `Bearer ${accessToken}` }
    })
      .then(r => r.json())
      .then(res => {
        setData(res.data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh', fontFamily: "'Segoe UI', sans-serif" }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 32, marginBottom: 12 }}>📊</div>
        <p style={{ color: '#94a3b8', fontSize: 14 }}>Loading analytics...</p>
      </div>
    </div>
  )

  if (!data) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh', fontFamily: "'Segoe UI', sans-serif" }}>
      <p style={{ color: '#94a3b8' }}>No analytics data yet. Create some sessions first!</p>
    </div>
  )

  // Score distribution pie data
  const scoreDistData = [
    { name: 'Excellent (80+)', value: parseInt(data.scoreDistribution?.excellent) || 0 },
    { name: 'Good (60-79)', value: parseInt(data.scoreDistribution?.good) || 0 },
    { name: 'Average (40-59)', value: parseInt(data.scoreDistribution?.average) || 0 },
    { name: 'Poor (<40)', value: parseInt(data.scoreDistribution?.poor) || 0 },
  ].filter(d => d.value > 0)

  // Status breakdown pie data
  const statusData = (data.statusBreakdown || []).map(s => ({
    name: s.status?.replace('_', ' '),
    value: parseInt(s.count)
  }))

  // Avg per session bar data
  const avgPerSession = (data.avgPerSession || []).map(s => ({
    name: s.title?.length > 14 ? s.title.slice(0, 14) + '...' : s.title,
    avg: parseInt(s.avg_score) || 0,
    total: parseInt(s.total) || 0
  }))

  // Sessions over time line data
  const sessionsOverTime = (data.sessionsOverTime || []).map(s => ({
    date: new Date(s.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    sessions: parseInt(s.count)
  }))

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{ background: '#fff', border: '1px solid #f1f5f9', borderRadius: 10, padding: '10px 14px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', fontSize: 13 }}>
          <p style={{ fontWeight: 600, color: '#0f172a', margin: '0 0 4px' }}>{label}</p>
          {payload.map((p, i) => (
            <p key={i} style={{ color: p.color, margin: 0 }}>{p.name}: {p.value}</p>
          ))}
        </div>
      )
    }
    return null
  }

  return (
    <div style={{ padding: '32px', maxWidth: 1100, margin: '0 auto', fontFamily: "'Segoe UI', sans-serif" }}>

      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: '#0f172a', margin: '0 0 4px' }}>Analytics</h1>
        <p style={{ fontSize: 14, color: '#94a3b8', margin: 0 }}>Overview of your grading activity and student performance</p>
      </div>

      {/* Row 1 — Avg Score per Session + Score Distribution */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>

        {/* Bar Chart — Avg Score per Session */}
        <div style={card}>
          <h2 style={cardTitle}>Average Score per Session</h2>
          {avgPerSession.length === 0 ? (
            <Empty />
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={avgPerSession} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} domain={[0, 100]} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="avg" name="Avg Score" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Pie Chart — Score Distribution */}
        <div style={card}>
          <h2 style={cardTitle}>Score Distribution</h2>
          {scoreDistData.length === 0 ? (
            <Empty />
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={scoreDistData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {scoreDistData.map((entry, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value, name) => [value, name]} />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  formatter={(value) => <span style={{ fontSize: 12, color: '#64748b' }}>{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Row 2 — Sessions Over Time + Status Breakdown */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>

        {/* Line Chart — Sessions Over Time */}
        <div style={card}>
          <h2 style={cardTitle}>Sessions Created Over Time</h2>
          {sessionsOverTime.length === 0 ? (
            <Empty />
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={sessionsOverTime} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} allowDecimals={false} />
                <Tooltip content={<CustomTooltip />} />
                <Line
                  type="monotone"
                  dataKey="sessions"
                  name="Sessions"
                  stroke="#16a34a"
                  strokeWidth={2.5}
                  dot={{ fill: '#16a34a', r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Pie Chart — Submission Status */}
        <div style={card}>
          <h2 style={cardTitle}>Submission Status Breakdown</h2>
          {statusData.length === 0 ? (
            <Empty />
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value, name) => [value, name]} />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  formatter={(value) => <span style={{ fontSize: 12, color: '#64748b' }}>{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  )
}

const Empty = () => (
  <div style={{ height: 240, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#cbd5e1', fontSize: 13 }}>
    No data yet
  </div>
)

const card = {
  background: '#fff',
  borderRadius: 14,
  padding: '24px',
  border: '1px solid #f1f5f9',
  boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
}

const cardTitle = {
  fontSize: 14,
  fontWeight: 700,
  color: '#0f172a',
  margin: '0 0 20px 0'
}