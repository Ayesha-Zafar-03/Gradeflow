import { useState, useEffect } from "react"
import { useAuth } from "../context/AuthContext"
import { useNavigate, useLocation, Link } from "react-router-dom"
import {
  LayoutDashboard, ClipboardList, Bell, LogOut,
  Calendar, User, GraduationCap, TrendingUp, FileText,
  BarChart2, ChevronRight, Activity, Award, Clock, Zap, Users,
  BookOpen
} from "lucide-react"

function BarChart({ data }) {
  const max = Math.max(...data.map(d => d.value), 1)
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 140, paddingTop: 8 }}>
      {data.map((d, i) => (
        <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, height: "100%", justifyContent: "flex-end" }}>
          <span style={{ fontSize: 11, color: "#64748b", fontWeight: 700 }}>{d.value}</span>
          <div style={{
            width: "100%", borderRadius: "6px 6px 0 0",
            height: `${Math.max((d.value / max) * 100, 6)}px`,
            background: i === 3 || i === 4
              ? "linear-gradient(180deg, rgb(132,177,121), rgb(162,203,139))"
              : "linear-gradient(180deg, #c7d7e8, #dde8f0)",
            transition: "height 0.6s cubic-bezier(.4,0,.2,1)",
            boxShadow: i === 3 || i === 4 ? "0 2px 10px rgba(132,177,121,0.35)" : "none",
          }} />
          <span style={{ fontSize: 10, color: "#94a3b8", textAlign: "center", whiteSpace: "nowrap" }}>{d.label}</span>
        </div>
      ))}
    </div>
  )
}

function LineChartSVG({ data }) {
  if (!data || data.length < 2) return (
    <div style={{ height: 140, display: "flex", alignItems: "center", justifyContent: "center", color: "#94a3b8", fontSize: 13 }}>
      Not enough data
    </div>
  )
  const max = Math.max(...data.map(d => d.value), 1)
  const W = 380, H = 110
  const pad = { l: 24, r: 16, t: 16, b: 24 }
  const pts = data.map((d, i) => {
    const x = pad.l + (i / (data.length - 1)) * (W - pad.l - pad.r)
    const y = pad.t + (1 - d.value / max) * (H - pad.t - pad.b)
    return [x, y]
  })
  const polyline = pts.map(p => p.join(",")).join(" ")
  const area = [`${pts[0][0]},${H - pad.b}`, ...pts.map(p => p.join(",")), `${pts[pts.length - 1][0]},${H - pad.b}`].join(" ")
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: 140, overflow: "visible" }}>
      <defs>
        <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgb(132,177,121)" stopOpacity="0.2" />
          <stop offset="100%" stopColor="rgb(132,177,121)" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75, 1].map(t => (
        <line key={t} x1={pad.l} y1={pad.t + (1 - t) * (H - pad.t - pad.b)} x2={W - pad.r} y2={pad.t + (1 - t) * (H - pad.t - pad.b)} stroke="#f1f5f9" strokeWidth="1" />
      ))}
      <polygon points={area} fill="url(#areaGrad)" />
      <polyline points={polyline} fill="none" stroke="rgb(132,177,121)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {pts.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={4} fill="rgb(132,177,121)" stroke="#fff" strokeWidth={2} />
          <text x={x} y={H - 6} textAnchor="middle" fontSize={9} fill="#94a3b8">{data[i].label}</text>
        </g>
      ))}
    </svg>
  )
}

function StatusBadge({ status }) {
  const map = {
    draft:           { bg: "#f1f5f9", color: "#64748b" },
    grading:         { bg: "#dbeafe", color: "#2563eb" },
    active:          { bg: "#dbeafe", color: "#2563eb" },
    completed:       { bg: "#dcfce7", color: "#16a34a" },
    review_required: { bg: "#ede9fe", color: "#8b5cf6" },
    error:           { bg: "#fee2e2", color: "#ef4444" },
  }
  const c = map[status] || map.draft
  const label = status === 'review_required' ? 'Graded ✓' : status || 'draft'
  return (
    <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 999, background: c.bg, color: c.color, textTransform: "capitalize" }}>
      {label}
    </span>
  )
}

function Skeleton({ w = "100%", h = 20, radius = 6 }) {
  return <div style={{ width: w, height: h, borderRadius: radius, background: "linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%)", backgroundSize: "200% 100%", animation: "shimmer 1.4s infinite" }} />
}

