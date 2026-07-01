import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { Play, Plus, Search, CheckCircle } from 'lucide-react'
import { executionsApi, testCasesApi } from '../../api'
import { TestExecution, TestCase } from '../../types'
import { PageHeader, Badge, EmptyState, Spinner, Modal, ProgressBar } from '../../components/common'

export default function ExecutionsPage() {
  const [items, setItems] = useState<TestExecution[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(0)
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [allTestCases, setAllTestCases] = useState<TestCase[]>([])
  const [selectedIds, setSelectedIds] = useState<number[]>([])
  const [tcQ, setTcQ] = useState('')
  const [creating, setCreating] = useState(false)

  const form = useForm<{ title: string; description: string; environment: string; browser: string; os: string; buildVersion: string }>()

  const load = async (p = 0) => {
    setLoading(true)
    try {
      const res = await executionsApi.getAll(p, 10)
      setItems(res.data.data.content)
      setTotal(res.data.data.totalElements)
      setPage(p)
    } catch { toast.error('Failed to load') }
    finally { setLoading(false) }
  }

  const loadTestCases = async (q = '') => {
    try {
      const res = await testCasesApi.search(0, 100, q || undefined)
      setAllTestCases(res.data.data.content)
    } catch {}
  }

  useEffect(() => { load() }, [])

  const openCreate = () => {
    setShowCreate(true)
    loadTestCases()
  }

  const onSubmit = async (data: { title: string; description: string; environment: string; browser: string; os: string; buildVersion: string }) => {
    if (selectedIds.length === 0) { toast.error('Select at least one test case'); return }
    setCreating(true)
    try {
      await executionsApi.create({ ...data, testCaseIds: selectedIds })
      toast.success('Execution created!')
      setShowCreate(false)
      form.reset()
      setSelectedIds([])
      load(0)
    } catch { toast.error('Failed to create execution') }
    finally { setCreating(false) }
  }

  const toggleTc = (id: number) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id])
  }

  const filteredTcs = allTestCases.filter(tc =>
    tc.title.toLowerCase().includes(tcQ.toLowerCase()) ||
    tc.testCaseIdDisplay.toLowerCase().includes(tcQ.toLowerCase())
  )

  const totalPages = Math.ceil(total / 10)

  return (
    <div>
      <PageHeader
        title="Test Executions"
        subtitle="Execute test cases and track results"
        actions={
          <button onClick={openCreate} className="btn-primary">
            <Plus size={16} /> New Execution
          </button>
        }
      />

      {loading ? (
        <div className="flex justify-center py-16"><Spinner size={32} /></div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={Play}
          title="No executions yet"
          description="Create a new test execution run by selecting test cases to execute."
          action={<button onClick={openCreate} className="btn-primary"><Plus size={16} /> New Execution</button>}
        />
      ) : (
        <>
          <div className="space-y-4">
            {items.map(ex => {
              const passRate = ex.totalCases > 0 ? Math.round((ex.passed / ex.totalCases) * 100) : 0
              return (
                <Link key={ex.id} to={`/executions/${ex.id}`}
                  className="card p-5 block hover:shadow-md transition-shadow group">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400">
                        {ex.title}
                      </h3>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {ex.environment && `${ex.environment} · `}
                        {ex.browser && `${ex.browser} · `}
                        {new Date(ex.startedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge label={ex.status} />
                  </div>
                  <div className="flex items-center gap-4 text-sm mb-2">
                    <span className="text-green-600 font-medium">{ex.passed} passed</span>
                    <span className="text-red-500 font-medium">{ex.failed} failed</span>
                    <span className="text-orange-500 font-medium">{ex.blocked} blocked</span>
                    <span className="text-gray-400">{ex.notExecuted} pending</span>
                    <span className="text-gray-500 ml-auto">{ex.totalCases} total · {passRate}% pass rate</span>
                  </div>
                  <ProgressBar value={ex.passed} max={ex.totalCases} color="green" />
                </Link>
              )
            })}
          </div>
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-6">
              <button onClick={() => load(page - 1)} disabled={page === 0} className="btn-secondary py-1 px-3 text-xs disabled:opacity-40">Prev</button>
              <span className="text-sm text-gray-600 dark:text-gray-400">{page + 1} / {totalPages}</span>
              <button onClick={() => load(page + 1)} disabled={page >= totalPages - 1} className="btn-secondary py-1 px-3 text-xs disabled:opacity-40">Next</button>
            </div>
          )}
        </>
      )}

      {/* Create Execution Modal */}
      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="New Test Execution" size="xl">
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className="label">Execution Title *</label>
            <input {...form.register('title', { required: 'Required' })} className="input" placeholder="e.g. Sprint 5 Regression — Build 2.3.1" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div>
              <label className="label">Environment</label>
              <input {...form.register('environment')} className="input" placeholder="QA / Staging" />
            </div>
            <div>
              <label className="label">Browser</label>
              <input {...form.register('browser')} className="input" placeholder="Chrome 125" />
            </div>
            <div>
              <label className="label">OS</label>
              <input {...form.register('os')} className="input" placeholder="Windows 11" />
            </div>
            <div>
              <label className="label">Build Version</label>
              <input {...form.register('buildVersion')} className="input" placeholder="2.3.1" />
            </div>
          </div>

          {/* Test Case Selector */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="label mb-0">Select Test Cases *</label>
              <span className="text-xs text-gray-500">{selectedIds.length} selected</span>
            </div>
            <div className="relative mb-2">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={tcQ}
                onChange={e => { setTcQ(e.target.value); loadTestCases(e.target.value) }}
                className="input pl-9 text-sm"
                placeholder="Filter test cases…"
              />
            </div>
            <div className="border border-gray-200 dark:border-gray-700 rounded-xl max-h-56 overflow-y-auto">
              {filteredTcs.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-6">No test cases found</p>
              ) : (
                filteredTcs.map(tc => (
                  <label key={tc.id}
                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer border-b border-gray-100 dark:border-gray-800 last:border-0">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(tc.id)}
                      onChange={() => toggleTc(tc.id)}
                      className="rounded border-gray-300 text-primary-600"
                    />
                    <span className="font-mono text-xs text-gray-400 w-20 shrink-0">{tc.testCaseIdDisplay}</span>
                    <span className="text-sm text-gray-800 dark:text-gray-200 flex-1 truncate">{tc.title}</span>
                    <Badge label={tc.priority} />
                  </label>
                ))
              )}
            </div>
            {selectedIds.length > 0 && (
              <p className="text-xs text-primary-600 dark:text-primary-400 mt-1 flex items-center gap-1">
                <CheckCircle size={12} /> {selectedIds.length} test case{selectedIds.length !== 1 ? 's' : ''} selected
              </p>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-gray-100 dark:border-gray-800">
            <button type="button" onClick={() => setShowCreate(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={creating || selectedIds.length === 0} className="btn-primary">
              {creating ? <><Spinner size={15} /> Creating…</> : <><Play size={15} /> Start Execution</>}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
