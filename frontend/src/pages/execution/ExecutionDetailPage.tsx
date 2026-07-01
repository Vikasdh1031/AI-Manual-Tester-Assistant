import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ArrowLeft, CheckCircle, XCircle, MinusCircle, Circle, Flag } from 'lucide-react'
import { executionsApi } from '../../api'
import { TestExecution, TestExecutionResult } from '../../types'
import { Badge, Spinner, ProgressBar, Modal } from '../../components/common'

const STATUS_OPTIONS = [
  { value: 'PASS', label: 'Pass', icon: CheckCircle, color: 'text-green-600' },
  { value: 'FAIL', label: 'Fail', icon: XCircle, color: 'text-red-500' },
  { value: 'BLOCKED', label: 'Blocked', icon: MinusCircle, color: 'text-orange-500' },
  { value: 'NOT_EXECUTED', label: 'Not Run', icon: Circle, color: 'text-gray-400' },
]

function ResultRow({ result, onUpdate }: { result: TestExecutionResult; onUpdate: (r: TestExecutionResult) => void }) {
  const [open, setOpen] = useState(false)
  const [notes, setNotes] = useState(result.notes || '')
  const [actualResult, setActualResult] = useState(result.actualResult || '')
  const [saving, setSaving] = useState(false)

  const setStatus = async (status: string) => {
    setSaving(true)
    try {
      // optimistic
      onUpdate({ ...result, status: status as TestExecutionResult['status'] })
    } finally {
      setSaving(false)
    }
  }

  const saveNotes = async () => {
    setSaving(true)
    try {
      onUpdate({ ...result, notes, actualResult })
      setOpen(false)
    } finally {
      setSaving(false)
    }
  }

  const statusCfg = STATUS_OPTIONS.find(s => s.value === result.status) || STATUS_OPTIONS[3]
  const StatusIcon = statusCfg.icon

  return (
    <div className={`border-b border-gray-100 dark:border-gray-800 last:border-0 ${result.status === 'FAIL' ? 'bg-red-50/30 dark:bg-red-900/5' : ''}`}>
      <div className="flex items-center gap-3 px-4 py-3">
        <StatusIcon size={18} className={`${statusCfg.color} shrink-0`} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-gray-400">{result.testCaseIdDisplay}</span>
          </div>
          <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{result.testCaseTitle}</p>
          {result.notes && <p className="text-xs text-gray-500 truncate mt-0.5">{result.notes}</p>}
        </div>
        {/* Quick Status Buttons */}
        <div className="flex items-center gap-1 shrink-0">
          {STATUS_OPTIONS.map(opt => {
            const Icon = opt.icon
            return (
              <button
                key={opt.value}
                onClick={() => setStatus(opt.value)}
                title={opt.label}
                className={`p-1.5 rounded-lg transition-colors ${result.status === opt.value ? `${opt.color} bg-gray-100 dark:bg-gray-800` : 'text-gray-300 dark:text-gray-600 hover:text-gray-500'}`}
              >
                <Icon size={16} />
              </button>
            )
          })}
          <button onClick={() => setOpen(true)} className="p-1.5 rounded-lg text-gray-400 hover:text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20 ml-1" title="Add notes">
            <Flag size={14} />
          </button>
        </div>
      </div>

      {/* Notes Modal-like inline panel */}
      {open && (
        <div className="px-4 pb-3 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-100 dark:border-gray-800">
          <div className="pt-3 space-y-2">
            <div>
              <label className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1 block">Actual Result</label>
              <textarea value={actualResult} onChange={e => setActualResult(e.target.value)}
                rows={2} className="input text-sm resize-none" placeholder="What actually happened?" />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1 block">Notes</label>
              <textarea value={notes} onChange={e => setNotes(e.target.value)}
                rows={2} className="input text-sm resize-none" placeholder="Any additional notes…" />
            </div>
            <div className="flex gap-2 justify-end">
              <button onClick={() => setOpen(false)} className="text-xs text-gray-500 hover:text-gray-700 px-3 py-1.5">Cancel</button>
              <button onClick={saveNotes} disabled={saving} className="btn-primary text-xs py-1.5 px-3">
                {saving ? <Spinner size={12} /> : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default function ExecutionDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [execution, setExecution] = useState<TestExecution | null>(null)
  const [loading, setLoading] = useState(true)
  const [completing, setCompleting] = useState(false)

  const load = () => {
    executionsApi.getById(Number(id))
      .then(r => setExecution(r.data.data))
      .catch(() => toast.error('Execution not found'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [id])

  const handleResultUpdate = async (updated: TestExecutionResult) => {
    if (!execution) return
    try {
      await executionsApi.updateResult(execution.id, updated.id, {
        status: updated.status,
        notes: updated.notes,
        actualResult: updated.actualResult,
      })
      // Refresh
      const res = await executionsApi.getById(execution.id)
      setExecution(res.data.data)
    } catch { toast.error('Failed to update result') }
  }

  const handleComplete = async () => {
    if (!execution) return
    setCompleting(true)
    try {
      const res = await executionsApi.complete(execution.id)
      setExecution(res.data.data)
      toast.success('Execution marked as complete!')
    } catch { toast.error('Failed to complete') }
    finally { setCompleting(false) }
  }

  if (loading) return <div className="flex justify-center py-20"><Spinner size={32} /></div>
  if (!execution) return <div className="text-center text-gray-500 py-20">Not found</div>

  const passRate = execution.totalCases > 0 ? Math.round((execution.passed / execution.totalCases) * 100) : 0

  return (
    <div>
      <div className="flex items-center gap-2 mb-6">
        <Link to="/executions" className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
          <ArrowLeft size={20} />
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <Badge label={execution.status} />
            {execution.environment && <span className="text-xs text-gray-400">{execution.environment}</span>}
            {execution.buildVersion && <span className="text-xs text-gray-400">Build {execution.buildVersion}</span>}
          </div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">{execution.title}</h1>
        </div>
        {execution.status === 'IN_PROGRESS' && (
          <button onClick={handleComplete} disabled={completing} className="btn-primary">
            {completing ? <Spinner size={15} /> : <><CheckCircle size={15} /> Complete</>}
          </button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        {[
          { label: 'Total', value: execution.totalCases, color: 'text-gray-600' },
          { label: 'Passed', value: execution.passed, color: 'text-green-600' },
          { label: 'Failed', value: execution.failed, color: 'text-red-500' },
          { label: 'Blocked', value: execution.blocked, color: 'text-orange-500' },
          { label: 'Not Run', value: execution.notExecuted, color: 'text-gray-400' },
        ].map(s => (
          <div key={s.label} className="card p-4 text-center">
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="card mb-4 p-4">
        <div className="flex items-center justify-between mb-2 text-sm">
          <span className="text-gray-500">Progress</span>
          <span className="font-medium text-gray-700 dark:text-gray-300">{passRate}% pass rate</span>
        </div>
        <ProgressBar value={execution.passed} max={execution.totalCases} color="green" />
      </div>

      {/* Results */}
      <div className="card overflow-hidden">
        <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900 dark:text-white">Test Results</h2>
          <p className="text-xs text-gray-400">Click status icons to update · Flag icon to add notes</p>
        </div>
        {execution.results.map(result => (
          <ResultRow key={result.id} result={result} onUpdate={handleResultUpdate} />
        ))}
      </div>
    </div>
  )
}
