import { useState } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import toast from 'react-hot-toast'
import { Plus, Trash2 } from 'lucide-react'
import { testCasesApi } from '../../api'
import { TestCase } from '../../types'
import { Spinner, Select } from '../../components/common'

interface Props {
  initial?: TestCase
  onSave: () => void
  onCancel: () => void
}

interface FormData {
  title: string
  description: string
  preconditions: string
  expectedResult: string
  priority: string
  severity: string
  category: string
  type: string
  estimatedTimeMinutes: number
  steps: { action: string; testData: string; expectedOutcome: string }[]
}

export default function TestCaseForm({ initial, onSave, onCancel }: Props) {
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, control, formState: { errors } } = useForm<FormData>({
    defaultValues: {
      title: initial?.title || '',
      description: initial?.description || '',
      preconditions: initial?.preconditions || '',
      expectedResult: initial?.expectedResult || '',
      priority: initial?.priority || 'MEDIUM',
      severity: initial?.severity || 'MAJOR',
      category: initial?.category || '',
      type: initial?.type || 'FUNCTIONAL',
      estimatedTimeMinutes: initial?.estimatedTimeMinutes || 5,
      steps: initial?.steps?.length
        ? initial.steps.map(s => ({ action: s.action, testData: s.testData || '', expectedOutcome: s.expectedOutcome || '' }))
        : [{ action: '', testData: '', expectedOutcome: '' }],
    }
  })

  const { fields, append, remove } = useFieldArray({ control, name: 'steps' })

  const onSubmit = async (data: FormData) => {
    setLoading(true)
    try {
      const payload = { ...data, estimatedTimeMinutes: Number(data.estimatedTimeMinutes) }
      if (initial) {
        await testCasesApi.update(initial.id, payload)
        toast.success('Test case updated')
      } else {
        await testCasesApi.create(payload)
        toast.success('Test case created')
      }
      onSave()
    } catch (err: unknown) {
      toast.error((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Save failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div>
        <label className="label">Title *</label>
        <input {...register('title', { required: 'Required' })} className="input" placeholder="Verify user login with valid credentials" />
        {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Type *</label>
          <select {...register('type')} className="input">
            {['FUNCTIONAL','NEGATIVE','BOUNDARY','SECURITY','REGRESSION','SMOKE','SANITY','INTEGRATION','ACCESSIBILITY','USABILITY','COMPATIBILITY'].map(t => (
              <option key={t} value={t}>{t.charAt(0) + t.slice(1).toLowerCase()}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Category</label>
          <input {...register('category')} className="input" placeholder="e.g. Authentication" />
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div>
          <label className="label">Priority</label>
          <select {...register('priority')} className="input">
            {['CRITICAL','HIGH','MEDIUM','LOW'].map(p => <option key={p}>{p}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Severity</label>
          <select {...register('severity')} className="input">
            {['BLOCKER','CRITICAL','MAJOR','MINOR','TRIVIAL'].map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Est. Time (min)</label>
          <input {...register('estimatedTimeMinutes')} type="number" min={1} className="input" />
        </div>
      </div>

      <div>
        <label className="label">Preconditions</label>
        <textarea {...register('preconditions')} rows={2} className="input resize-none" placeholder="User must be registered. Browser must be Chrome 120+." />
      </div>

      {/* Steps */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="label mb-0">Test Steps *</label>
          <button type="button" onClick={() => append({ action: '', testData: '', expectedOutcome: '' })} className="text-xs text-primary-600 dark:text-primary-400 hover:underline flex items-center gap-1">
            <Plus size={13} /> Add Step
          </button>
        </div>
        <div className="space-y-3">
          {fields.map((field, idx) => (
            <div key={field.id} className="border border-gray-200 dark:border-gray-700 rounded-xl p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">Step {idx + 1}</span>
                {fields.length > 1 && (
                  <button type="button" onClick={() => remove(idx)} className="text-gray-400 hover:text-red-500 transition-colors">
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
              <div className="space-y-2">
                <input {...register(`steps.${idx}.action`, { required: 'Action is required' })} className="input text-sm" placeholder="Action (e.g. Enter valid email and password)" />
                <input {...register(`steps.${idx}.testData`)} className="input text-sm" placeholder="Test data (e.g. email: test@example.com)" />
                <input {...register(`steps.${idx}.expectedOutcome`)} className="input text-sm" placeholder="Expected outcome (e.g. User is redirected to dashboard)" />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <label className="label">Expected Result *</label>
        <textarea
          {...register('expectedResult', { required: 'Required' })}
          rows={3}
          className="input resize-none"
          placeholder="Describe the overall expected outcome of this test case…"
        />
        {errors.expectedResult && <p className="text-xs text-red-500 mt-1">{errors.expectedResult.message}</p>}
      </div>

      <div>
        <label className="label">Description</label>
        <textarea {...register('description')} rows={2} className="input resize-none" placeholder="Optional additional context…" />
      </div>

      <div className="flex justify-end gap-2 pt-2 border-t border-gray-100 dark:border-gray-800">
        <button type="button" onClick={onCancel} className="btn-secondary">Cancel</button>
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? <><Spinner size={15} /> Saving…</> : (initial ? 'Update Test Case' : 'Create Test Case')}
        </button>
      </div>
    </form>
  )
}
