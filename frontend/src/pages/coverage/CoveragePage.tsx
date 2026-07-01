import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Shield, Sparkles, AlertTriangle, CheckCircle, XCircle, ChevronDown, ChevronRight } from 'lucide-react'
import { coverageApi, requirementsApi } from '../../api'
import { CoverageReport, Requirement } from '../../types'
import { PageHeader, Badge, Spinner, ProgressBar, Select } from '../../components/common'

const gapItems = [
  { key: 'missingBoundaryTests',       label: 'Boundary Tests',     color: 'text-blue-600'   },
  { key: 'missingNegativeTests',       label: 'Negative Tests',     color: 'text-orange-500' },
  { key: 'missingSecurityTests',       label: 'Security Tests',     color: 'text-red-600'    },
  { key: 'missingAccessibilityTests',  label: 'Accessibility Tests',color: 'text-purple-600' },
  { key: 'missingCompatibilityTests',  label: 'Compatibility Tests',color: 'text-yellow-600' },
  { key: 'missingPerformanceTests',    label: 'Performance Tests',  color: 'text-teal-600'   },
  { key: 'missingLocalizationTests',   label: 'Localization Tests', color: 'text-pink-600'   },
]

function SuggestionCard({ s }: { s: CoverageReport['suggestions'][0] }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="card border-l-4 border-l-primary-400">
      <button onClick={() => setOpen(o => !o)} className="w-full flex items-start gap-3 p-3 text-left">
        <Sparkles size={15} className="text-primary-500 mt-0.5 shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-900 dark:text-white">{s.title}</p>
          <span className="text-xs text-gray-400">{s.type}</span>
        </div>
        <Badge label={s.priority} />
        {open ? <ChevronDown size={15} className="text-gray-400 shrink-0" /> : <ChevronRight size={15} className="text-gray-400 shrink-0" />}
      </button>
      {open && (
        <div className="px-3 pb-3 border-t border-gray-100 dark:border-gray-800 pt-2">
          <p className="text-sm text-gray-600 dark:text-gray-300">{s.description}</p>
        </div>
      )}
    </div>
  )
}

