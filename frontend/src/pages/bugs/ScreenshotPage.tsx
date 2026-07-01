import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Camera, Upload, AlertTriangle, Sparkles, Bug, X } from 'lucide-react'
import { screenshotApi, bugsApi } from '../../api'
import { ScreenshotAnalysis } from '../../types'
import { PageHeader, Badge, Spinner } from '../../components/common'

export default function ScreenshotPage() {
  const navigate = useNavigate()
  const fileRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [context, setContext] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<ScreenshotAnalysis | null>(null)
  const [creatingBug, setCreatingBug] = useState(false)

  const handleFile = (f: File) => {
    setFile(f)
    setResult(null)
    const reader = new FileReader()
    reader.onload = e => setPreview(e.target?.result as string)
    reader.readAsDataURL(f)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const f = e.dataTransfer.files[0]
    if (f && f.type.startsWith('image/')) handleFile(f)
    else toast.error('Please drop an image file')
  }

  const handleAnalyze = async () => {
    if (!file) { toast.error('Please select a screenshot'); return }
    setLoading(true)
    try {
      const res = await screenshotApi.analyze(file, context || undefined)
      setResult(res.data.data)
      toast.success(`Found ${res.data.data.issues.length} issue(s)`)
    } catch {
      toast.error('Analysis failed — check your OpenAI API key supports GPT-4 Vision')
    } finally {
      setLoading(false)
    }
  }

  const handleCreateBug = async () => {
    if (!result?.bugDraft) return
    setCreatingBug(true)
    try {
      await bugsApi.create({
        title: result.bugDraft.title,
        description: result.bugDraft.description,
        stepsToReproduce: result.bugDraft.stepsToReproduce,
        expectedBehavior: result.bugDraft.expectedBehavior,
        actualBehavior: result.bugDraft.actualBehavior,
        severity: result.bugDraft.severity || 'MAJOR',
        priority: result.bugDraft.priority || 'HIGH',
      })
      toast.success('Bug report created!')
      navigate('/bugs')
    } catch {
      toast.error('Failed to create bug')
    } finally {
      setCreatingBug(false)
    }
  }

  const severityColor: Record<string, string> = {
    CRITICAL: 'border-l-red-500',
    MAJOR: 'border-l-orange-400',
    MINOR: 'border-l-yellow-400',
    TRIVIAL: 'border-l-gray-300',
  }

  return (
    <div>
      <PageHeader
        title="Screenshot Analyzer"
        subtitle="Upload a UI screenshot and let AI detect layout issues, accessibility problems, and visual bugs"
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Upload */}
        <div className="space-y-4">
          {/* Drop Zone */}
          <div
            onDrop={handleDrop}
            onDragOver={e => e.preventDefault()}
            onClick={() => !preview && fileRef.current?.click()}
            className={`relative border-2 border-dashed rounded-xl transition-colors ${
              preview
                ? 'border-gray-200 dark:border-gray-700 cursor-default'
                : 'border-gray-300 dark:border-gray-600 hover:border-primary-400 cursor-pointer'
            }`}
          >
            {preview ? (
              <div className="relative">
                <img src={preview} alt="Screenshot" className="w-full rounded-xl object-contain max-h-80" />
                <button
                  onClick={() => { setFile(null); setPreview(null); setResult(null) }}
                  className="absolute top-2 right-2 p-1.5 bg-black/50 hover:bg-black/70 rounded-full text-white transition-colors"
                >
                  <X size={14} />
                </button>
              </div>
            ) : (
              <div className="py-16 text-center">
                <div className="inline-flex items-center justify-center w-14 h-14 bg-gray-100 dark:bg-gray-800 rounded-full mb-3">
                  <Camera size={24} className="text-gray-400" />
                </div>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Drop screenshot here</p>
                <p className="text-xs text-gray-400 mt-1">or click to upload · PNG, JPG, WebP</p>
              </div>
            )}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])}
          />

          {/* Context */}
          <div>
            <label className="label">Context (optional)</label>
            <textarea
              value={context}
              onChange={e => setContext(e.target.value)}
              rows={3}
              className="input resize-none"
              placeholder="Describe what this screen is supposed to do, e.g. 'This is the checkout page for an e-commerce app. The total price should show below the cart items.'"
            />
          </div>

          <button
            onClick={handleAnalyze}
            disabled={!file || loading}
            className="btn-primary w-full justify-center py-2.5"
          >
            {loading
              ? <><Spinner size={16} /> Analyzing with AI…</>
              : <><Sparkles size={16} /> Analyze Screenshot</>
            }
          </button>
        </div>

        {/* Right: Results */}
        <div>
          {!result && !loading && (
            <div className="flex flex-col items-center justify-center h-full min-h-64 text-center text-gray-400">
              <Camera size={40} className="mb-3 opacity-30" />
              <p className="text-sm">Analysis results will appear here</p>
            </div>
          )}

          {loading && (
            <div className="flex flex-col items-center justify-center h-full min-h-64 gap-3">
              <Spinner size={32} />
              <p className="text-sm text-gray-500 dark:text-gray-400">AI is examining the screenshot…</p>
            </div>
          )}

          {result && (
            <div className="space-y-4">
              {/* Summary */}
              <div className="card p-4 bg-blue-50 dark:bg-blue-900/10 border-blue-200 dark:border-blue-800">
                <p className="text-sm font-medium text-blue-800 dark:text-blue-300 mb-1">Summary</p>
                <p className="text-sm text-gray-700 dark:text-gray-300">{result.summary}</p>
              </div>

              {/* Issues */}
              {result.issues.length > 0 ? (
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                    <AlertTriangle size={16} className="text-orange-500" />
                    Issues Found ({result.issues.length})
                  </h3>
                  <div className="space-y-3">
                    {result.issues.map((issue, i) => (
                      <div
                        key={i}
                        className={`card p-3 border-l-4 ${severityColor[issue.severity] || 'border-l-gray-300'}`}
                      >
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <p className="text-sm font-medium text-gray-900 dark:text-white">{issue.title}</p>
                          <Badge label={issue.severity} />
                        </div>
                        <p className="text-xs text-gray-600 dark:text-gray-400">{issue.description}</p>
                        {issue.location && (
                          <p className="text-xs text-gray-400 mt-1 italic">📍 {issue.location}</p>
                        )}
                        <span className="text-xs bg-gray-100 dark:bg-gray-800 text-gray-500 px-1.5 py-0.5 rounded mt-1 inline-block">
                          {issue.type}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="card p-4 text-center text-sm text-green-600 dark:text-green-400 border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/10">
                  ✅ No issues detected in this screenshot
                </div>
              )}

              {/* Bug Draft */}
              {result.bugDraft?.title && (
                <div className="card p-4 border-purple-200 dark:border-purple-800 bg-purple-50 dark:bg-purple-900/10">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-purple-700 dark:text-purple-400 text-sm flex items-center gap-1.5">
                      <Sparkles size={14} /> AI Bug Draft
                    </h3>
                    <button
                      onClick={handleCreateBug}
                      disabled={creatingBug}
                      className="btn-primary py-1.5 px-3 text-xs"
                    >
                      {creatingBug ? <Spinner size={12} /> : <><Bug size={12} /> Create Bug Report</>}
                    </button>
                  </div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white mb-1">{result.bugDraft.title}</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">{result.bugDraft.description}</p>
                  {result.bugDraft.severity && (
                    <div className="flex gap-2 mt-2">
                      <Badge label={result.bugDraft.severity} />
                      {result.bugDraft.priority && <Badge label={result.bugDraft.priority} />}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
