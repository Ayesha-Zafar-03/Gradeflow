import DashboardHome from './DashboardHome'

export default function Dashboard({ children }) {
  return children || <DashboardHome />
}