import { useState } from "react"
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, AreaChart, Area
} from "recharts"
import {
  LayoutDashboard, Users, BookOpen, ClipboardList,
  Bell, Settings, LogOut, FileText, Sparkles,
  TrendingUp, ChevronLeft, ChevronRight, StickyNote,
  CheckSquare, Calendar, AlertCircle
} from "lucide-react"
import { useAuth } from "../context/AuthContext"
import { useNavigate, useLocation, Link } from "react-router-dom"
import { authAPI } from "../services/api"

const groupData = [
  { group: "Group A", avgGrade: 78, submissionRate: 32 },
  { group: "Group B", avgGrade: 85, submissionRate: 45 },
  { group: "Group C", avgGrade: 70, submissionRate: 28 },
  { group: "Group D", avgGrade: 62, submissionRate: 38 },
]

const weekDays = [
  { short: "Mon", date: 23 },
  { short: "Tue", date: 24 },
  { short: "Wed", date: 25, today: true },
  { short: "Thu", date: 26 },
  { short: "Fri", date: 27 },
  { short: "Sat", date: 28 },
  { short: "Sun", date: 1 },
]

const todaySessions = [
  { title: "Math Test — Grade 8", time: "12:00 - 01:00 PM" },
  { title: "Physics Quiz — Ch. 3", time: "03:00 - 04:00 PM" },
  { title: "English Essay Review", time: "02:00 - 03:00 PM" },
]

const followUps = [
  { name: "Noor Ahmad", issue: "Low GPA (59%)", color: "#f59e0b", bg: "#fef3c7", initials: "NA" },
  { name: "Hassan Malik", issue: "Missing 3 submissions", color: "#ef4444", bg: "#fee2e2", initials: "HM" },
  { name: "Sara Khan", issue: "Attendance 60%", color: "#f59e0b", bg: "#fef3c7", initials: "SK" },
]

const assignments = [
  { title: "Assignment 1", submitted: 33, total: 40, color: "#22c55e" },
  { title: "Assignment 2", submitted: 12, total: 55, color: "#f59e0b" },
  { title: "Assignment 3", submitted: 45, total: 50, color: "#3b82f6" },
]

const aiRecs = [
  { text: 'Start grading "Fractions Assignment"', sub: "Submitted by 90% of students" },
  { text: "3 students need urgent follow-up", sub: "GPA dropped below 60%" },
  { text: "Generate weekly performance report", sub: "Last report was 7 days ago" },
]

const navLinks = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
  { label: "Sessions", icon: ClipboardList, path: "/dashboard/sessions" },
  { label: "Rubrics", icon: BookOpen, path: "/dashboard/rubrics" },
  { label: "Attendance", icon: CheckSquare, path: "/dashboard/attendance" },
  { label: "Grades", icon: FileText, path: "/dashboard/grades" },
  { label: "Assignments", icon: Calendar, path: "/dashboard/assignments" },
  { label: "Notifications", icon: Bell, path: "/dashboard/notifications", badge: 3 },
]

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-gray-100 rounded-xl shadow-lg p-3">
        <p className="text-gray-400 text-xs mb-1">{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color }} className="text-sm font-bold">{p.name}: {p.value}%</p>
        ))}
      </div>
    )
  }
  return null
}

