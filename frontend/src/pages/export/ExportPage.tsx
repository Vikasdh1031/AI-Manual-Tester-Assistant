import { useState } from 'react'
import toast from 'react-hot-toast'
import {
  Download, FileSpreadsheet, FileText, FileJson, TestTube2, Bug,
  CheckCircle
} from 'lucide-react'
import { exportApi } from '../../api'
import { PageHeader, Spinner } from '../../components/common'

type ExportTarget = 'test-cases' | 'bugs'
type ExportFormat = 'excel' | 'markdown' | 'json'

interface ExportCard {
  format: ExportFormat
  label: string
  ext: string
  mime: string
  icon: React.ComponentType<{ size?: number; className?: string }>
  description: string
  color: string
}

const EXPORT_CARDS: ExportCard[] = [
  {
    format: 'excel',
    label: 'Excel',
    ext: 'xlsx',
    mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    icon: FileSpreadsheet,
    description: 'Spreadsheet with all fields, styled with headers and alternating rows',
    color: 'text-green-600 bg-green-50 dark:bg-green-900/20',
  },
  {
    format: 'markdown',
    label: 'Markdown',
    ext: 'md',
    mime: 'text/plain',
    icon: FileText,
    description: 'Readable Markdown document with tables — great for wikis and GitHub',
    color: 'text-blue-600 bg-blue-50 dark:bg-blue-900/20',
  },
  {
    format: 'json',
    label: 'JSON',
    ext: 'json',
    mime: 'application/json',
    icon: FileJson,
    description: 'Machine-readable JSON — useful for importing into other tools',
    color: 'text-purple-600 bg-purple-50 dark:bg-purple-900/20',
  },
]

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export default function ExportPage() {
  const [loading, setLoading] = useState<string | null>(null)
  const [lastExported, setLastExported] = useState<string | null>(null)

  const handleExport = async (target: ExportTarget, card: ExportCard) => {
    const key = `${target}-${card.format}`
    setLoading(key)
    try {
      let res
      if (target === 'test-cases') {
        if (card.format === 'excel') res = await exportApi.testCasesExcel()
        else if (card.format === 'markdown') res = await exportApi.testCasesMarkdown()
        else res = await exportApi.testCasesJson()
      } else {
        if (card.format === 'excel') res = await exportApi.bugsExcel()
        else if (card.format === 'markdown') res = await exportApi.bugsMarkdown()
        else res = await exportApi.bugsJson()
      }

      const filename = target === 'test-cases'
        ? `test-cases-${new Date().toISOString().slice(0, 10)}.${card.ext}`
        : `bug-reports-${new Date().toISOString().slice(0, 10)}.${card.ext}`

      downloadBlob(new Blob([res.data], { type: card.mime }), filename)
      setLastExported(key)
      toast.success(`${card.label} export downloaded!`)
    } catch {
      toast.error('Export failed — make sure you have data to export')
    } finally {
      setLoading(null)
    }
  }

  return (
    <div>
      <PageHeader
        title="Export"
        subtitle="Download your test cases and bug reports in various formats"
      />

      <div className="space-y-8">
        {/* Test Cases */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <TestTube2 size={20} className="text-primary-600 dark:text-primary-400" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Test Cases</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {EXPORT_CARDS.map(card => {
              const key = `test-cases-${card.format}`
              const isLoading = loading === key
              const wasExported = lastExported === key
              const Icon = card.icon
              return (
                <div key={card.format} className="card p-5 hover:shadow-md transition-shadow">
                  <div className="flex items-start gap-3 mb-4">
                    <div className={`p-2.5 rounded-xl ${card.color}`}>
                      <Icon size={22} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">{card.label}</h3>
                      <p className="text-xs text-gray-400">.{card.ext}</p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{card.description}</p>
                  <button
                    onClick={() => handleExport('test-cases', card)}
                    disabled={isLoading}
                    className="btn-primary w-full justify-center"
                  >
                    {isLoading ? (
                      <><Spinner size={15} /> Exporting…</>
                    ) : wasExported ? (
                      <><CheckCircle size={15} /> Downloaded</>
                    ) : (
                      <><Download size={15} /> Export {card.label}</>
                    )}
                  </button>
                </div>
              )
            })}
          </div>
        </div>

        {/* Bug Reports */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Bug size={20} className="text-red-500" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Bug Reports</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {EXPORT_CARDS.map(card => {
              const key = `bugs-${card.format}`
              const isLoading = loading === key
              const wasExported = lastExported === key
              const Icon = card.icon
              return (
                <div key={card.format} className="card p-5 hover:shadow-md transition-shadow">
                  <div className="flex items-start gap-3 mb-4">
                    <div className={`p-2.5 rounded-xl ${card.color}`}>
                      <Icon size={22} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">{card.label}</h3>
                      <p className="text-xs text-gray-400">.{card.ext}</p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{card.description}</p>
                  <button
                    onClick={() => handleExport('bugs', card)}
                    disabled={isLoading}
                    className="btn-primary w-full justify-center"
                  >
                    {isLoading ? (
                      <><Spinner size={15} /> Exporting…</>
                    ) : wasExported ? (
                      <><CheckCircle size={15} /> Downloaded</>
                    ) : (
                      <><Download size={15} /> Export {card.label}</>
                    )}
                  </button>
                </div>
              )
            })}
          </div>
        </div>

        {/* Info box */}
        <div className="card p-4 bg-blue-50 dark:bg-blue-900/10 border-blue-200 dark:border-blue-800">
          <p className="text-sm text-blue-700 dark:text-blue-300 font-medium mb-1">ℹ️ About exports</p>
          <ul className="text-sm text-blue-600 dark:text-blue-400 space-y-1 list-disc ml-4">
            <li>Exports include all items in your library (no pagination limit)</li>
            <li>Excel exports open directly in Microsoft Excel, LibreOffice, or Google Sheets</li>
            <li>Markdown exports are compatible with GitHub, Confluence, and Notion</li>
            <li>JSON exports can be imported by other testing tools or processed programmatically</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
