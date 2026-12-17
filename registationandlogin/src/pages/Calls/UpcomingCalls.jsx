import { useState } from 'react'
import CallDetails, { DeclineRequestModal } from './CallDetails'
import CallStatus from './CallStatus'
import './Calls.css'

function KpiBroadcastIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="1.8" aria-hidden="true">
      <circle cx="12" cy="12" r="2" />
      <path d="M16.24 7.76a6 6 0 0 1 0 8.49m-8.48-.01a6 6 0 0 1 0-8.49m11.31-2.82a10 10 0 0 1 0 14.14m-14.14 0a10 10 0 0 1 0-14.14" />
    </svg>
  )
}

export default function UpcomingCalls({
  calls,
  callAlertPhase,
  onAcceptRequest,
  onDeclineCall,
  onRestoreDeclinedCall,
  onCancelAllUpcoming,
  onCompleteCall,
  onRescheduleCall,
  onOpenAvailability,
}) {
  const [showPast, setShowPast] = useState(false)
  const [selectedCallId, setSelectedCallId] = useState(null)
  const [declineTargetCall, setDeclineTargetCall] = useState(null)
  const [moreMenuId, setMoreMenuId] = useState('')
  const [liveCall, setLiveCall] = useState(null)
  const [toastState, setToastState] = useState(null) // { text, undoCallId? }

  const showToast = (text, undoCallId = null) => {
    setToastState({ text, undoCallId })
    setTimeout(() => setToastState(null), 4000)
  }

  const pendingCalls = calls.filter((c) => c.status === 'pending')
  const upcomingCalls = calls.filter((c) => c.status === 'upcoming')
  const pastCalls = calls.filter(
    (c) => c.status === 'completed' || c.status === 'declined',
  )

  const nextUpcomingCall = upcomingCalls[0] || null
  const selectedCall = calls.find((c) => c.id === selectedCallId) || null

  const handleAccept = (id) => {
    const target = calls.find((c) => c.id === id)
    onAcceptRequest(id)
    setSelectedCallId(null)
    if (target) {
      showToast(`Accepted call with ${target.callerName}`)
    }
  }

  const handleDeclineConfirm = (id, reason) => {
    const target = calls.find((c) => c.id === id)
    onDeclineCall(id, reason)
    setDeclineTargetCall(null)
    setSelectedCallId(null)
    if (target) {
      const firstName = target.callerName.split(' ')[0]
      showToast(
        `Request declined · ${firstName} is refunded ₹${target.price.toLocaleString('en-IN')}`,
        target.id,
      )
    }
  }

  return (
    <div className="calls-page">
      <div className="calls-top-header">
        <div>
          <h1 className="booking-page-title">Bookings</h1>
          <p className="booking-page-subtitle">
            Manage 1:1 call requests from fans and brands, and your upcoming calls.
          </p>
        </div>

        <div className="booking-top-actions">
          <button
            type="button"
            className="bk-btn-outline"
            onClick={onOpenAvailability}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            Manage availability &amp; Pricing
          </button>
        </div>
      </div>

      <div className="calls-kpi-grid">
        <div className="calls-kpi-card">
          <div className="calls-kpi-label">
            <KpiBroadcastIcon />
            Total live streams
          </div>
          <div className="calls-kpi-box">
            <div className="calls-kpi-value">1,000</div>
          </div>
          <div className="calls-kpi-growth">↗ +12 from last week</div>
        </div>
        <div className="calls-kpi-card">
          <div className="calls-kpi-label">
            <KpiBroadcastIcon />
            Total video calls
          </div>
          <div className="calls-kpi-box">
            <div className="calls-kpi-value">1,000</div>
          </div>
          <div className="calls-kpi-growth">↗ +12 from last week</div>
        </div>
        <div className="calls-kpi-card">
          <div className="calls-kpi-label">
            <KpiBroadcastIcon />
            Total audio calls
          </div>
          <div className="calls-kpi-box">
            <div className="calls-kpi-value">1,000</div>
          </div>
          <div className="calls-kpi-growth">↗ +12 from last week</div>
        </div>
        <div className="calls-kpi-card">
          <div className="calls-kpi-label">
            <KpiBroadcastIcon />
            Total bookings
          </div>
          <div className="calls-kpi-box">
            <div className="calls-kpi-value">1,000</div>
          </div>
          <div className="calls-kpi-growth">↗ +12 from last week</div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 8 }}>
        <button
          type="button"
          className="calls-past-link"
          onClick={() => setShowPast((prev) => !prev)}
        >
          {showPast ? '← Back to active calls' : 'Past calls ›'}
        </button>
      </div>

      <div className="calls-main-grid">
        <div>
          {showPast ? (
            <>
              <div className="calls-section-head">
                <span className="calls-section-title">
                  Past &amp; Declined
                  <span className="calls-tab-count">{pastCalls.length}</span>
                </span>
              </div>
              {pastCalls.length === 0 ? (
                <div className="calls-card" style={{ textAlign: 'center', padding: 28 }}>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>No past calls yet</div>
                </div>
              ) : (
                pastCalls.map((call) => {
                  const initials = call.callerName[0]
                  return (
                    <div key={call.id} className="calls-card">
                      <div className="calls-card-top">
                        <div className="calls-caller-row">
                          <div className="calls-avatar">{initials}</div>
                          <div>
                            <div className="calls-caller-name">
                              {call.callerName}
                              <span className="calls-type-badge">
                                {call.status === 'declined' ? 'Refunded' : 'Completed'}
                              </span>
                            </div>
                            <div className="calls-meta-line">
                              {call.dateLabel} · {call.timeLabel} · {call.duration}
                            </div>
                          </div>
                        </div>
                        <div style={{ fontSize: 13, fontWeight: 700 }}>
                          ₹{call.price.toLocaleString('en-IN')}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="bk-btn-outline"
                        onClick={() => setSelectedCallId(call.id)}
                      >
                        View details ›
                      </button>
                    </div>
                  )
                })
              )}
            </>
          ) : (
            <>
              <div className="calls-section-head">
                <span className="calls-section-title">
                  Needs your response
                  <span className="calls-tab-count">{pendingCalls.length}</span>
                </span>
                <span className="calls-section-note">
                  Unanswered requests expire after 48h, or 2h before the call
                </span>
              </div>

              {pendingCalls.length === 0 ? (
                <div className="calls-card" style={{ textAlign: 'center', padding: 22 }}>
                  <div style={{ fontSize: 12.5, color: '#71717a' }}>
                    All caught up — no pending requests right now.
                  </div>
                </div>
              ) : (
                pendingCalls.map((call) => (
                  <div key={call.id} className="calls-card">
                    <div className="calls-card-top">
                      <div className="calls-caller-row">
                        <div className="calls-avatar">{call.callerName[0]}</div>
                        <div>
                          <div className="calls-caller-name">
                            {call.callerName}
                            <span style={{ fontSize: 10.5, fontWeight: 500, color: '#71717a' }}>
                              {call.callMode || 'Video'} · {call.duration}
                            </span>
                          </div>
                          <div className="calls-meta-line">
                            {call.handle || call.callerEmail} · {call.historyNote || 'First-time booking'}
                          </div>
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: 13.5, fontWeight: 700 }}>
                          ₹{call.price.toLocaleString('en-IN')}
                        </div>
                        <span className="calls-respond-pill">
                          {call.respondWindow || 'Respond in 22h'}
                        </span>
                      </div>
                    </div>

                    <div style={{ fontSize: 11.5, color: '#27272a', marginBottom: 6 }}>
                      📅 {call.dateLabel} · {call.timeLabel}
                    </div>

                    <p className="calls-topic" style={{ color: '#71717a' }}>
                      {call.conflictNote || `"${call.topic}"`}
                    </p>

                    <div className="calls-card-footer">
                      <button
                        type="button"
                        className="calls-past-link"
                        style={{ padding: 0 }}
                        onClick={() => setSelectedCallId(call.id)}
                      >
                        View details ›
                      </button>

                      <div className="calls-actions-group">
                        <button
                          type="button"
                          className="bk-btn-outline"
                          onClick={() => setDeclineTargetCall(call)}
                        >
                          Decline
                        </button>
                        <button
                          type="button"
                          className="bk-btn-dark"
                          onClick={() => handleAccept(call.id)}
                        >
                          Accept
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}

              <div className="calls-section-head" style={{ marginTop: 20 }}>
                <span className="calls-section-title">
                  Upcoming
                  <span className="calls-tab-count">{upcomingCalls.length}</span>
                </span>
              </div>

              {upcomingCalls.length === 0 ? (
                <div className="calls-card" style={{ textAlign: 'center', padding: 22 }}>
                  <div style={{ fontSize: 12.5, color: '#71717a' }}>
                    No upcoming calls scheduled yet.
                  </div>
                </div>
              ) : (
                <>
                  <div className="calls-upcoming-list">
                    {upcomingCalls.map((call, idx) => {
                      const isToday = call.dateLabel.toLowerCase().includes('today')
                      const isFirst = nextUpcomingCall?.id === call.id
                      const isSoon = isFirst && callAlertPhase === 'soon'
                      const isStarted = isFirst && callAlertPhase === 'started'

                      return (
                        <div key={call.id} className="calls-upcoming-row">
                          <div className="calls-caller-row">
                            <div className={`calls-date-pill${isToday ? ' today' : ''}`}>
                              <span style={{ fontSize: 8.5, fontWeight: 700, textTransform: 'uppercase' }}>
                                {isToday ? 'TODAY' : call.dayShort || 'WED'}
                              </span>
                              <span style={{ fontSize: 12.5, fontWeight: 700 }}>
                                {call.dayNumber || (idx === 0 ? '5' : idx === 1 ? '7' : '10')}
                              </span>
                            </div>

                            <div className="calls-avatar" style={{ width: 32, height: 32, fontSize: 11 }}>
                              {call.callerName[0]}
                            </div>

                            <div>
                              <div className="calls-caller-name" style={{ fontSize: 13 }}>
                                {call.callerName}
                              </div>
                              <div className="calls-meta-line">
                                {call.timeLabel} · {call.callMode || 'Video'} · {call.duration} · ₹
                                {call.price.toLocaleString('en-IN')}
                              </div>
                            </div>
                          </div>

                          <div className="calls-actions-group">
                            {isSoon && (
                              <span className="calls-starts-pill">● Starts in 8 min</span>
                            )}
                            {isStarted && (
                              <span className="calls-starts-pill live">● Live now</span>
                            )}

                            {isStarted ? (
                              <button
                                type="button"
                                className="calls-btn-red"
                                style={{ padding: '6px 12px', fontSize: 11.5 }}
                                onClick={() => setLiveCall(call)}
                              >
                                Join now
                              </button>
                            ) : isSoon ? (
                              <button
                                type="button"
                                className="bk-btn-dark"
                                style={{ padding: '6px 12px', fontSize: 11.5 }}
                                onClick={() => setLiveCall(call)}
                              >
                                Join
                              </button>
                            ) : (
                              <button
                                type="button"
                                className="bk-btn-outline"
                                onClick={() => setSelectedCallId(call.id)}
                              >
                                Details
                              </button>
                            )}

                            <div className="calls-more-wrap">
                              <button
                                type="button"
                                className="bk-btn-outline"
                                style={{ border: 'none', padding: '4px 8px' }}
                                aria-label="More actions"
                                onClick={() =>
                                  setMoreMenuId((prev) =>
                                    prev === call.id ? '' : call.id,
                                  )
                                }
                              >
                                ⋯
                              </button>

                              {moreMenuId === call.id && (
                                <div className="calls-more-menu">
                                  <button
                                    type="button"
                                    className="calls-more-item"
                                    onClick={() => {
                                      setLiveCall(call)
                                      setMoreMenuId('')
                                    }}
                                  >
                                    Open call lobby
                                  </button>
                                  <button
                                    type="button"
                                    className="calls-more-item"
                                    onClick={() => {
                                      onRescheduleCall(call.id)
                                      setMoreMenuId('')
                                      showToast(`Rescheduled call with ${call.callerName}`)
                                    }}
                                  >
                                    Reschedule +1 day
                                  </button>
                                  <button
                                    type="button"
                                    className="calls-more-item danger"
                                    onClick={() => {
                                      setMoreMenuId('')
                                      setDeclineTargetCall(call)
                                    }}
                                  >
                                    Cancel &amp; refund
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  <div style={{ textAlign: 'center', marginTop: 18 }}>
                    <button
                      type="button"
                      className="calls-btn-red"
                      style={{ padding: '8px 16px', fontSize: 11.5, borderRadius: 8 }}
                      onClick={() => {
                        onCancelAllUpcoming()
                        showToast('Cancelled all upcoming calls and issued refunds')
                      }}
                    >
                      Cancel all upcoming calls
                    </button>
                  </div>
                </>
              )}
            </>
          )}
        </div>

        <aside>
          {nextUpcomingCall && (
            <div className="calls-dark-widget">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <span style={{ fontSize: 10.5, color: '#a1a1aa', fontWeight: 500 }}>
                  Next call
                </span>
                <span style={{ fontSize: 11, color: '#a1a1aa' }}>
                  {callAlertPhase === 'started'
                    ? 'Live now'
                    : callAlertPhase === 'soon'
                      ? 'in 8 min'
                      : 'in 2h 15m'}
                </span>
              </div>

              <div className="calls-caller-row" style={{ marginBottom: 12 }}>
                <div
                  className="calls-avatar"
                  style={{ backgroundColor: '#27272a', color: '#ffffff' }}
                >
                  {nextUpcomingCall.callerName[0]}
                </div>
                <div>
                  <h2 className="calls-widget-title">{nextUpcomingCall.callerName}</h2>
                  <p className="calls-widget-sub" style={{ marginBottom: 0 }}>
                    {nextUpcomingCall.dateLabel} · {nextUpcomingCall.timeLabel} ·{' '}
                    {nextUpcomingCall.callMode || 'Video'} · {nextUpcomingCall.duration}
                  </p>
                </div>
              </div>

              <button
                type="button"
                className={`calls-widget-join${
                  callAlertPhase === 'started'
                    ? ' live'
                    : callAlertPhase === 'default'
                      ? ' muted'
                      : ''
                }`}
                onClick={() => setLiveCall(nextUpcomingCall)}
              >
                {callAlertPhase === 'started'
                  ? 'Join now'
                  : callAlertPhase === 'soon'
                    ? 'Join call'
                    : `Opens at 3:50 PM`}
              </button>

              <p style={{ margin: '8px 0 0', fontSize: 10, color: '#71717a', textAlign: 'center' }}>
                Check your camera and mic in the lobby before {nextUpcomingCall.callerName.split(' ')[0]} joins.
              </p>
            </div>
          )}

          <div
            className="avail-card"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              padding: '12px 14px',
            }}
          >
            <div style={{ fontSize: 11.5, color: '#27272a', lineHeight: 1.4 }}>
              <strong>Your AI agent spoke with 2 brands</strong> — Zomato and Lenskart
            </div>
            <button
              type="button"
              className="calls-past-link"
              style={{ flexShrink: 0 }}
              onClick={() => setShowPast(true)}
            >
              View all ›
            </button>
          </div>
        </aside>
      </div>

      <CallDetails
        call={selectedCall}
        onClose={() => setSelectedCallId(null)}
        onAccept={handleAccept}
        onOpenDeclineModal={(callObj) => {
          setSelectedCallId(null)
          setDeclineTargetCall(callObj)
        }}
        onJoin={(callObj) => {
          setSelectedCallId(null)
          setLiveCall(callObj)
        }}
      />

      <DeclineRequestModal
        call={declineTargetCall}
        onCancel={() => setDeclineTargetCall(null)}
        onConfirmDecline={handleDeclineConfirm}
      />

      <CallStatus
        activeCall={liveCall}
        onLeaveRoom={() => setLiveCall(null)}
        onEndCall={(id) => {
          onCompleteCall(id)
          setLiveCall(null)
          showToast('Call completed')
        }}
      />

      {toastState && (
        <div className="calls-undo-toast" role="status">
          <span>✓ {toastState.text}</span>
          {toastState.undoCallId && (
            <button
              type="button"
              className="calls-undo-btn"
              onClick={() => {
                onRestoreDeclinedCall(toastState.undoCallId)
                setToastState(null)
              }}
            >
              Undo
            </button>
          )}
        </div>
      )}
    </div>
  )
}
