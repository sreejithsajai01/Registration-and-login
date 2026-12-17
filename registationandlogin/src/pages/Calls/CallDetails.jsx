import { useState } from 'react'
import './Calls.css'

const DECLINE_REASONS = [
  "I'm not available then",
  'Not something I offer',
  'Fully booked this week',
  'Other',
]

export function DeclineRequestModal({
  call,
  onCancel,
  onConfirmDecline,
}) {
  const [selectedReason, setSelectedReason] = useState(DECLINE_REASONS[0])
  const [message, setMessage] = useState('')
  const [sendBookingLink, setSendBookingLink] = useState(true)
  const [noteError, setNoteError] = useState('')

  if (!call) return null

  const firstName = call.callerName.split(' ')[0]

  const handleSubmit = (e) => {
    e.preventDefault()
    if (selectedReason === 'Other' && message.trim().length < 5) {
      setNoteError('Please add a short note explaining why you are declining.')
      return
    }
    const reasonSummary = message.trim()
      ? `${selectedReason} — ${message.trim()}`
      : selectedReason
    onConfirmDecline(call.id, reasonSummary, sendBookingLink)
  }

  return (
    <div
      className="decline-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`Decline ${firstName}'s request`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel()
      }}
    >
      <form className="decline-modal-card" onSubmit={handleSubmit}>
        <div className="decline-modal-header">
          <div>
            <h2 className="decline-modal-title">
              Decline {firstName}&apos;s request?
            </h2>
            <p className="decline-modal-subtitle">
              {call.dateLabel} · {call.timeLabel} · Video · {call.duration} · ₹
              {call.price.toLocaleString('en-IN')}
            </p>
          </div>
          <button
            type="button"
            className="decline-close-btn"
            aria-label="Close modal"
            onClick={onCancel}
          >
            ×
          </button>
        </div>

        <div>
          <span className="decline-section-label">Reason</span>
          <div className="decline-reasons-wrap">
            {DECLINE_REASONS.map((reason) => {
              const active = selectedReason === reason
              return (
                <button
                  key={reason}
                  type="button"
                  className={`decline-reason-pill${active ? ' active' : ''}`}
                  onClick={() => {
                    setSelectedReason(reason)
                    setNoteError('')
                  }}
                >
                  {reason}
                </button>
              )
            })}
          </div>
        </div>

        <div>
          <span className="decline-section-label" style={{ marginBottom: 2 }}>
            Message for {firstName}{' '}
            <span style={{ fontWeight: 400, color: '#71717a' }}>
              {selectedReason === 'Other' ? '(required)' : '(optional)'}
            </span>
          </span>
          <p className="decline-msg-helper">
            {firstName} will see this. A short note on why helps.
          </p>

          <div className={`decline-textarea-wrap${noteError ? ' has-error' : ''}`}>
            <textarea
              className="decline-textarea"
              maxLength={300}
              placeholder={`e.g. "So sorry ${firstName}, I'm travelling that day — would love to chat another time!"`}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value)
                if (noteError) setNoteError('')
              }}
            />
            <div className="decline-char-count">{message.length} / 300</div>
          </div>
          {noteError && <p className="bk-error">{noteError}</p>}
        </div>

        <label className="decline-checkbox-row">
          <input
            type="checkbox"
            className="decline-checkbox-input"
            checked={sendBookingLink}
            onChange={(e) => setSendBookingLink(e.target.checked)}
          />
          <div>
            <div style={{ fontSize: 12.5, fontWeight: 600, color: '#18181b' }}>
              Send my booking link so {firstName} can pick another time
            </div>
            <div style={{ fontSize: 11, color: '#71717a', marginTop: 2 }}>
              They&apos;ll see your open times for the next 30 days.
            </div>
          </div>
        </label>

        <div className="decline-refund-banner">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <rect x="2" y="5" width="20" height="14" rx="2" />
            <line x1="2" y1="10" x2="22" y2="10" />
          </svg>
          <span>
            {firstName} gets their ₹{call.price.toLocaleString('en-IN')} back automatically. The slot opens up for others.
          </span>
        </div>

        <div className="decline-modal-actions">
          <button
            type="button"
            className="bk-btn-outline"
            style={{ borderRadius: 10, padding: '9px 18px' }}
            onClick={onCancel}
          >
            Cancel
          </button>
          <button type="submit" className="calls-btn-red">
            Decline request
          </button>
        </div>
      </form>
    </div>
  )
}