export default function DashboardHome() {
  const { user, logout, accessToken } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [stats, setStats]             = useState(null)
  const [sessions, setSessions]       = useState([])
  const [loading, setLoading]         = useState(true)
  const [unreadCount, setUnreadCount] = useState(0)

  const headers = { Authorization: `Bearer ${accessToken}` }

  useEffect(() => {
    const load = async () => {
      try {
        const [sRes, seRes] = await Promise.all([
          fetch('/sessions/dashboard-stats', { headers }),
          fetch('/sessions', { headers }),
        ])
        const [s, se] = await Promise.all([sRes.json(), seRes.json()])
        setStats(s.data || {})
        const allSessions = se.data || []
        setSessions(allSessions.slice(0, 6))

        const stored = JSON.parse(localStorage.getItem('notifications_state') || '{"read":[],"dismissed":[]}')
        const unread = allSessions.filter(s =>
          (s.status === 'completed' || s.status === 'review_required') &&
          !stored.read.includes(s.id) &&
          !stored.dismissed.includes(s.id)
        )
        setUnreadCount(unread.length)
      } catch (e) {
        console.error('Dashboard load error:', e)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [accessToken])

  const handleLogout = () => { logout(); navigate("/login") }
  const firstName = user?.full_name?.split(" ")[0] || "Teacher"
  const hour = new Date().getHours()
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening"

  // ── UPDATED: added Rubrics link ──
  const navLinks = [
    { label: "Dashboard",     icon: LayoutDashboard, path: "/dashboard" },
    { label: "Sessions",      icon: ClipboardList,   path: "/dashboard/sessions" },
    { label: "Rubrics",       icon: BookOpen,        path: "/dashboard/rubrics" },
    { label: "Notifications", icon: Bell,            path: "/dashboard/notifications", badge: unreadCount > 0 ? unreadCount : null },
  ]

  const metricCards = [
    { label: "Total Sessions",    value: stats?.sessions    ?? "—", icon: ClipboardList, color: "#6366f1", bg: "#eef2ff" },
    { label: "Total Submissions", value: stats?.submissions ?? "—", icon: FileText,      color: "#0ea5e9", bg: "#e0f2fe" },
    { label: "Graded",            value: stats?.graded      ?? "—", icon: Award,         color: "#16a34a", bg: "#dcfce7" },
    { label: "Average Score",     value: stats?.avgScore    ? `${parseFloat(stats.avgScore).toFixed(1)}%` : "—", icon: TrendingUp, color: "rgb(132,177,121)", bg: "rgb(199,234,187)" },
  ]

  const scoreDistribution = [
    { label: "0–20",   value: 0 },
    { label: "21–40",  value: 0 },
    { label: "41–60",  value: 0 },
    { label: "61–80",  value: 0 },
    { label: "81–100", value: 0 },
  ]

  const submissionVolume = [
    { label: "Mon", value: 0 }, { label: "Tue", value: 0 }, { label: "Wed", value: 0 },
    { label: "Thu", value: 0 }, { label: "Fri", value: 0 }, { label: "Sat", value: 0 }, { label: "Sun", value: 0 },
  ]

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "'Segoe UI', sans-serif", background: "#f8fafc" }}>
      <style>{`
        @keyframes shimmer { 0% { background-position: 200% 0 } 100% { background-position: -200% 0 } }
        .nav-link:hover { background: rgb(232,245,189) !important; color: rgb(132,177,121) !important; }
        .metric-card:hover { transform: translateY(-3px); box-shadow: 0 8px 24px rgba(0,0,0,0.1) !important; }
        .session-row:hover { background: #f8fafc !important; }
        .action-btn:hover { background: rgb(132,177,121) !important; color: #fff !important; border-color: transparent !important; }
      `}</style>

      {/* SIDEBAR */}
      <aside style={{ width: 240, minHeight: "100vh", background: "#fff", display: "flex", flexDirection: "column", position: "fixed", left: 0, top: 0, bottom: 0, padding: "24px 0", zIndex: 100, borderRight: "1px solid rgb(199,234,187)" }}>
        <div style={{ padding: "0 20px 32px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 40, height: 40, borderRadius: 14, background: "linear-gradient(135deg, rgb(132,177,121), rgb(99,148,89))", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 14px rgba(132,177,121,0.45)" }}>
              <GraduationCap size={20} color="white" />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 14, color: "#0f172a" }}>Teacher CRM</div>
              <div style={{ fontSize: 10, color: "#475569" }}>Assessment Platform</div>
            </div>
          </div>
        </div>

        <div style={{ padding: "0 20px 8px", fontSize: 10, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.1em" }}>Main Menu</div>

        <nav style={{ flex: 1, padding: "0 12px" }}>
          {navLinks.map(({ label, icon: Icon, path, badge }) => {
            const active = location.pathname === path
            return (
              <Link key={label} to={path} style={{ textDecoration: "none" }}>
                <div className="nav-link" style={{ display: "flex", alignItems: "center", gap: 10, padding: "11px 14px", borderRadius: 12, marginBottom: 4, background: active ? "rgba(132,177,121,0.18)" : "transparent", color: active ? "rgb(132,177,121)" : "#64748b", fontWeight: active ? 700 : 400, fontSize: 13, cursor: "pointer", transition: "all 0.15s", borderLeft: active ? "3px solid rgb(132,177,121)" : "3px solid transparent", paddingLeft: active ? 11 : 14 }}>
                  <Icon size={16} strokeWidth={active ? 2.5 : 1.8} />
                  <span style={{ flex: 1 }}>{label}</span>
                  {badge && <span style={{ background: "rgb(132,177,121)", color: "#fff", borderRadius: 999, padding: "1px 7px", fontSize: 10, fontWeight: 700 }}>{badge}</span>}
                  {active && <ChevronRight size={13} />}
                </div>
              </Link>
            )
          })}
        </nav>

        <div style={{ padding: "12px 12px 0", borderTop: "1px solid rgb(199,234,187)" }}>
          <div onClick={handleLogout} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", borderRadius: 10, color: "#ef4444", fontSize: 13, cursor: "pointer" }}>
            <LogOut size={15} /><span>Log out</span>
          </div>
        </div>
      </aside>

      {/* MAIN */}
      <main style={{ marginLeft: 240, flex: 1, minWidth: 0, background: "rgb(232,245,189)" }}>
        <div style={{ background: "rgb(232,245,189)", borderBottom: "1px solid rgb(199,234,187)", padding: "0 32px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 64, position: "sticky", top: 0, zIndex: 50, boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
          <div>
            <h2 style={{ fontSize: 17, fontWeight: 700, color: "#0f172a", margin: 0 }}>Dashboard</h2>
            <div style={{ display: "flex", alignItems: "center", gap: 5, color: "#94a3b8", fontSize: 11, marginTop: 1 }}>
              <Calendar size={11} />
              <span>{new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</span>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <Link to="/dashboard/notifications" style={{ textDecoration: "none", position: "relative" }}>
              <div style={{ width: 38, height: 38, borderRadius: 11, background: "#f8fafc", border: "1px solid #e2e8f0", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
                <Bell size={16} color="#64748b" />
                {unreadCount > 0 && <div style={{ position: "absolute", top: 8, right: 8, width: 8, height: 8, borderRadius: "50%", background: "rgb(132,177,121)", border: "2px solid #fff" }} />}
              </div>
            </Link>
            <div style={{ display: "flex", alignItems: "center", gap: 10, background: "#f8fafc", borderRadius: 12, padding: "7px 14px", border: "1px solid #e2e8f0" }}>
              <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg, rgb(132,177,121), rgb(99,148,89))", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <User size={15} color="white" />
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#0f172a" }}>{user?.full_name || "Teacher"}</div>
                <div style={{ fontSize: 10, color: "#94a3b8" }}>Teacher</div>
              </div>
            </div>
          </div>
        </div>

        <div style={{ padding: "28px 32px 48px" }}>
          {/* WELCOME */}
          <div style={{ borderRadius: 20, background: "linear-gradient(120deg, #0f172a 0%, #1e293b 60%, #0f2d1a 100%)", padding: "28px 32px", marginBottom: 28, position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", right: -30, top: -30, width: 200, height: 200, borderRadius: "50%", background: "rgba(132,177,121,0.07)" }} />
            <div style={{ position: "absolute", right: 32, top: "50%", transform: "translateY(-50%)", opacity: 0.06 }}><GraduationCap size={100} color="white" /></div>
            <div style={{ position: "relative" }}>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "rgba(132,177,121,0.15)", border: "1px solid rgba(132,177,121,0.3)", borderRadius: 999, padding: "3px 12px", marginBottom: 10 }}>
                <Zap size={11} color="rgb(132,177,121)" />
                <span style={{ fontSize: 11, fontWeight: 700, color: "rgb(162,203,139)", letterSpacing: "0.05em" }}>AI-Powered Grading</span>
              </div>
              <h2 style={{ fontSize: 24, fontWeight: 800, color: "#fff", margin: "0 0 6px" }}>{greeting}, {firstName} 👋</h2>
              <p style={{ color: "#64748b", fontSize: 13, margin: 0, maxWidth: 420, lineHeight: 1.6 }}>Here's a snapshot of your grading activity and student performance.</p>
            </div>
          </div>

          {/* METRICS */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 }}>
            {metricCards.map((card, i) => {
              const Icon = card.icon
              return (
                <div key={i} className="metric-card" style={{ background: "#fff", borderRadius: 16, padding: "22px", border: "1px solid #f1f5f9", boxShadow: "0 1px 4px rgba(0,0,0,0.04)", transition: "all 0.2s" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
                    <div style={{ width: 42, height: 42, borderRadius: 13, background: card.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Icon size={19} color={card.color} />
                    </div>
                    <Activity size={12} color="#cbd5e1" />
                  </div>
                  <div style={{ fontSize: 30, fontWeight: 800, color: "#0f172a", letterSpacing: "-1px", marginBottom: 4 }}>
                    {loading ? <Skeleton w={60} h={28} /> : card.value}
                  </div>
                  <div style={{ fontSize: 12, color: "#94a3b8", fontWeight: 500 }}>{card.label}</div>
                </div>
              )
            })}
          </div>

          {/* CHARTS */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 24 }}>
            <div style={{ background: "#fff", borderRadius: 16, padding: "24px", border: "1px solid #f1f5f9", boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#0f172a" }}>Score Distribution</div>
                  <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 3 }}>Submissions by score range</div>
                </div>
                <div style={{ width: 34, height: 34, borderRadius: 10, background: "#f8fafc", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid #f1f5f9" }}>
                  <BarChart2 size={15} color="#94a3b8" />
                </div>
              </div>
              <BarChart data={scoreDistribution} />
            </div>
            <div style={{ background: "#fff", borderRadius: 16, padding: "24px", border: "1px solid #f1f5f9", boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#0f172a" }}>Submission Volume</div>
                  <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 3 }}>Last 7 days</div>
                </div>
                <div style={{ width: 34, height: 34, borderRadius: 10, background: "#f8fafc", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid #f1f5f9" }}>
                  <TrendingUp size={15} color="#94a3b8" />
                </div>
              </div>
              <LineChartSVG data={submissionVolume} />
            </div>
          </div>

          {/* RECENT SESSIONS */}
          <div style={{ background: "#fff", borderRadius: 16, border: "1px solid #f1f5f9", overflow: "hidden", boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
            <div style={{ padding: "20px 24px", borderBottom: "1px solid #f8fafc", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#0f172a" }}>Recent Sessions</div>
                <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 3 }}>Latest grading sessions</div>
              </div>
              <Link to="/dashboard/sessions" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 4, fontSize: 12, fontWeight: 600, color: "rgb(132,177,121)", padding: "6px 12px", borderRadius: 8, background: "rgba(132,177,121,0.08)", border: "1px solid rgba(132,177,121,0.2)" }}>
                View all <ChevronRight size={13} />
              </Link>
            </div>
            {loading ? (
              <div style={{ padding: 32, display: "flex", flexDirection: "column", gap: 12 }}>
                {[1,2,3].map(i => <Skeleton key={i} h={44} radius={10} />)}
              </div>
            ) : sessions.length === 0 ? (
              <div style={{ padding: "48px", textAlign: "center", color: "#94a3b8", fontSize: 13 }}>
                <ClipboardList size={32} color="#e2e8f0" style={{ marginBottom: 10 }} />
                <div>No sessions yet — create your first grading session</div>
              </div>
            ) : (
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#f8fafc" }}>
                    {["Title", "Status", "Submissions", "Created At", "Actions"].map(h => (
                      <th key={h} style={{ padding: "12px 20px", textAlign: "left", fontSize: 11, color: "#94a3b8", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", borderBottom: "1px solid #f1f5f9" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sessions.map((s, i) => (
                    <tr key={s.id} className="session-row" style={{ borderBottom: i < sessions.length - 1 ? "1px solid #f8fafc" : "none", transition: "background 0.12s" }}>
                      <td style={{ padding: "15px 20px" }}>
                        <div style={{ fontSize: 13, fontWeight: 600, color: "#0f172a" }}>{s.title}</div>
                        <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 2 }}>{s.total_marks ?? 100} marks</div>
                      </td>
                      <td style={{ padding: "15px 20px" }}><StatusBadge status={s.status} /></td>
                      <td style={{ padding: "15px 20px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <div style={{ width: 26, height: 26, borderRadius: 8, background: "#f1f5f9", display: "flex", alignItems: "center", justifyContent: "center" }}>
                            <Users size={12} color="#64748b" />
                          </div>
                          <span style={{ fontSize: 13, fontWeight: 600, color: "#374151" }}>{s.submission_count || 0}</span>
                        </div>
                      </td>
                      <td style={{ padding: "15px 20px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, color: "#94a3b8" }}>
                          <Clock size={11} />
                          {new Date(s.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                        </div>
                      </td>
                      <td style={{ padding: "15px 20px" }}>
                        <Link to="/dashboard/sessions" style={{ textDecoration: "none" }}>
                          <button className="action-btn" style={{ fontSize: 11, fontWeight: 600, padding: "6px 14px", borderRadius: 8, border: "1px solid #e2e8f0", background: "#f8fafc", color: "#374151", cursor: "pointer", display: "flex", alignItems: "center", gap: 4, transition: "all 0.15s" }}>
                            Open <ChevronRight size={11} />
                          </button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}