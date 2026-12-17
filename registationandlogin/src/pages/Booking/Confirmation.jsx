import './Booking.css'

export default function Confirmation({
  booking,
  user,
  onViewCalls,
  onBookAnother,
}) {
  const creatorName =
    user?.firstName && user?.lastName
      ? `${user.firstName} ${user.lastName}`
      : 'Aanya Kapoor'

  if (!booking) return null

  return (
    <div className="booking-page">
      <div className="bk-confirm-card">
        <div className="bk-confirm-icon" aria-hidden="true">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>

        <h1 className="booking-page-title">Booking request sent</h1>
        <p className="booking-page-subtitle">
          {creatorName} will review your request and confirm shortly. You&apos;ll only be charged once approved.
        </p>

        <div className="bk-confirm-summary">
          <div className="bk-confirm-row">
            <span style={{ color: '#71717a' }}>Call</span>
            <strong>{booking.packageTitle}</strong>
          </div>
          <div className="bk-confirm-row">
            <span style={{ color: '#71717a' }}>Date &amp; Time</span>
            <strong>
              {booking.dateLabel} · {booking.timeLabel}
            </strong>
          </div>
          <div className="bk-confirm-row">
            <span style={{ color: '#71717a' }}>Caller</span>
            <strong>
              {booking.callerName} ({booking.callerType})
            </strong>
          </div>
          <div className="bk-confirm-row">
            <span style={{ color: '#71717a' }}>Amount</span>
            <strong>₹{booking.price.toLocaleString('en-IN')}</strong>
          </div>
          <div className="bk-confirm-row">
            <span style={{ color: '#71717a' }}>Status</span>
            <strong style={{ color: '#b45309' }}>Pending approval</strong>
          </div>
        </div>

        <div className="booking-top-actions" style={{ justifyContent: 'center' }}>
          <button type="button" className="bk-btn-outline" onClick={onBookAnother}>
            Book another call
          </button>
          <button type="button" className="bk-btn-dark" onClick={onViewCalls}>
            View in Calls
          </button>
        </div>
      </div>
    </div>
  )
}