export default function CoveragePage() {
  const [searchParams] = useSearchParams()
  const [requirements, setRequirements] = useState<Requirement[]>([])
  const [selectedReqId, setSelectedReqId] = useState(searchParams.get('requirementId') || '')
  const [loading, setLoading] = useState(false)
  const [loadingReqs, setLoadingReqs] = useState(true)
  const [report, setReport] = useState<CoverageReport | null>(null)

  useEffect(() => {
    requirementsApi.getAll(0, 100)
      .then(r => setRequirements(r.data.data.content))
      .catch(() => {})
      .finally(() => setLoadingReqs(false))
  }, [])

  useEffect(() => {
    if (selectedReqId) analyze()
  }, [])

  const analyze = async () => {
    if (!selectedReqId) { toast.error('Select a requirement'); return }
    setLoading(true)
    setReport(null)
    try {
      const res = await coverageApi.analyze(Number(selectedReqId))
      setReport(res.data.data)
    } catch {
      toast.error('Coverage analysis failed')
    } finally {
      setLoading(false)
    }
  }

  const reqOptions = [
    { value: '', label: 'Select a requirement…' },
    ...requirements.map(r => ({ value: String(r.id), label: r.title }))
  ]

  const pct = report?.coveragePercentage ?? 0
  const pctColor = pct >= 80 ? 'text-green-600' : pct >= 50 ? 'text-yellow-600' : 'text-red-500'
  const barColor = pct >= 80 ? 'green' : pct >= 50 ? 'yellow' : 'red'

  return (
    <div>
      <PageHeader
        title="AI Coverage Checker"
        subtitle="Analyze test coverage for a requirement and discover missing test scenarios"
      />

      {/* Selector */}
      <div className="card p-5 mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            {loadingReqs ? (
              <div className="flex items-center gap-2 text-sm text-gray-400"><Spinner size={16} /> Loading requirements…</div>
            ) : (
              <Select
                value={selectedReqId}
                onChange={setSelectedReqId}
                options={reqOptions}
              />
            )}
          </div>
          <button
            onClick={analyze}
            disabled={!selectedReqId || loading}
            className="btn-primary shrink-0"
          >
            {loading ? <><Spinner size={16} /> Analyzing…</> : <><Shield size={16} /> Analyze Coverage</>}
          </button>
        </div>
      </div>

      {loading && (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <Spinner size={36} />
          <p className="text-gray-500 dark:text-gray-400">AI is analyzing your test coverage…</p>
        </div>
      )}

      {!loading && !report && (
        <div className="flex flex-col items-center justify-center py-20 text-center text-gray-400">
          <Shield size={48} className="opacity-20 mb-4" />
          <p className="text-sm">Select a requirement and click Analyze Coverage</p>
        </div>
      )}

      {report && !loading && (
        <div className="space-y-6">
          {/* Score Card */}
          <div className="card p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">{report.requirementTitle}</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{report.totalTestCases} existing test cases</p>
              </div>
              <div className="text-right">
                <p className={`text-4xl font-bold ${pctColor}`}>{Math.round(pct)}%</p>
                <p className="text-xs text-gray-400 mt-0.5">coverage</p>
              </div>
            </div>
            <ProgressBar value={pct} max={100} color={barColor} />
            {report.summary && (
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                {report.summary}
              </p>
            )}
          </div>

          {/* Coverage Gaps */}
          <div className="card p-5">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <AlertTriangle size={16} className="text-orange-500" /> Coverage Gaps
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {gapItems.map(({ key, label, color }) => {
                const val = (report as unknown as Record<string, number>)[key] || 0
                return (
                  <div key={key} className="card p-3 text-center">
                    <p className={`text-2xl font-bold ${val > 0 ? color : 'text-gray-300 dark:text-gray-600'}`}>{val}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{label}</p>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Covered / Uncovered */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {report.coveredAreas?.length > 0 && (
              <div className="card p-5">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                  <CheckCircle size={16} className="text-green-500" /> Covered Areas
                </h3>
                <ul className="space-y-1.5">
                  {report.coveredAreas.map((a, i) => (
                    <li key={i} className="text-sm text-gray-600 dark:text-gray-300 flex items-start gap-2">
                      <span className="text-green-500 mt-0.5 shrink-0">✓</span> {a}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {report.uncoveredAreas?.length > 0 && (
              <div className="card p-5">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                  <XCircle size={16} className="text-red-500" /> Not Covered
                </h3>
                <ul className="space-y-1.5">
                  {report.uncoveredAreas.map((a, i) => (
                    <li key={i} className="text-sm text-gray-600 dark:text-gray-300 flex items-start gap-2">
                      <span className="text-red-400 mt-0.5 shrink-0">✗</span> {a}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Suggestions */}
          {report.suggestions?.length > 0 && (
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Sparkles size={16} className="text-primary-500" />
                AI Suggestions ({report.suggestions.length})
              </h3>
              <div className="space-y-2">
                {report.suggestions.map((s, i) => (
                  <SuggestionCard key={i} s={s} />
                ))}
              </div>
            </div>
          )}

          {/* Test Cases by Type */}
          {report.testCasesByType && Object.keys(report.testCasesByType).length > 0 && (
            <div className="card p-5">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Test Cases by Type</h3>
              <div className="flex flex-wrap gap-2">
                {Object.entries(report.testCasesByType).map(([type, count]) => (
                  <div key={type} className="flex items-center gap-1.5 bg-gray-100 dark:bg-gray-800 rounded-lg px-3 py-1.5">
                    <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{type}</span>
                    <span className="text-xs font-bold text-primary-600 dark:text-primary-400">{count}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
