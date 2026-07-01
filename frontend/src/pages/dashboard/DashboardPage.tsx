import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FileText, TestTube2, Play, Bug, CheckCircle, XCircle, AlertTriangle, TrendingUp } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { dashboardApi } from '../../api'
import { DashboardStats } from '../../types'
import { StatCard, Badge, Spinner, PageHeader } from '../../components/common'

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    dashboardApi.get()
      .then(r => setStats(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <Spinner size={32} />
    </div>
  )

  if (!stats) return null

  const passRate = stats.totalPassed + stats.totalFailed > 0
    ? Math.round((stats.totalPassed / (stats.totalPassed + stats.totalFailed)) * 100)
    : 0

  const pieData = [
    { name: 'Passed', value: Number(stats.totalPassed), color: '#22c55e' },
    { name: 'Failed', value: Number(stats.totalFailed), color: '#ef4444' },
  ].filter(d => d.value > 0)

  const recentBar = stats.recentExecutions.slice(0, 5).map(e => ({
    name: e.title.length > 14 ? e.title.slice(0, 14) + '…' : e.title,
    Pass: e.passed,
    Fail: e.failed,
    Blocked: e.totalCases - e.passed - e.failed,
  }))

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle="Your QA activity at a glance"
      />

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Requirements" value={stats.totalRequirements} icon={FileText} color="blue" />
        <StatCard label="Test Cases" value={stats.totalTestCases} icon={TestTube2} color="purple" />
        <StatCard label="Executions" value={stats.totalExecutions} icon={Play} color="orange" />
        <StatCard label="Open Bugs" value={stats.openBugs} icon={Bug} color="red" />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Bugs" value={stats.totalBugs} icon={AlertTriangle} color="yellow" />
        <StatCard label="Passed" value={stats.totalPassed} icon={CheckCircle} color="green" />
        <StatCard label="Failed" value={stats.totalFailed} icon={XCircle} color="red" />
        <StatCard label="Pass Rate" value={`${passRate}%`} icon={TrendingUp} color="green" />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Execution Bar Chart */}
        <div className="card p-5 lg:col-span-2">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Recent Execution Results</h3>
          {recentBar.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={recentBar} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="Pass" fill="#22c55e" radius={[3, 3, 0, 0]} />
                <Bar dataKey="Fail" fill="#ef4444" radius={[3, 3, 0, 0]} />
                <Bar dataKey="Blocked" fill="#f97316" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[200px] flex items-center justify-center text-gray-400 text-sm">
              No execution data yet
            </div>
          )}
        </div>

        {/* Pie Chart */}
        <div className="card p-5">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Overall Pass/Fail</h3>
          {pieData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={70} dataKey="value">
                    {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex justify-center gap-4 mt-2">
                {pieData.map(d => (
                  <div key={d.name} className="flex items-center gap-1.5 text-xs text-gray-600 dark:text-gray-400">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ background: d.color }} />
                    {d.name}: {d.value}
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-[160px] flex items-center justify-center text-gray-400 text-sm">
              No data yet
            </div>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Executions */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900 dark:text-white">Recent Executions</h3>
            <Link to="/executions" className="text-xs text-primary-600 dark:text-primary-400 hover:underline">View all</Link>
          </div>
          {stats.recentExecutions.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-6">No executions yet</p>
          ) : (
            <div className="space-y-3">
              {stats.recentExecutions.map(e => (
                <Link key={e.id} to={`/executions/${e.id}`}
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors group">
                  <div className="min-w-0 mr-3">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate group-hover:text-primary-600 dark:group-hover:text-primary-400">{e.title}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{new Date(e.startedAt).toLocaleDateString()}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs text-green-600 font-medium">{e.passed}✓</span>
                    <span className="text-xs text-red-500 font-medium">{e.failed}✗</span>
                    <Badge label={e.status} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Recent Bugs */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900 dark:text-white">Recent Bug Reports</h3>
            <Link to="/bugs" className="text-xs text-primary-600 dark:text-primary-400 hover:underline">View all</Link>
          </div>
          {stats.recentBugs.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-6">No bugs reported yet</p>
          ) : (
            <div className="space-y-3">
              {stats.recentBugs.map(b => (
                <Link key={b.id} to={`/bugs/${b.id}`}
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors group">
                  <div className="min-w-0 mr-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-gray-400">{b.bugIdDisplay}</span>
                    </div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate group-hover:text-primary-600 dark:group-hover:text-primary-400">{b.title}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge label={b.severity} />
                    <Badge label={b.status} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
