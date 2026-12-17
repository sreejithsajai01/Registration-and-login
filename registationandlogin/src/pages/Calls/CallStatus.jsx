import { useEffect, useState } from 'react'
import './Calls.css'

export function CallNotificationBanner({
  call,
  phase = 'soon', // soon | started
  onJoin,
  onDismiss,
}) {
  if (!call) return null

  const isStarted = phase === 'started'
  const firstName = call.callerName.split(' ')[0]

  return (
    <div className="calls-float-notif" role="status">
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
          <div className="calls-avatar" style={{ width: 30, height: 30, fontSize: 11 }}>
            {call.callerName[0]}
          </div>
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                fontSize: 9.5,
                fontWeight: 700,
                letterSpacing: '0.04em',
                color: isStarted ? '#dc2626' : '#71717a',
              }}
            >
              {isStarted && <span className="calls-live-dot" aria-hidden="true" />}
              <span>{isStarted ? 'LIVE NOW' : 'STARTS IN 10 MIN'}</span>
            </div>
            <div style={{ fontSize: 12.5, fontWeight: 700, color: '#18181b', marginTop: 2 }}>
              {isStarted
                ? `${firstName} is waiting — your call has started`
                : `Your call with ${firstName} is coming up`}
            </div>
            <div style={{ fontSize: 11, color: '#71717a', marginTop: 2 }}>
              {call.callerName} · Video · {call.duration}
            </div>
          </div>
        </div>

        <button
          type="button"
          className="avail-icon-btn"
          style={{ width: 22, height: 22, border: 'none' }}
          aria-label="Dismiss notification"
          onClick={onDismiss}
        >
          ×
        </button>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 12 }}>
        <button type="button" className="bk-btn-outline" onClick={onDismiss}>
          {isStarted ? 'Dismiss' : 'Remind me in 5 min'}
        </button>
        <button
          type="button"
          className={isStarted ? 'calls-btn-red' : 'bk-btn-dark'}
          style={isStarted ? { padding: '7px 14px', fontSize: 12, borderRadius: 8 } : undefined}
          onClick={() => onJoin(call)}
        >
          {isStarted ? 'Join now' : 'Open lobby'}
        </button>
      </div>
    </div>
  )
}

export default function CallStatus({ activeCall, onEndCall, onLeaveRoom }) {
  const [micOn, setMicOn] = useState(true)
  const [camOn, setCamOn] = useState(true)
  const [secondsElapsed, setSecondsElapsed] = useState(0)

  useEffect(() => {
    if (!activeCall) return undefined
    const timer = setInterval(() => {
      setSecondsElapsed((prev) => prev + 1)
    }, 1000)
    return () => clearInterval(timer)
  }, [activeCall])

  if (!activeCall) return null

  const mins = String(Math.floor(secondsElapsed / 60)).padStart(2, '0')
  const secs = String(secondsElapsed % 60).padStart(2, '0')

  return (
    <div className="bk-modal-backdrop" role="dialog" aria-modal="true" aria-label="Live call room">
      <div
        className="bk-modal-card"
        style={{
          maxWidth: 460,
          backgroundColor: '#141416',
          color: '#ffffff',
          borderColor: '#27272a',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <span className="calls-widget-pill live" style={{ marginBottom: 0 }}>
            <span className="calls-live-dot" />
            LIVE CALL · {mins}:{secs}
          </span>
          <span style={{ fontSize: 11.5, color: '#a1a1aa' }}>
            {activeCall.duration}
          </span>
        </div>

        <div
          style={{
            height: 200,
            borderRadius: 12,
            backgroundColor: '#1f1f23',
            border: '1px solid #27272a',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 16,
            gap: 8,
          }}
        >
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: '50%',
              backgroundColor: '#27272a',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 18,
              fontWeight: 700,
            }}
          >
            {activeCall.callerName
              .split(' ')
              .map((p) => p[0])
              .join('')
              .slice(0, 2)
              .toUpperCase()}
          </div>
          <div style={{ fontSize: 14, fontWeight: 700 }}>{activeCall.callerName}</div>
          <div style={{ fontSize: 11.5, color: '#a1a1aa' }}>
            {camOn ? 'Video connected' : 'Audio only'} · {micOn ? 'Mic active' : 'Muted'}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="bk-btn-outline"
            style={{ backgroundColor: '#27272a', borderColor: '#3f3f46', color: '#ffffff' }}
            onClick={() => setMicOn((prev) => !prev)}
          >
            {micOn ? 'Mute Mic' : 'Unmute Mic'}
          </button>
          <button
            type="button"
            className="bk-btn-outline"
            style={{ backgroundColor: '#27272a', borderColor: '#3f3f46', color: '#ffffff' }}
            onClick={() => setCamOn((prev) => !prev)}
          >
            {camOn ? 'Turn Camera Off' : 'Turn Camera On'}
          </button>
          <button
            type="button"
            className="bk-btn-outline"
            style={{ backgroundColor: '#27272a', borderColor: '#3f3f46', color: '#ffffff' }}
            onClick={onLeaveRoom}
          >
            Minimize
          </button>
          <button
            type="button"
            className="calls-btn-red"
            style={{ padding: '8px 14px', fontSize: 12, borderRadius: 8 }}
            onClick={() => onEndCall(activeCall.id)}
          >
            End Call
          </button>
        </div>
      </div>
    </div>
  )
}