export default function CallDetails({
  call,
  onClose,
  onAccept,
  onOpenDeclineModal,
  onJoin,
}) {
  if (!call) return null

  const initials = call.callerName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div
      className="calls-drawer-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="calls-drawer" role="dialog" aria-modal="true" aria-label="Call details">
        <div>
          <div className="calls-drawer-header">
            <div>
              <div style={{ fontSize: 14, fontWeight: 700 }}>Call request details</div>
              <div style={{ fontSize: 11, color: '#71717a' }}>
                Ref #{call.id.slice(-6)}
              </div>
            </div>
            <button
              type="button"
              className="avail-icon-btn"
              aria-label="Close details"
              onClick={onClose}
            >
              ×
            </button>
          </div>

          <div className="calls-caller-row" style={{ marginBottom: 16 }}>
            <div className="calls-avatar" style={{ width: 44, height: 44, fontSize: 14 }}>
              {initials}
            </div>
            <div>
              <div className="calls-caller-name">
                {call.callerName}
                <span
                  className={`calls-type-badge${call.callerType === 'Brand' ? ' brand' : ''}`}
                >
                  {call.callerType}
                </span>
              </div>
              <div className="calls-meta-line">{call.callerEmail}</div>
            </div>
          </div>

          <div className="calls-detail-block">
            <div className="calls-detail-row">
              <span style={{ color: '#71717a' }}>Package</span>
              <strong>{call.packageTitle}</strong>
            </div>
            <div className="calls-detail-row">
              <span style={{ color: '#71717a' }}>Date &amp; Time</span>
              <strong>
                {call.dateLabel} · {call.timeLabel}
              </strong>
            </div>
            <div className="calls-detail-row">
              <span style={{ color: '#71717a' }}>Duration</span>
              <strong>{call.duration}</strong>
            </div>
            <div className="calls-detail-row">
              <span style={{ color: '#71717a' }}>Payment</span>
              <strong>₹{call.price.toLocaleString('en-IN')}</strong>
            </div>
            <div className="calls-detail-row">
              <span style={{ color: '#71717a' }}>Status</span>
              <strong style={{ textTransform: 'capitalize' }}>{call.status}</strong>
            </div>
          </div>

          <div className="calls-detail-block">
            <div style={{ fontSize: 11, fontWeight: 600, color: '#71717a', marginBottom: 6 }}>
              Topic &amp; agenda
            </div>
            <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.5, color: '#27272a' }}>
              {call.topic}
            </p>
          </div>

          {call.declineReason && (
            <div
              className="calls-detail-block"
              style={{ backgroundColor: '#fef2f2', borderColor: '#fecaca' }}
            >
              <div style={{ fontSize: 11, fontWeight: 600, color: '#b91c1c', marginBottom: 4 }}>
                Decline reason (refunded)
              </div>
              <p style={{ margin: 0, fontSize: 12, color: '#7f1d1d' }}>
                {call.declineReason}
              </p>
            </div>
          )}
        </div>

        <div
          style={{
            display: 'flex',
            gap: 10,
            paddingTop: 16,
            borderTop: '1px solid #f0eff4',
          }}
        >
          {call.status === 'pending' && (
            <>
              <button
                type="button"
                className="bk-btn-outline"
                style={{ flex: 1, color: '#dc2626', borderColor: '#fecaca' }}
                onClick={() => onOpenDeclineModal(call)}
              >
                Decline
              </button>
              <button
                type="button"
                className="bk-btn-dark"
                style={{ flex: 1 }}
                onClick={() => onAccept(call.id)}
              >
                Accept Request
              </button>
            </>
          )}

          {call.status === 'upcoming' && (
            <>
              <button
                type="button"
                className="bk-btn-outline"
                style={{ flex: 1, color: '#dc2626', borderColor: '#fecaca' }}
                onClick={() => onOpenDeclineModal(call)}
              >
                Cancel Call
              </button>
              <button
                type="button"
                className="bk-btn-dark"
                style={{ flex: 1 }}
                onClick={() => onJoin(call)}
              >
                Join Call
              </button>
            </>
          )}

          {(call.status === 'completed' || call.status === 'declined') && (
            <button
              type="button"
              className="bk-btn-outline"
              style={{ width: '100%' }}
              onClick={onClose}
            >
              Close
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
