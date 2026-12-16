/**
 * The finder's two big buttons: take a photo, or upload a document. Shared by
 * the lesson finder (which hands the file to the composer) and the homework
 * screen (which sends it straight to Ask).
 *
 * @fileType component
 * @domain frontend
 */
'use client'

interface UploadActionsProps {
  t: (key: string) => string
  disabled?: boolean
  onCamera: () => void
  onUpload: () => void
}

export function UploadActions({ t, disabled, onCamera, onUpload }: UploadActionsProps) {
  return (
    <div className="upload-actions">
      <button type="button" className="upload-button" onClick={onCamera} disabled={disabled}>
        <svg viewBox="0 0 24 24" className="pl-icon" aria-hidden="true">
          <path d="m8 5 2-3h4l2 3h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z" />
          <circle cx="12" cy="12" r="4" />
        </svg>
        <span>{t('camera')}</span>
      </button>
      <button type="button" className="upload-button" onClick={onUpload} disabled={disabled}>
        <svg viewBox="0 0 24 24" className="pl-icon" aria-hidden="true">
          <path d="M14 2H5a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V9zM14 2v7h7M12 18v-6M9 15l3-3 3 3" />
        </svg>
        <span>{t('upload')}</span>
      </button>
    </div>
  )
}
