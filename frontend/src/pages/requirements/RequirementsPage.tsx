import { useEffect, useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { FileText, Plus, Upload, Search, Trash2, Eye, FileUp } from 'lucide-react'
import { requirementsApi } from '../../api'
import { Requirement } from '../../types'
import { PageHeader, Badge, EmptyState, Spinner, Modal } from '../../components/common'

export default function RequirementsPage() {
  const [items, setItems] = useState<Requirement[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(0)
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [showTextModal, setShowTextModal] = useState(false)
  const [showFileModal, setShowFileModal] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  const textForm = useForm<{ title: string; content: string }>()
  const fileForm = useForm<{ title: string }>()

  const load = async (p = 0, query = q) => {
    setLoading(true)
    try {
      const res = await requirementsApi.getAll(p, 10, query || undefined)
      setItems(res.data.data.content)
      setTotal(res.data.data.totalElements)
      setPage(p)
    } catch { toast.error('Failed to load requirements') }
    finally { setLoading(false) }
  }

  useEffect(() => { load(0, q) }, [])

  const handleSearch = (e: React.FormEvent) => { e.preventDefault(); load(0, q) }

  const onTextSubmit = async (data: { title: string; content: string }) => {
    setSubmitting(true)
    try {
      await requirementsApi.createFromText(data)
      toast.success('Requirement analyzed!')
      setShowTextModal(false)
      textForm.reset()
      load(0)
    } catch { toast.error('Analysis failed') }
    finally { setSubmitting(false) }
  }

  const onFileSubmit = async (data: { title: string }) => {
    if (!selectedFile) { toast.error('Please select a file'); return }
    setSubmitting(true)
    try {
      await requirementsApi.createFromFile(data.title, selectedFile)
      toast.success('File analyzed!')
      setShowFileModal(false)
      fileForm.reset()
      setSelectedFile(null)
      load(0)
    } catch { toast.error('File analysis failed') }
    finally { setSubmitting(false) }
  }

  const handleDelete = async (id: number, e: React.MouseEvent) => {
    e.preventDefault()
    if (!confirm('Delete this requirement?')) return
    try {
      await requirementsApi.delete(id)
      toast.success('Deleted')
      load(page)
    } catch { toast.error('Delete failed') }
  }

  const totalPages = Math.ceil(total / 10)

  return (
    <div>
      <PageHeader
        title="Requirements"
        subtitle="Analyze requirements with AI to extract features, risks, and acceptance criteria"
        actions={
          <div className="flex gap-2">
            <button onClick={() => setShowFileModal(true)} className="btn-secondary">
              <FileUp size={16} /> Upload File
            </button>
            <button onClick={() => setShowTextModal(true)} className="btn-primary">
              <Plus size={16} /> Paste Text
            </button>
          </div>
        }
      />

      {/* Search */}
      <form onSubmit={handleSearch} className="flex gap-2 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            className="input pl-9"
            placeholder="Search requirements…"
          />
        </div>
        <button type="submit" className="btn-secondary">Search</button>
      </form>

      {/* List */}
      {loading ? (
        <div className="flex justify-center py-16"><Spinner size={32} /></div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No requirements yet"
          description="Paste requirement text or upload a PDF/DOCX to get started with AI analysis."
          action={<button onClick={() => setShowTextModal(true)} className="btn-primary"><Plus size={16} /> Add Requirement</button>}
        />
      ) : (
        <>
          <div className="space-y-3">
            {items.map(req => (
              <Link key={req.id} to={`/requirements/${req.id}`} className="card p-4 flex items-center gap-4 hover:shadow-md transition-shadow group block">
                <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/20 rounded-xl flex items-center justify-center shrink-0">
                  <FileText size={18} className="text-blue-600 dark:text-blue-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <h3 className="font-medium text-gray-900 dark:text-white truncate group-hover:text-primary-600 dark:group-hover:text-primary-400">
                      {req.title}
                    </h3>
                    <Badge label={req.status} />
                    <span className="text-xs text-gray-400 uppercase">{req.contentType}</span>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {req.extractedFeatures?.length || 0} extracted items · {new Date(req.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <span className="btn-secondary py-1 px-2 text-xs"><Eye size={13} /> View</span>
                  <button
                    onClick={e => handleDelete(req.id, e)}
                    className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </Link>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-6">
              <button onClick={() => load(page - 1)} disabled={page === 0} className="btn-secondary py-1 px-3 text-xs disabled:opacity-40">Prev</button>
              <span className="text-sm text-gray-600 dark:text-gray-400">{page + 1} / {totalPages}</span>
              <button onClick={() => load(page + 1)} disabled={page >= totalPages - 1} className="btn-secondary py-1 px-3 text-xs disabled:opacity-40">Next</button>
            </div>
          )}
        </>
      )}

      {/* Text Modal */}
      <Modal isOpen={showTextModal} onClose={() => setShowTextModal(false)} title="Paste Requirement Text" size="lg">
        <form onSubmit={textForm.handleSubmit(onTextSubmit)} className="space-y-4">
          <div>
            <label className="label">Title</label>
            <input {...textForm.register('title', { required: 'Required' })} className="input" placeholder="e.g. User Login Feature" />
            {textForm.formState.errors.title && <p className="text-xs text-red-500 mt-1">{textForm.formState.errors.title.message}</p>}
          </div>
          <div>
            <label className="label">Requirement Content</label>
            <textarea
              {...textForm.register('content', { required: 'Required', minLength: { value: 20, message: 'Please provide more detail' } })}
              rows={10}
              className="input resize-none"
              placeholder="Paste your requirement, user story, or feature description here…"
            />
            {textForm.formState.errors.content && <p className="text-xs text-red-500 mt-1">{textForm.formState.errors.content.message}</p>}
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowTextModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? <><Spinner size={15} /> Analyzing…</> : '✨ Analyze with AI'}
            </button>
          </div>
        </form>
      </Modal>

      {/* File Modal */}
      <Modal isOpen={showFileModal} onClose={() => setShowFileModal(false)} title="Upload Requirement File" size="md">
        <form onSubmit={fileForm.handleSubmit(onFileSubmit)} className="space-y-4">
          <div>
            <label className="label">Title</label>
            <input {...fileForm.register('title', { required: 'Required' })} className="input" placeholder="e.g. Sprint 3 Requirements" />
            {fileForm.formState.errors.title && <p className="text-xs text-red-500 mt-1">{fileForm.formState.errors.title.message}</p>}
          </div>
          <div>
            <label className="label">File (PDF or DOCX)</label>
            <div
              onClick={() => fileRef.current?.click()}
              className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-8 text-center cursor-pointer hover:border-primary-400 transition-colors"
            >
              <Upload size={28} className="mx-auto text-gray-400 mb-2" />
              {selectedFile ? (
                <p className="text-sm font-medium text-primary-600 dark:text-primary-400">{selectedFile.name}</p>
              ) : (
                <>
                  <p className="text-sm text-gray-600 dark:text-gray-300">Click to upload PDF or DOCX</p>
                  <p className="text-xs text-gray-400 mt-1">Max 20MB</p>
                </>
              )}
            </div>
            <input ref={fileRef} type="file" accept=".pdf,.docx,.doc" className="hidden"
              onChange={e => setSelectedFile(e.target.files?.[0] || null)} />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowFileModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={submitting || !selectedFile} className="btn-primary">
              {submitting ? <><Spinner size={15} /> Analyzing…</> : '✨ Analyze with AI'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
