import { useState } from 'react'
import './DashboardLayout.css'

export default function DashboardLayout({
  user,
  activeSection,
  onNavigate,
  onSignOut,
  children,
}) {
  const [mobileOpen, setMobileOpen] = useState(false)

  const displayName =
    user?.firstName && user?.lastName
      ? `${user.firstName} ${user.lastName}`
      : 'Karina Dang'
  const username = user?.username || 'aanya'
  const emailDisplay = user?.email || 'karinadang.design@gmail.com'
  const initials = displayName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const handleNav = (target) => {
    setMobileOpen(false)
    onNavigate(target)
  }

  return (
    <div className="app-shell">
      <div className="app-mobile-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="app-brand-icon" aria-hidden="true" />
          <span className="app-brand-name">Creators.app</span>
        </div>
        <button
          type="button"
          className="app-mobile-menu-trigger"
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="4" y1="7" x2="20" y2="7" />
            <line x1="4" y1="12" x2="20" y2="12" />
            <line x1="4" y1="17" x2="20" y2="17" />
          </svg>
          Menu
        </button>
      </div>

      {mobileOpen && (
        <div
          className="app-sidebar-backdrop"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside className={`app-sidebar${mobileOpen ? ' open' : ''}`}>
        <div>
          <div className="app-brand">
            <span className="app-brand-icon" aria-hidden="true" />
            <p className="app-brand-name">Creators.app</p>
          </div>

          <div className="app-section-label">Your website</div>
          <button
            type="button"
            className="app-creator-pill"
            onClick={() => handleNav('creator-dashboard')}
            title="Preview your website"
          >
            <span className="app-creator-pill-left">
              <span className="app-creator-avatar">
                {user?.avatar ? <img src={user.avatar} alt={displayName} /> : initials}
              </span>
              <span className="app-creator-url">creators.app/{username}</span>
            </span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#a1a1aa" strokeWidth="2">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>

          <div className="app-nav-section">
            <div className="app-section-label">Overview</div>
            <button
              type="button"
              data-clickable="true"
              className={`app-nav-item${activeSection === 'home' ? ' active' : ''}`}
              onClick={() => handleNav('creator-dashboard')}
            >
              <span className="app-nav-item-left">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                  <polyline points="9 22 9 12 15 12 15 22" />
                </svg>
                Home
              </span>
            </button>

            <button
              type="button"
              data-clickable="true"
              className={`app-nav-item${activeSection === 'bookings' ? ' active' : ''}`}
              onClick={() => handleNav('bookings')}
            >
              <span className="app-nav-item-left">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                Bookings
              </span>
            </button>

            <button
              type="button"
              className="app-nav-item"
            >
              <span className="app-nav-item-left">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
                Messages
              </span>
            </button>

            <button
              type="button"
              className="app-nav-item"
            >
              <span className="app-nav-item-left">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <line x1="18" y1="20" x2="18" y2="10" />
                  <line x1="12" y1="20" x2="12" y2="4" />
                  <line x1="6" y1="20" x2="6" y2="14" />
                </svg>
                Analytics
              </span>
            </button>
          </div>

          <div className="app-nav-section">
            <div className="app-section-label">Main</div>
            <button
              type="button"
              className="app-nav-item"
            >
              <span className="app-nav-item-left">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <rect x="2" y="7" width="20" height="14" rx="2" />
                  <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                </svg>
                Brands &amp; Work
              </span>
              <span className="app-nav-badge">3</span>
            </button>

            <button
              type="button"
              className="app-nav-item"
            >
              <span className="app-nav-item-left">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                </svg>
                DM Automation
              </span>
            </button>

            <button
              type="button"
              className="app-nav-item"
            >
              <span className="app-nav-item-left">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <path d="M8 2v4M16 2v4M3 10h18M9 16l2 2 4-4" />
                </svg>
                Scheduling Posts
              </span>
            </button>
          </div>

          <div className="app-nav-section">
            <div className="app-section-label">More</div>
            <button
              type="button"
              className="app-nav-item"
            >
              <span className="app-nav-item-left">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M20 12V8H6a2 2 0 0 1-2-2c0-1.1.9-2 2-2h12v4" />
                  <path d="M4 6v12c0 1.1.9 2 2 2h14v-4" />
                  <path d="M18 12a2 2 0 0 0-2 2c0 1.1.9 2 2 2h4v-4h-4z" />
                </svg>
                Wallet &amp; Earnings
              </span>
            </button>

            <button
              type="button"
              className="app-nav-item"
            >
              <span className="app-nav-item-left">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <rect x="2" y="3" width="20" height="14" rx="2" />
                  <line x1="8" y1="21" x2="16" y2="21" />
                  <line x1="12" y1="17" x2="12" y2="21" />
                </svg>
                Learn &amp; Earn
              </span>
            </button>
          </div>
        </div>

        <button
          type="button"
          className="app-sidebar-footer"
          onClick={onSignOut}
          title="Sign out to landing page"
        >
          <span className="app-user-meta">
            <span className="app-creator-avatar">
              {user?.avatar ? <img src={user.avatar} alt={displayName} /> : initials}
            </span>
            <span style={{ minWidth: 0 }}>
              <div className="app-user-name">{displayName}</div>
              <div className="app-user-sub">{emailDisplay}</div>
            </span>
          </span>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#a1a1aa" strokeWidth="2">
            <polyline points="7 15 12 20 17 15" />
            <polyline points="7 9 12 4 17 9" />
          </svg>
        </button>
      </aside>

      <main className="app-main">{children}</main>
    </div>
  )
}
