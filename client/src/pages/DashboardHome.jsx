import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line
} from 'recharts'
import MetricCard from '../components/MetricCard'

const scoreData = [
  { range: '0-20', count: 3 },
  { range: '20-40', count: 8 },
  { range: '40-60', count: 15 },
  { range: '60-80', count: 24 },
  { range: '80-100', count: 18 },
]

const volumeData = [
  { day: 'Mon', submissions: 12 },
  { day: 'Tue', submissions: 19 },
  { day: 'Wed', submissions: 8 },
  { day: 'Thu', submissions: 25 },
  { day: 'Fri', submissions: 31 },
  { day: 'Sat', submissions: 14 },
  { day: 'Sun', submissions: 7 },
]

const recentSessions = [
  { id: 1, title: 'Math Test - Grade 8', status: 'completed', submissions: 32, created: '2026-02-20' },
  { id: 2, title: 'Physics Quiz - Chapter 3', status: 'grading', submissions: 18, created: '2026-02-22' },
  { id: 3, title: 'English Essay - Term 1', status: 'draft', submissions: 0, created: '2026-02-24' },
  { id: 4, title: 'Chemistry Lab Report', status: 'review_required', submissions: 25, created: '2026-02-23' },
  { id: 5, title: 'Biology MCQ Test', status: 'error', submissions: 10, created: '2026-02-21' },
]

const statusColors = {
  draft: 'bg-gray-100 text-gray-600',
  uploading: 'bg-yellow-100 text-yellow-600',
  queued: 'bg-blue-100 text-blue-600',
  grading: 'bg-blue-100 text-blue-600',
  review_required: 'bg-orange-100 text-orange-600',
  completed: 'bg-green-100 text-green-600',
  archived: 'bg-gray-100 text-gray-500',
  error: 'bg-red-100 text-red-600',
}

export default function DashboardHome() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard title="Total Sessions" value="24" icon="📋" color="bg-blue-50" />
        <MetricCard title="Active Jobs" value="3" icon="⚡" color="bg-yellow-50" />
        <MetricCard title="Average Score" value="72%" icon="📊" color="bg-green-50" />
        <MetricCard title="Total Submissions" value="486" icon="📄" color="bg-purple-50" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Score Distribution</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={scoreData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="range" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#1E3A5F" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Submission Volume (Last 7 Days)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={volumeData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Line type="monotone" dataKey="submissions" stroke="#1E3A5F" strokeWidth={2} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Sessions */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <h3 className="text-sm font-semibold text-gray-700">Recent Sessions</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Title</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Status</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Submissions</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Created At</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {recentSessions.map((session) => (
                <tr key={session.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-800">{session.title}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[session.status]}`}>
                      {session.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{session.submissions}</td>
                  <td className="px-6 py-4 text-gray-600">{session.created}</td>
                  <td className="px-6 py-4">
                    <button className="text-[#1E3A5F] hover:underline text-xs font-medium">View</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}