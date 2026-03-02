import { useState } from "react"
import { useAuth } from "../context/AuthContext"
import { useNavigate, useLocation, Link } from "react-router-dom"
import Analytics from './Analytics'

import {
  LayoutDashboard, ClipboardList, Bell, Settings, LogOut, Sparkles,
  Calendar, User, GraduationCap, ArrowRight
} from "lucide-react"

export default function DashboardHome() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [activeDay, setActiveDay] = useState(new Date().getDate())

  const handleLogout = async () => {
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

  const navLinks = [
    { label: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
    { label: "Sessions", icon: ClipboardList, path: "/dashboard/sessions" },
    { label: "Notifications", icon: Bell, path: "/dashboard/notifications", badge: 3 },
  ]

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "'Inter', sans-serif", background: "rgb(232,245,189)" }}>
      
      {/* ── SIDEBAR ── */}
      <aside style={{
        width: 230, minHeight: "100vh", background: "#fff",
        borderRight: "1px solid rgb(199,234,187)", display: "flex", flexDirection: "column",
        position: "fixed", left: 0, top: 0, bottom: 0,
        padding: "20px 0"
      }}>
        {/* Logo */}
        <div style={{ padding: "0 20px 24px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 12,
              background: "linear-gradient(135deg, rgb(132,177,121), rgb(162,203,139))",
              display: "flex", alignItems: "center", justifyContent: "center"
            }}>
              <GraduationCap size={18} color="white" />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 14, color: "#0f172a" }}>Teacher CRM</div>
              <div style={{ fontSize: 10, color: "#94a3b8" }}>Assessment Platform</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: "0 12px" }}>
          {navLinks.map(({ label, icon: Icon, path, badge }) => {
            const active = location.pathname === path
            return (
              <Link key={label} to={path} style={{ textDecoration: "none" }}>
                <div style={{
                  display: "flex", alignItems: "center", gap: 10,
                  padding: "10px 14px", borderRadius: 10, marginBottom: 6,
                  background: active ? "rgb(199,234,187)" : "transparent",
                  color: active ? "rgb(132,177,121)" : "#64748b",
                  fontWeight: active ? 600 : 400, fontSize: 13,
                  cursor: "pointer", transition: "all 0.2s"
                }}>
                  <Icon size={16} strokeWidth={active ? 2.5 : 1.8} />
                  <span style={{ flex: 1 }}>{label}</span>
                  {badge && (
                    <span style={{ background: "rgb(132,177,121)", color: "#fff", borderRadius: 999, padding: "1px 7px", fontSize: 10, fontWeight: 700 }}>{badge}</span>
                  )}
                </div>
              </Link>
            )
          })}
        </nav>

        {/* AI Assist Card */}
        <div style={{ margin: "12px", borderRadius: 14, background: "linear-gradient(135deg, rgb(132,177,121), rgb(162,203,139))", padding: "16px" }}>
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
          <button style={{
            width: "100%", padding: "7px", borderRadius: 8, border: "none",
            background: "rgba(255,255,255,0.2)", color: "#fff", fontSize: 11, fontWeight: 600,
            cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 4
          }}>
            Start Using <ArrowRight size={12} />
          </button>
        </div>

        {/* Bottom */}
        <div style={{ padding: "0 12px 16px", borderTop: "1px solid rgb(199,234,187)", paddingTop: 12 }}>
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
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 0", borderBottom: "1px solid rgb(199,234,187)", marginBottom: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, color: "#94a3b8", fontSize: 13 }}>
            <Calendar size={14} />
            <span>{new Date().toLocaleDateString()}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
            <div style={{ width: 36, height: 36, borderRadius: "50%", background: "rgb(132,177,121)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: 14 }}>
              <User size={16} color="white" />
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#0f172a" }}>{user?.full_name}</div>
              <div style={{ fontSize: 11, color: "#64748b" }}>Teacher</div>
            </div>
          </div>
        </div>

        {/* Welcome Banner */}
        <div style={{
          borderRadius: 18, background: "linear-gradient(135deg, rgb(199,234,187), rgb(232,245,189))",
          padding: "28px 32px", marginBottom: 24, position: "relative", overflow: "hidden", boxShadow: "0 4px 16px rgba(0,0,0,0.05)"
        }}>
          <h2 style={{ fontSize: 22, fontWeight: 700, color: "#0f172a", margin: "0 0 8px", letterSpacing: "-0.5px" }}>
            Good {getHour()}, {firstName} 👋
          </h2>
          <p style={{ color: "#475569", fontSize: 13, margin: 0, lineHeight: 1.7, maxWidth: 480 }}>
            Overview of your grading activity and student performance
          </p>
        </div>

        {/* Analytics Component */}
        <div style={{ marginTop: 24 }}>
          <Analytics />
        </div>
      </main>
    </div>
  )
}