export default function DashboardHome() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [activeDay, setActiveDay] = useState(25)

  const handleLogout = async () => {
    await authAPI.logout()
    logout()
    navigate("/login")
  }

  const firstName = user?.full_name?.split(" ")[0] || "Teacher"

  const getHour = () => {
    const h = new Date().getHours()
    if (h < 12) return "morning"
    if (h < 17) return "afternoon"
    return "evening"
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f8fafc", fontFamily: "'Inter', 'Segoe UI', sans-serif" }}>

      {/* ── SIDEBAR ── */}
      <aside style={{
        width: 230, minHeight: "100vh", background: "#ffffff",
        borderRight: "1px solid #f1f5f9",
        display: "flex", flexDirection: "column",
        position: "fixed", left: 0, top: 0, bottom: 0,
      }}>
        {/* Logo */}
        <div style={{ padding: "22px 20px 18px", borderBottom: "1px solid #f1f5f9" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 34, height: 34, borderRadius: 10,
              background: "linear-gradient(135deg, #22c55e, #16a34a)",
              display: "flex", alignItems: "center", justifyContent: "center"
            }}>
              <span style={{ color: "white", fontSize: 16 }}>🎓</span>
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 14, color: "#0f172a", letterSpacing: "-0.3px" }}>Teacher CRM</div>
              <div style={{ fontSize: 10, color: "#94a3b8" }}>Assessment Platform</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ padding: "14px 12px", flex: 1 }}>
          {navLinks.map(({ label, icon: Icon, path, badge }) => {
            const active = location.pathname === path
            return (
              <Link key={label} to={path} style={{ textDecoration: "none" }}>
                <div style={{
                  display: "flex", alignItems: "center", gap: 10,
                  padding: "9px 12px", borderRadius: 9, marginBottom: 3,
                  background: active ? "#f0fdf4" : "transparent",
                  color: active ? "#16a34a" : "#64748b",
                  fontWeight: active ? 600 : 400, fontSize: 13,
                  transition: "all 0.15s", cursor: "pointer"
                }}>
                  <Icon size={16} strokeWidth={active ? 2.5 : 1.8} />
                  <span style={{ flex: 1 }}>{label}</span>
                  {badge && (
                    <span style={{ background: "#22c55e", color: "#fff", borderRadius: 999, padding: "1px 7px", fontSize: 10, fontWeight: 700 }}>{badge}</span>
                  )}
                </div>
              </Link>
            )
          })}
        </nav>

        {/* AI Card */}
        <div style={{ margin: "0 12px 12px", borderRadius: 14, background: "linear-gradient(135deg, #16a34a, #15803d)", padding: "16px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Sparkles size={14} color="white" />
            </div>
            <div>
              <div style={{ color: "#fff", fontWeight: 700, fontSize: 12 }}>AI Assist</div>
              <div style={{ color: "rgba(255,255,255,0.6)", fontSize: 10 }}>Powered by Groq</div>
            </div>
          </div>
          <p style={{ color: "rgba(255,255,255,0.85)", fontSize: 11, marginBottom: 10, lineHeight: 1.5 }}>Get smart grading suggestions instantly</p>
          <button style={{ width: "100%", padding: "7px", borderRadius: 8, border: "none", background: "rgba(255,255,255,0.2)", color: "#fff", fontSize: 11, fontWeight: 600, cursor: "pointer" }}>
            Start Using ↗
          </button>
        </div>

        {/* Bottom */}
        <div style={{ padding: "0 12px 16px", borderTop: "1px solid #f1f5f9", paddingTop: 12 }}>
          <Link to="/settings" style={{ textDecoration: "none" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", borderRadius: 8, color: "#64748b", fontSize: 13, cursor: "pointer" }}>
              <Settings size={15} /><span>Settings</span>
            </div>
          </Link>
          <div onClick={handleLogout} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", borderRadius: 8, color: "#ef4444", fontSize: 13, cursor: "pointer" }}>
            <LogOut size={15} /><span>Logout</span>
          </div>
        </div>
      </aside>

      {/* ── MAIN ── */}
      <main style={{ marginLeft: 230, flex: 1, padding: "0 28px 48px", minWidth: 0 }}>

        {/* Topbar */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 0", borderBottom: "1px solid #f1f5f9", marginBottom: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, color: "#94a3b8", fontSize: 13 }}>
            <Calendar size={14} />
            <span>Wednesday, 26 February 2026</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 14px", borderRadius: 8, border: "1px solid #e2e8f0", background: "#fff", fontSize: 12, color: "#374151", cursor: "pointer", fontWeight: 500 }}>
              <StickyNote size={13} /> My Notes
            </button>
            <div style={{ position: "relative", cursor: "pointer" }}>
              <div style={{ width: 36, height: 36, borderRadius: "50%", background: "#f0fdf4", border: "1px solid #dcfce7", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Bell size={15} color="#16a34a" />
              </div>
              <div style={{ position: "absolute", top: 1, right: 1, width: 9, height: 9, background: "#22c55e", borderRadius: "50%", border: "2px solid #fff" }}></div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
              <div style={{ width: 36, height: 36, borderRadius: "50%", background: "linear-gradient(135deg, #22c55e, #16a34a)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: 14 }}>
                {user?.full_name?.charAt(0).toUpperCase()}
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#0f172a" }}>{user?.full_name}</div>
                <div style={{ fontSize: 11, color: "#94a3b8" }}>Teacher</div>
              </div>
            </div>
          </div>
        </div>

        {/* Welcome Banner */}
        <div style={{
          borderRadius: 18, background: "linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)",
          padding: "28px 32px", marginBottom: 24, position: "relative", overflow: "hidden"
        }}>
          <div style={{ position: "absolute", right: 60, top: -30, width: 140, height: 140, borderRadius: "50%", background: "rgba(34,197,94,0.15)" }}></div>
          <div style={{ position: "absolute", right: 170, top: 10, width: 100, height: 100, borderRadius: "50%", background: "rgba(59,130,246,0.12)" }}></div>
          <div style={{ position: "absolute", right: 30, top: 20, width: 90, height: 70, borderRadius: "40%", background: "rgba(168,85,247,0.15)", transform: "rotate(15deg)" }}></div>
          <div style={{ position: "absolute", right: 130, bottom: -15, width: 110, height: 55, borderRadius: "50%", background: "rgba(251,191,36,0.2)", transform: "rotate(-10deg)" }}></div>
          <h2 style={{ fontSize: 22, fontWeight: 700, color: "#0f172a", margin: "0 0 8px", letterSpacing: "-0.5px" }}>
            Good {getHour()}, {firstName} 👋
          </h2>
          <p style={{ color: "#475569", fontSize: 13, margin: 0, lineHeight: 1.7, maxWidth: 480 }}>
            You have 3 sessions pending review, 6 new submission uploads,<br />and 4 students flagged for follow-up today.
          </p>
        </div>

        {/* Metric Cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 22 }}>
          {[
            { label: "Total Sessions", value: "24", sub: "1% up from yesterday", icon: ClipboardList, iconBg: "#ede9fe", iconColor: "#7c3aed" },
            { label: "Active Submissions", value: "486", sub: "2% up from yesterday", icon: FileText, iconBg: "#dcfce7", iconColor: "#16a34a" },
            { label: "Success Rate", value: "90%", sub: "2.5% up from yesterday", icon: TrendingUp, iconBg: "#dbeafe", iconColor: "#2563eb" },
            { label: "Pending Review", value: "7", sub: "3 added today", icon: AlertCircle, iconBg: "#fef9c3", iconColor: "#d97706" },
          ].map(({ label, value, sub, icon: Icon, iconBg, iconColor }, i) => (
            <div key={i} style={{ background: "#fff", borderRadius: 14, padding: "18px 20px", border: "1px solid #f1f5f9", boxShadow: "0 1px 3px rgba(0,0,0,0.03)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                <span style={{ fontSize: 11, color: "#94a3b8", fontWeight: 500 }}>{label}</span>
                <div style={{ width: 36, height: 36, borderRadius: 9, background: iconBg, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Icon size={16} color={iconColor} strokeWidth={2} />
                </div>
              </div>
              <div style={{ fontSize: 30, fontWeight: 800, color: "#0f172a", letterSpacing: "-1px", marginBottom: 6 }}>{value}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <TrendingUp size={11} color="#22c55e" />
                <span style={{ fontSize: 11, color: "#22c55e", fontWeight: 500 }}>{sub}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Charts + Calendar */}
        <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 16, marginBottom: 20 }}>

          {/* Bar Chart */}
          <div style={{ background: "#fff", borderRadius: 14, padding: "20px 22px", border: "1px solid #f1f5f9", boxShadow: "0 1px 3px rgba(0,0,0,0.03)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#0f172a" }}>Groups Performance</div>
              </div>
              <div style={{ fontSize: 11, color: "#94a3b8", cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}>
                This Week <ChevronRight size={12} />
              </div>
            </div>
            <div style={{ display: "flex", gap: 14, marginBottom: 12 }}>
              {[["#8b5cf6", "Average Grade"], ["#22c55e", "On-time Submission Rate"]].map(([c, l]) => (
                <div key={l} style={{ display: "flex", alignItems: "center", gap: 5 }}>
                  <div style={{ width: 10, height: 10, borderRadius: 3, background: c }}></div>
                  <span style={{ fontSize: 11, color: "#64748b" }}>{l}</span>
                </div>
              ))}
            </div>
            <ResponsiveContainer width="100%" height={190}>
              <BarChart data={groupData} barSize={16} barGap={6}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f8fafc" vertical={false} />
                <XAxis dataKey="group" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} tickFormatter={v => `${v}%`} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="avgGrade" fill="#8b5cf6" radius={[5, 5, 0, 0]} name="avgGrade" />
                <Bar dataKey="submissionRate" fill="#22c55e" radius={[5, 5, 0, 0]} name="submissionRate" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Calendar */}
          <div style={{ background: "#fff", borderRadius: 14, padding: "20px 22px", border: "1px solid #f1f5f9", boxShadow: "0 1px 3px rgba(0,0,0,0.03)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: "#16a34a" }}>Today — 26 Feb 2026</div>
              <div style={{ display: "flex", gap: 4 }}>
                <button style={{ background: "#f8fafc", border: "1px solid #f1f5f9", borderRadius: 6, width: 26, height: 26, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
                  <ChevronLeft size={13} color="#94a3b8" />
                </button>
                <button style={{ background: "#f8fafc", border: "1px solid #f1f5f9", borderRadius: 6, width: 26, height: 26, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
                  <ChevronRight size={13} color="#94a3b8" />
                </button>
              </div>
            </div>

            {/* Week strip */}
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
              {weekDays.map(d => (
                <div key={d.date} onClick={() => setActiveDay(d.date)} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5, cursor: "pointer" }}>
                  <span style={{ fontSize: 10, color: "#94a3b8" }}>{d.short}</span>
                  <div style={{
                    width: 32, height: 32, borderRadius: "50%",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    background: activeDay === d.date ? "#16a34a" : "transparent",
                    color: activeDay === d.date ? "#fff" : "#374151",
                    fontSize: 13, fontWeight: activeDay === d.date ? 700 : 400,
                    transition: "all 0.15s"
                  }}>{d.date}</div>
                </div>
              ))}
            </div>

            {/* Sessions list */}
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {todaySessions.map((s, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 14px", borderRadius: 9, border: "1px solid #f1f5f9", background: "#fafafa" }}>
                  <span style={{ fontSize: 12, fontWeight: 500, color: "#374151" }}>{s.title}</span>
                  <span style={{ fontSize: 11, color: "#94a3b8", whiteSpace: "nowrap", marginLeft: 8 }}>{s.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Row */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 }}>

          {/* Follow Up */}
          <div style={{ background: "#fff", borderRadius: 14, padding: "20px 22px", border: "1px solid #f1f5f9", boxShadow: "0 1px 3px rgba(0,0,0,0.03)" }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#0f172a", marginBottom: 14 }}>Need Follow Up</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {followUps.map((s, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 34, height: 34, borderRadius: "50%", background: s.bg, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 11, color: s.color, flexShrink: 0 }}>
                    {s.initials}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: "#0f172a", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.name}</div>
                  </div>
                  <span style={{ fontSize: 10, fontWeight: 600, color: s.color, background: s.bg, padding: "3px 8px", borderRadius: 999, whiteSpace: "nowrap", flexShrink: 0 }}>{s.issue}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Assignments */}
          <div style={{ background: "#fff", borderRadius: 14, padding: "20px 22px", border: "1px solid #f1f5f9", boxShadow: "0 1px 3px rgba(0,0,0,0.03)" }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#0f172a", marginBottom: 14 }}>Assignments Progress</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {assignments.map((a, i) => (
                <div key={i}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                    <span style={{ fontSize: 12, fontWeight: 500, color: "#374151" }}>{a.title}</span>
                    <span style={{ fontSize: 11, color: "#94a3b8" }}>{a.submitted}/{a.total} submitted</span>
                  </div>
                  <div style={{ height: 7, background: "#f1f5f9", borderRadius: 999, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${(a.submitted / a.total) * 100}%`, background: a.color, borderRadius: 999 }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* AI Recommendations */}
          <div style={{ background: "#fff", borderRadius: 14, padding: "20px 22px", border: "1px solid #f1f5f9", boxShadow: "0 1px 3px rgba(0,0,0,0.03)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 14 }}>
              <Sparkles size={15} color="#16a34a" />
              <span style={{ fontSize: 14, fontWeight: 700, color: "#0f172a" }}>AI Recommendations</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {aiRecs.map((r, i) => (
                <div key={i} style={{ padding: "10px 12px", borderRadius: 10, background: "#f8fafc", border: "1px solid #f1f5f9", cursor: "pointer" }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: "#0f172a", marginBottom: 3 }}>{r.text}</div>
                  <div style={{ fontSize: 11, color: "#94a3b8" }}>{r.sub}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}