import { useState } from 'react'
import './Booking.css'

export default function BookingLanding({
  availabilitySaved,
  onSetupBookings,
}) {
  const [aiAgentEnabled, setAiAgentEnabled] = useState(false)
  const completedSteps = (availabilitySaved ? 1 : 0) + (aiAgentEnabled ? 1 : 0)

  return (
    <div className="booking-page">
      <div className="booking-top-row" style={{ marginBottom: 16 }}>
        <div>
          <h1 className="booking-page-title">Bookings</h1>
          <p className="booking-page-subtitle">
            Get booked for 1:1 calls by fans and brands.
          </p>
        </div>
      </div>

      <section className="bk-hero-card">
        <div>
          <span className="bk-hero-eyebrow">BOOKINGS · 1:1 CALLS</span>
          <h2 className="bk-hero-title">
            Get paid for your time, and let brands come to you
          </h2>
          <p className="bk-hero-desc">
            Fans book paid video or voice calls with you. Brands book calls to talk collabs. You set the hours and prices — and approve every request.
          </p>
          <button
            type="button"
            className="bk-hero-cta"
            onClick={onSetupBookings}
          >
            Set up bookings
            <span aria-hidden="true">↗</span>
          </button>
          <p className="bk-hero-footnote">
            Takes about 3 minutes. Nothing goes live until you share your link.
          </p>
        </div>

        <div className="bk-hero-preview">
          <div className="bk-hero-float-card">
            <div className="bk-hero-float-top">
              <div className="bk-hero-float-user">
                <div className="bk-avatar-sm">P</div>
                <div>
                  <div style={{ fontSize: 11.5, fontWeight: 700 }}>Priya Sharma</div>
                  <div style={{ fontSize: 9.5, color: '#71717a' }}>
                    Video · 30 min · Thu 4:00 PM
                  </div>
                </div>
              </div>
              <div style={{ fontSize: 12, fontWeight: 700 }}>₹1,500</div>
            </div>
            <div className="bk-hero-float-actions">
              <button
                type="button"
                className="bk-pill-decline"
                onClick={onSetupBookings}
              >
                Decline
              </button>
              <button
                type="button"
                className="bk-pill-accept"
                onClick={onSetupBookings}
              >
                Accept
              </button>
            </div>
          </div>

          <div className="bk-hero-white-chip">
            <span aria-hidden="true">💎</span>
            <span>Nike wants a collab call</span>
          </div>
        </div>
      </section>

      <div className="bk-steps-header">
        <span className="bk-steps-label">GET STARTED · 2 STEPS · 1 OPTIONAL</span>
        <span className="bk-steps-count">{completedSteps} of 2 done</span>
      </div>

      <div className="bk-steps-unified">
        <div className="bk-step-pane">
          <div>
            <span className={`bk-step-num-box${availabilitySaved ? ' done' : ''}`}>
              {availabilitySaved ? '✓' : '1'}
            </span>
            <h3 className="bk-step-title">Set your hours &amp; prices</h3>
            <p className="bk-step-desc">
              Pick when people can book you and what each call costs — all on one page.
            </p>
          </div>
          <div>
            <button
              type="button"
              className="bk-btn-dark"
              onClick={onSetupBookings}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              Set hours &amp; prices
            </button>
          </div>
        </div>

        <div
          className="bk-step-pane"
          style={{ cursor: 'pointer' }}
          onClick={() => setAiAgentEnabled((prev) => !prev)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              setAiAgentEnabled((prev) => !prev)
            }
          }}
        >
          <div>
            <span className={`bk-step-num-box${aiAgentEnabled ? ' done' : ''}`}>
              {aiAgentEnabled ? '✓' : '2'}
            </span>
            <h3 className="bk-step-title">
              Let AI take brand calls
              <span className="bk-optional-tag">Optional</span>
            </h3>
            <p className="bk-step-desc">
              Your AI agent talks in your voice, finds out budget and timeline, and sends you a summary.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
