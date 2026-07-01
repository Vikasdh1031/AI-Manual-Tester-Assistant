import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  ArrowLeft, Zap, AlertTriangle, CheckSquare, GitBranch,
  Shield, List, TestTube2, ChevronDown, ChevronRight
} from 'lucide-react'
import { requirementsApi, testCasesApi } from '../../api'
import { Requirement, ExtractedFeature } from '../../types'
import { Badge, Spinner, PageHeader } from '../../components/common'

const featureTypeConfig: Record<string, { label: string; icon: React.ComponentType<{ size?: number; className?: string }>; color: string }> = {
  FEATURE:            { label: 'Feature',            icon: Zap,         color: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20' },
  BUSINESS_RULE:      { label: 'Business Rule',      icon: Shield,      color: 'text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-900/20' },
  VALIDATION_POINT:   { label: 'Validation',         icon: CheckSquare, color: 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20' },
  DEPENDENCY:         { label: 'Dependency',         icon: GitBranch,   color: 'text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-900/20' },
  RISK:               { label: 'Risk',               icon: AlertTriangle,color: 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20' },
  ACCEPTANCE_CRITERIA:{ label: 'Acceptance Criteria',icon: List,        color: 'text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-900/20' },
}

function FeatureGroup({ type, features }: { type: string; features: ExtractedFeature[] }) {
  const [open, setOpen] = useState(true)
  if (features.length === 0) return null
  const cfg = featureTypeConfig[type] || { label: type, icon: List, color: 'text-gray-600 bg-gray-50' }
  const Icon = cfg.icon

  return (
    <div className="card mb-4">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center gap-3 p-4 text-left"
      >
        <div className={`p-2 rounded-lg ${cfg.color}`}>
          <Icon size={16} />
        </div>
        <span className="font-semibold text-gray-900 dark:text-white flex-1">{cfg.label}</span>
        <span className="text-xs text-gray-400 font-normal mr-2">{features.length}</span>
        {open ? <ChevronDown size={16} className="text-gray-400" /> : <ChevronRight size={16} className="text-gray-400" />}
      </button>
      {open && (
        <div className="border-t border-gray-100 dark:border-gray-800 divide-y divide-gray-100 dark:divide-gray-800">
          {features.map(f => (
            <div key={f.id} className="px-4 py-3">
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-medium text-gray-900 dark:text-white">{f.title}</p>
                <Badge label={f.priority} />
              </div>
              {f.description && (
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{f.description}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

const TEST_TYPES = [
  { value: 'FUNCTIONAL', label: 'Functional' },
  { value: 'NEGATIVE', label: 'Negative' },
  { value: 'BOUNDARY', label: 'Boundary' },
  { value: 'SECURITY', label: 'Security' },
  { value: 'ACCESSIBILITY', label: 'Accessibility' },
  { value: 'COMPATIBILITY', label: 'Compatibility' },
  { value: 'USABILITY', label: 'Usability' },
  { value: 'REGRESSION', label: 'Regression' },
]

export default function RequirementDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [req, setReq] = useState<Requirement | null>(null)
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [selectedTypes, setSelectedTypes] = useState<string[]>(['FUNCTIONAL', 'NEGATIVE', 'BOUNDARY'])
  const [showRaw, setShowRaw] = useState(false)

  useEffect(() => {
    requirementsApi.getById(Number(id))
      .then(r => setReq(r.data.data))
      .catch(() => toast.error('Requirement not found'))
      .finally(() => setLoading(false))
  }, [id])

  const generateTestCases = async () => {
    setGenerating(true)
    try {
      const res = await testCasesApi.generate(Number(id), selectedTypes)
      toast.success(`Generated ${res.data.data.length} test cases!`)
      navigate('/test-cases')
    } catch {
      toast.error('Generation failed')
    } finally {
      setGenerating(false)
    }
  }

  const toggleType = (type: string) => {
    setSelectedTypes(prev =>
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    )
  }

  if (loading) return <div className="flex justify-center py-20"><Spinner size={32} /></div>
  if (!req) return <div className="text-center text-gray-500 py-20">Requirement not found</div>

  const grouped = Object.fromEntries(
    Object.keys(featureTypeConfig).map(type => [
      type,
      (req.extractedFeatures || []).filter(f => f.featureType === type)
    ])
  )

  return (
    <div>
      <div className="flex items-center gap-2 mb-6">
        <Link to="/requirements" className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
          <ArrowLeft size={20} />
        </Link>
        <PageHeader
          title={req.title}
          subtitle={`${req.contentType} · ${new Date(req.createdAt).toLocaleDateString()}`}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Features */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900 dark:text-white">
              Extracted Information
              <span className="ml-2 text-sm font-normal text-gray-400">
                ({req.extractedFeatures?.length || 0} items)
              </span>
            </h2>
            <Badge label={req.status} />
          </div>

          {req.status === 'PENDING' && (
            <div className="card p-4 mb-4 flex items-center gap-3 border-yellow-200 dark:border-yellow-800 bg-yellow-50 dark:bg-yellow-900/10">
              <Spinner size={18} />
              <p className="text-sm text-yellow-700 dark:text-yellow-400">AI is analyzing this requirement…</p>
            </div>
          )}
          {req.status === 'FAILED' && (
            <div className="card p-4 mb-4 border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/10">
              <p className="text-sm text-red-700 dark:text-red-400">Analysis failed. The file may be unreadable or the AI service is unavailable.</p>
            </div>
          )}

          {Object.entries(grouped).map(([type, features]) => (
            <FeatureGroup key={type} type={type} features={features} />
          ))}

          {/* Raw Content Toggle */}
          <div className="card mt-4">
            <button
              onClick={() => setShowRaw(o => !o)}
              className="w-full flex items-center gap-2 p-4 text-left text-sm font-medium text-gray-600 dark:text-gray-400"
            >
              {showRaw ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
              Raw Content
            </button>
            {showRaw && (
              <div className="border-t border-gray-100 dark:border-gray-800 p-4">
                <pre className="text-xs text-gray-600 dark:text-gray-400 whitespace-pre-wrap font-mono bg-gray-50 dark:bg-gray-800 p-3 rounded-lg max-h-64 overflow-y-auto">
                  {req.rawContent}
                </pre>
              </div>
            )}
          </div>
        </div>

        {/* Right: Generate Test Cases */}
        <div>
          <div className="card p-5 sticky top-6">
            <div className="flex items-center gap-2 mb-4">
              <TestTube2 size={18} className="text-primary-600 dark:text-primary-400" />
              <h3 className="font-semibold text-gray-900 dark:text-white">Generate Test Cases</h3>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
              Select the types of test cases to generate from this requirement.
            </p>
            <div className="space-y-2 mb-5">
              {TEST_TYPES.map(t => (
                <label key={t.value} className="flex items-center gap-2 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={selectedTypes.includes(t.value)}
                    onChange={() => toggleType(t.value)}
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                    {t.label}
                  </span>
                </label>
              ))}
            </div>
            <button
              onClick={generateTestCases}
              disabled={generating || selectedTypes.length === 0 || req.status !== 'ANALYZED'}
              className="btn-primary w-full justify-center"
            >
              {generating ? <><Spinner size={15} /> Generating…</> : '✨ Generate Test Cases'}
            </button>
            {req.status !== 'ANALYZED' && (
              <p className="text-xs text-gray-400 text-center mt-2">Requirement must be analyzed first</p>
            )}

            {/* Coverage Link */}
            <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
              <Link
                to={`/coverage?requirementId=${req.id}`}
                className="btn-secondary w-full justify-center text-sm"
              >
                <Shield size={15} /> Check Coverage
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
