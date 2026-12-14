import { type FormEvent, useEffect, useId, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Flag, Loader2, X } from 'lucide-react'
import { getApiErrorMessage, type WrongDataReason } from '../lib/api'

const REASON_OPTIONS: WrongDataReason[] = [
  'missing_ramp',
  'no_elevator',
  'no_accessible_parking',
  'inaccurate_score',
  'closed_or_moved',
  'other',
]

interface ReportWrongDataButtonProps {
  entityName: string
  onSubmitReport: (payload: { reason: WrongDataReason; note?: string }) => Promise<unknown>
}

export function ReportWrongDataButton({
  entityName,
  onSubmitReport,
}: ReportWrongDataButtonProps) {
  const { t } = useTranslation()
  const baseId = useId()
  const panelId = `${baseId}-report-panel`
  const reasonId = `${baseId}-reason`
  const noteId = `${baseId}-note`

  const triggerRef = useRef<HTMLButtonElement>(null)
  const selectRef = useRef<HTMLSelectElement>(null)

  const [isOpen, setIsOpen] = useState(false)
  const [reason, setReason] = useState<WrongDataReason>('inaccurate_score')
  const [note, setNote] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    if (isOpen) {
      selectRef.current?.focus()
    }
  }, [isOpen])

  const closePanel = () => {
    setIsOpen(false)
    triggerRef.current?.focus()
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setErrorMessage(null)
    setSuccessMessage(null)

    try {
      await onSubmitReport({
        reason,
        note: note.trim() ? note.trim() : undefined,
      })
      setNote('')
      setIsOpen(false)
      setSuccessMessage(t('verification.report_success'))
      triggerRef.current?.focus()
    } catch (err) {
      setErrorMessage(getApiErrorMessage(err, t))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => {
          setErrorMessage(null)
          setIsOpen((prev) => !prev)
        }}
        aria-expanded={isOpen}
        aria-controls={panelId}
        aria-label={`${t('verification.report_wrong_btn')} — ${entityName}`}
        className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-muted)] text-xs font-semibold transition-colors cursor-pointer"
      >
        <Flag className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{t('verification.report_wrong_btn')}</span>
      </button>

      {successMessage && (
        <p
          role="status"
          className="text-xs font-medium text-[var(--success-ink)] bg-[var(--success-bg)] border border-[var(--success-border)] rounded-xl px-3 py-2"
        >
          {successMessage}
        </p>
      )}

      {isOpen && (
        <form
          id={panelId}
          onSubmit={handleSubmit}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.stopPropagation()
              closePanel()
            }
          }}
          className="flex flex-col gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-3 text-left"
        >
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor={reasonId}
              className="text-xs font-bold text-[var(--ink)]"
            >
              {t('verification.report_reason_label')}
            </label>
            <button
              type="button"
              onClick={closePanel}
              aria-label={t('nav.close')}
              className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-[var(--ink-muted)] hover:bg-[var(--surface)] cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <select
            ref={selectRef}
            id={reasonId}
            value={reason}
            onChange={(e) => setReason(e.target.value as WrongDataReason)}
            className="w-full min-h-[44px] rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-medium text-[var(--ink)]"
          >
            {REASON_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {t(`verification.reasons.${opt}`)}
              </option>
            ))}
          </select>

          <div className="flex flex-col gap-1">
            <label
              htmlFor={noteId}
              className="text-xs font-semibold text-[var(--ink-muted)]"
            >
              {t('verification.report_note_label')}
            </label>
            <textarea
              id={noteId}
              rows={2}
              maxLength={500}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t('verification.report_note_placeholder')}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)]"
            />
          </div>

          {errorMessage && (
            <p
              role="alert"
              className="text-xs font-medium text-[var(--danger-ink)] bg-[var(--danger-bg)] border border-[var(--danger-border)] rounded-xl px-3 py-2"
            >
              {errorMessage}
            </p>
          )}

          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={submitting}
              aria-busy={submitting}
              data-action-fill="true"
              className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--action)] hover:bg-[var(--action-hover)] text-[var(--action-ink)] px-3 py-2 text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
              <span>
                {submitting ? t('verification.report_submitting') : t('verification.report_submit')}
              </span>
            </button>
            <button
              type="button"
              onClick={closePanel}
              className="min-h-[44px] inline-flex items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-muted)] cursor-pointer"
            >
              {t('verification.report_cancel')}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
