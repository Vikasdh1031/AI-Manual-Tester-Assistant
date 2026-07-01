import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { TestTube2, Plus, Search, Trash2, Copy, Filter } from 'lucide-react'
import { testCasesApi } from '../../api'
import { TestCase } from '../../types'
import { PageHeader, Badge, EmptyState, Spinner, Modal, Select } from '../../components/common'
import TestCaseForm from './TestCaseForm'

const TYPE_OPTIONS = [
  { value: '', label: 'All Types' },
  { value: 'FUNCTIONAL', label: 'Functional' },
  { value: 'NEGATIVE', label: 'Negative' },
  { value: 'BOUNDARY', label: 'Boundary' },
  { value: 'SECURITY', label: 'Security' },
  { value: 'REGRESSION', label: 'Regression' },
  { value: 'SMOKE', label: 'Smoke' },
  { value: 'ACCESSIBILITY', label: 'Accessibility' },
  { value: 'COMPATIBILITY', label: 'Compatibility' },
  { value: 'USABILITY', label: 'Usability' },
]

const PRIORITY_OPTIONS = [
  { value: '', label: 'All Priorities' },
  { value: 'CRITICAL', label: 'Critical' },
  { value: 'HIGH', label: 'High' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'LOW', label: 'Low' },
]

export default function TestCasesPage() {
  const [items, setItems] = useState<TestCase[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(0)
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [type, setType] = useState('')
  const [priority, setPriority] = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const [editItem, setEditItem] = useState<TestCase | null>(null)

  const load = async (p = 0) => {
    setLoading(true)
    try {
      const res = await testCasesApi.search(p, 20, q || undefined, type || undefined, priority || undefined)
      setItems(res.data.data.content)
      setTotal(res.data.data.totalElements)
      setPage(p)
    } catch { toast.error('Failed to load test cases') }
    finally { setLoading(false) }
  }

  useEffect(() => { load(0) }, [type, priority])

  const handleSearch = (e: React.FormEvent) => { e.preventDefault(); load(0) }

  const handleDelete = async (id: number, e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation()
    if (!confirm('Archive this test case?')) return
    try { await testCasesApi.delete(id); toast.success('Archived'); load(page) }
    catch { toast.error('Failed to delete') }
  }

  const handleDuplicate = async (id: number, e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation()
    try { await testCasesApi.duplicate(id); toast.success('Duplicated!'); load(page) }
    catch { toast.error('Duplicate failed') }
  }

  const totalPages = Math.ceil(total / 20)

  return (
    <div>
      <PageHeader
        title="Test Case Library"
        subtitle={`${total} test cases`}
        actions={
          <button onClick={() => setShowCreate(true)} className="btn-primary">
            <Plus size={16} /> New Test Case
          </button>
        }
      />

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <form onSubmit={handleSearch} className="flex gap-2 flex-1 min-w-48">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={q} onChange={e => setQ(e.target.value)} className="input pl-9" placeholder="Search test cases…" />
          </div>
          <button type="submit" className="btn-secondary"><Search size={15} /></button>
        </form>
        <Select value={type} onChange={v => setType(v)} options={TYPE_OPTIONS} className="w-40" />
        <Select value={priority} onChange={v => setPriority(v)} options={PRIORITY_OPTIONS} className="w-36" />
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Spinner size={32} /></div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={TestTube2}
          title="No test cases found"
          description="Generate test cases from a requirement or create them manually."
          action={
            <div className="flex gap-2">
              <Link to="/requirements" className="btn-secondary">From Requirement</Link>
              <button onClick={() => setShowCreate(true)} className="btn-primary"><Plus size={16} /> Create Manually</button>
            </div>
          }
        />
      ) : (
        <>
          <div className="card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">ID</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Title</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase hidden md:table-cell">Type</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase hidden lg:table-cell">Priority</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase hidden lg:table-cell">Severity</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase hidden xl:table-cell">Est.</th>
                  <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {items.map(tc => (
                  <tr key={tc.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs text-gray-500 dark:text-gray-400">{tc.testCaseIdDisplay}</span>
                    </td>
                    <td className="px-4 py-3">
                      <Link to={`/test-cases/${tc.id}`} className="font-medium text-gray-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400 line-clamp-1">
                        {tc.title}
                      </Link>
                      {tc.steps?.length > 0 && (
                        <span className="text-xs text-gray-400 ml-0">{tc.steps.length} steps</span>
                      )}
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell"><Badge label={tc.type} /></td>
                    <td className="px-4 py-3 hidden lg:table-cell"><Badge label={tc.priority} /></td>
                    <td className="px-4 py-3 hidden lg:table-cell"><Badge label={tc.severity} /></td>
                    <td className="px-4 py-3 hidden xl:table-cell">
                      <span className="text-xs text-gray-500">{tc.estimatedTimeMinutes}m</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={e => handleDuplicate(tc.id, e)}
                          className="p-1.5 rounded text-gray-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                          title="Duplicate"
                        >
                          <Copy size={14} />
                        </button>
                        <button
                          onClick={() => setEditItem(tc)}
                          className="p-1.5 rounded text-gray-400 hover:text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors"
                          title="Edit"
                        >
                          <Filter size={14} />
                        </button>
                        <button
                          onClick={e => handleDelete(tc.id, e)}
                          className="p-1.5 rounded text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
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

      {/* Create/Edit Modal */}
      <Modal
        isOpen={showCreate || !!editItem}
        onClose={() => { setShowCreate(false); setEditItem(null) }}
        title={editItem ? 'Edit Test Case' : 'Create Test Case'}
        size="xl"
      >
        <TestCaseForm
          initial={editItem || undefined}
          onSave={() => { setShowCreate(false); setEditItem(null); load(page) }}
          onCancel={() => { setShowCreate(false); setEditItem(null) }}
        />
      </Modal>
    </div>
  )
}
