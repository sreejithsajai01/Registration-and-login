import { useRef, useState } from 'react'
import './LandingPage.css'

export default function LandingPage({ onOpenAuth, isBlurred = false }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const previewRef = useRef(null)

  const handleLearnMore = () => {
    previewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  return (
    <div className={`landing-root${isBlurred ? ' is-blurred' : ''}`}>
      <header className="landing-header">
        <div className="landing-logo-placeholder" aria-label="Brand logo" />

        <nav className="landing-nav" aria-label="Primary navigation">
          <button type="button" className="landing-nav-link">
            Nav 1
          </button>
          <button type="button" className="landing-nav-link">
            Nav 2
          </button>
          <button type="button" className="landing-nav-link">
            Nav 3
          </button>
          <button type="button" className="landing-nav-link">
            Nav 4
          </button>
        </nav>

        <div className="landing-header-actions">
          <button
            type="button"
            className="landing-signin-btn"
            onClick={() => onOpenAuth('signin')}
          >
            Sign In
          </button>
          <button
            type="button"
            className="landing-join-btn"
            onClick={() => onOpenAuth('signup')}
          >
            Join as a Creator
          </button>
          <button
            type="button"
            className="landing-mobile-menu-btn"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="4" y1="7" x2="20" y2="7" />
              <line x1="4" y1="12" x2="20" y2="12" />
              <line x1="4" y1="17" x2="20" y2="17" />
            </svg>
          </button>
        </div>
      </header>

      <div className={`landing-mobile-drawer${mobileMenuOpen ? ' open' : ''}`}>
        <button type="button" className="landing-nav-link" style={{ textAlign: 'left' }}>
          Nav 1
        </button>
        <button type="button" className="landing-nav-link" style={{ textAlign: 'left' }}>
          Nav 2
        </button>
        <button type="button" className="landing-nav-link" style={{ textAlign: 'left' }}>
          Nav 3
        </button>
        <button type="button" className="landing-nav-link" style={{ textAlign: 'left' }}>
          Nav 4
        </button>
      </div>

      <main className="landing-main">
        <p className="landing-eyebrow">PLACEHOLDER EYEBROW TEXT</p>
        <h1 className="landing-headline">Lo-Fi Dummy Headline Goes Here</h1>
        <p className="landing-subtitle">
          Placeholder supporting copy for the dummy landing page. This text stands in for real messaging until content is finalized.
        </p>

        <div className="landing-cta-group">
          <button
            type="button"
            className="landing-cta-primary"
            onClick={() => onOpenAuth('get-started')}
          >
            Get Started
          </button>
          <button
            type="button"
            className="landing-cta-secondary"
            onClick={handleLearnMore}
          >
            Learn More
          </button>
        </div>

        <div ref={previewRef} className="landing-image-placeholder">
          IMAGE PLACEHOLDER
        </div>
      </main>
    </div>
  )
}
