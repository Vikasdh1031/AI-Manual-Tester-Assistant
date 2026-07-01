import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ArrowLeft, Edit, Copy, Trash2, Clock, Tag } from 'lucide-react'
import { testCasesApi } from '../../api'
import { TestCase } from '../../types'
import { Badge, Spinner, Modal } from '../../components/common'
import TestCaseForm from './TestCaseForm'

export default function TestCaseDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [tc, setTc] = useState<TestCase | null>(null)
  const [loading, setLoading] = useState(true)
  const [showEdit, setShowEdit] = useState(false)

  const load = () => {
    testCasesApi.getById(Number(id))
      .then(r => setTc(r.data.data))
      .catch(() => toast.error('Test case not found'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [id])

  const handleDuplicate = async () => {
    try {
      await testCasesApi.duplicate(Number(id))
      toast.success('Duplicated!')
      navigate('/test-cases')
    } catch { toast.error('Duplicate failed') }
  }

  const handleDelete = async () => {
    if (!confirm('Archive this test case?')) return
    try {
      await testCasesApi.delete(Number(id))
      toast.success('Archived')
      navigate('/test-cases')
    } catch { toast.error('Delete failed') }
  }

  if (loading) return <div className="flex justify-center py-20"><Spinner size={32} /></div>
  if (!tc) return <div className="text-center text-gray-500 py-20">Not found</div>

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center gap-2 mb-6">
        <Link to="/test-cases" className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
          <ArrowLeft size={20} />
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-mono text-sm text-gray-400">{tc.testCaseIdDisplay}</span>
            <Badge label={tc.status} />
            <Badge label={tc.priority} />
            <Badge label={tc.severity} />
          </div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">{tc.title}</h1>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleDuplicate} className="btn-secondary py-1.5 px-3 text-xs"><Copy size={14} /> Clone</button>
          <button onClick={() => setShowEdit(true)} className="btn-secondary py-1.5 px-3 text-xs"><Edit size={14} /> Edit</button>
          <button onClick={handleDelete} className="btn-danger py-1.5 px-3 text-xs"><Trash2 size={14} /> Archive</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {/* Meta */}
          <div className="card p-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div><span className="text-gray-400 block text-xs mb-1">Type</span><Badge label={tc.type} /></div>
              <div><span className="text-gray-400 block text-xs mb-1">Category</span><span className="font-medium text-gray-700 dark:text-gray-300">{tc.category || '—'}</span></div>
              <div className="flex items-center gap-1">
                <span className="text-gray-400 block text-xs mb-1">Est. Time</span>
                <span className="font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1 mt-auto">
                  <Clock size={13} className="text-gray-400" /> {tc.estimatedTimeMinutes}m
                </span>
              </div>
              <div><span className="text-gray-400 block text-xs mb-1">Version</span><span className="font-medium">v{tc.version}</span></div>
            </div>
          </div>

          {/* Description */}
          {tc.description && (
            <div className="card p-4">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2 text-sm">Description</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300">{tc.description}</p>
            </div>
          )}

          {/* Preconditions */}
          {tc.preconditions && (
            <div className="card p-4 border-l-4 border-l-yellow-400">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2 text-sm">Preconditions</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 whitespace-pre-line">{tc.preconditions}</p>
            </div>
          )}

          {/* Steps */}
          {tc.steps?.length > 0 && (
            <div className="card overflow-hidden">
              <div className="p-4 border-b border-gray-100 dark:border-gray-800">
                <h3 className="font-semibold text-gray-900 dark:text-white text-sm">Test Steps</h3>
              </div>
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-800">
                  <tr>
                    <th className="text-left px-4 py-2.5 text-xs font-medium text-gray-500 w-10">#</th>
                    <th className="text-left px-4 py-2.5 text-xs font-medium text-gray-500">Action</th>
                    <th className="text-left px-4 py-2.5 text-xs font-medium text-gray-500 hidden md:table-cell">Test Data</th>
                    <th className="text-left px-4 py-2.5 text-xs font-medium text-gray-500 hidden lg:table-cell">Expected Outcome</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {tc.steps.map(step => (
                    <tr key={step.stepNumber} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                      <td className="px-4 py-3 text-gray-400 font-mono text-xs">{step.stepNumber}</td>
                      <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{step.action}</td>
                      <td className="px-4 py-3 text-gray-500 dark:text-gray-400 hidden md:table-cell font-mono text-xs">{step.testData || '—'}</td>
                      <td className="px-4 py-3 text-gray-500 dark:text-gray-400 hidden lg:table-cell">{step.expectedOutcome || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Expected Result */}
          <div className="card p-4 border-l-4 border-l-green-400">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2 text-sm">Expected Result</h3>
            <p className="text-sm text-gray-600 dark:text-gray-300 whitespace-pre-line">{tc.expectedResult}</p>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="card p-4">
            <h3 className="font-semibold text-gray-700 dark:text-gray-300 text-sm mb-3">Details</h3>
            <dl className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-gray-400">Created</dt>
                <dd className="text-gray-700 dark:text-gray-300">{new Date(tc.createdAt).toLocaleDateString()}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-400">Updated</dt>
                <dd className="text-gray-700 dark:text-gray-300">{new Date(tc.updatedAt).toLocaleDateString()}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-400">Steps</dt>
                <dd className="text-gray-700 dark:text-gray-300">{tc.steps?.length || 0}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      <Modal isOpen={showEdit} onClose={() => setShowEdit(false)} title="Edit Test Case" size="xl">
        <TestCaseForm
          initial={tc}
          onSave={() => { setShowEdit(false); load() }}
          onCancel={() => setShowEdit(false)}
        />
      </Modal>
    </div>
  )
}
