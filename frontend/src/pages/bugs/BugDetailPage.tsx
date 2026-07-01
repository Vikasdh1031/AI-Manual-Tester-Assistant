import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ArrowLeft, Edit, Trash2, Sparkles } from 'lucide-react'
import { bugsApi } from '../../api'
import { BugReport } from '../../types'
import { Badge, Spinner, Modal } from '../../components/common'
import { useForm } from 'react-hook-form'

export default function BugDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [bug, setBug] = useState<BugReport | null>(null)
  const [loading, setLoading] = useState(true)
  const [showEdit, setShowEdit] = useState(false)
  const [saving, setSaving] = useState(false)

  const form = useForm<Partial<BugReport>>()

  const load = () => {
    bugsApi.getById(Number(id))
      .then(r => { setBug(r.data.data); form.reset(r.data.data) })
      .catch(() => toast.error('Bug not found'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [id])

  const handleDelete = async () => {
    if (!confirm('Delete this bug report?')) return
    try { await bugsApi.delete(Number(id)); toast.success('Deleted'); navigate('/bugs') }
    catch { toast.error('Delete failed') }
  }

  const onSave = async (data: Partial<BugReport>) => {
    setSaving(true)
    try {
      await bugsApi.update(Number(id), data)
      toast.success('Updated')
      setShowEdit(false)
      load()
    } catch { toast.error('Update failed') }
    finally { setSaving(false) }
  }

  if (loading) return <div className="flex justify-center py-20"><Spinner size={32} /></div>
  if (!bug) return <div className="text-center text-gray-500 py-20">Not found</div>

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center gap-2 mb-6">
        <Link to="/bugs" className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"><ArrowLeft size={20} /></Link>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-mono text-sm text-gray-400">{bug.bugIdDisplay}</span>
            {bug.aiGenerated && (
              <span className="text-xs bg-purple-100 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                <Sparkles size={10} /> AI Generated
              </span>
            )}
          </div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">{bug.title}</h1>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowEdit(true)} className="btn-secondary py-1.5 px-3 text-xs"><Edit size={14} /> Edit</button>
          <button onClick={handleDelete} className="btn-danger py-1.5 px-3 text-xs"><Trash2 size={14} /></button>
        </div>
      </div>

      {/* Status Row */}
      <div className="flex flex-wrap gap-2 mb-6">
        <Badge label={bug.severity} />
        <Badge label={bug.priority} />
        <Badge label={bug.status} />
        {bug.environment && <span className="text-xs text-gray-500 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded">{bug.environment}</span>}
        {bug.browser && <span className="text-xs text-gray-500 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded">{bug.browser}</span>}
        {bug.os && <span className="text-xs text-gray-500 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded">{bug.os}</span>}
        {bug.buildVersion && <span className="text-xs text-gray-500 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded">Build {bug.buildVersion}</span>}
      </div>

      <div className="space-y-4">
        <div className="card p-4">
          <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-2">Description</h3>
          <p className="text-sm text-gray-600 dark:text-gray-300 whitespace-pre-line">{bug.description}</p>
        </div>

        {bug.stepsToReproduce && (
          <div className="card p-4">
            <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-2">Steps to Reproduce</h3>
            <p className="text-sm text-gray-600 dark:text-gray-300 whitespace-pre-line">{bug.stepsToReproduce}</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {bug.expectedBehavior && (
            <div className="card p-4 border-l-4 border-l-green-400">
              <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-2">Expected</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 whitespace-pre-line">{bug.expectedBehavior}</p>
            </div>
          )}
          {bug.actualBehavior && (
            <div className="card p-4 border-l-4 border-l-red-400">
              <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-2">Actual</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 whitespace-pre-line">{bug.actualBehavior}</p>
            </div>
          )}
        </div>

        {bug.suggestedRootCause && (
          <div className="card p-4 bg-purple-50 dark:bg-purple-900/10 border-purple-200 dark:border-purple-800">
            <h3 className="font-semibold text-purple-700 dark:text-purple-400 text-sm mb-2 flex items-center gap-1">
              <Sparkles size={14} /> Suggested Root Cause
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-300 whitespace-pre-line">{bug.suggestedRootCause}</p>
          </div>
        )}
      </div>

      {/* Quick Edit Modal */}
      <Modal isOpen={showEdit} onClose={() => setShowEdit(false)} title="Edit Bug Report" size="lg">
        <form onSubmit={form.handleSubmit(onSave)} className="space-y-4">
          <div>
            <label className="label">Title</label>
            <input {...form.register('title')} className="input" />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea {...form.register('description')} rows={3} className="input resize-none" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Severity</label>
              <select {...form.register('severity')} className="input">
                {['BLOCKER','CRITICAL','MAJOR','MINOR','TRIVIAL'].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Status</label>
              <select {...form.register('status')} className="input">
                {['OPEN','IN_PROGRESS','RESOLVED','CLOSED','WONT_FIX'].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-gray-100 dark:border-gray-800">
            <button type="button" onClick={() => setShowEdit(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? <Spinner size={15} /> : 'Save'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
