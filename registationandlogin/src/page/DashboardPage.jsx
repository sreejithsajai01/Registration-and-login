import { useState } from 'react'
import './DashboardPage.css'

const COLOR_THEMES = [
  {
    id: 'purple',
    label: 'Purple',
    hex: '#6425E8',
    eventBg: 'linear-gradient(145deg, #6425E8 0%, #1F1240 100%)',
  },
  {
    id: 'charcoal',
    label: 'Charcoal',
    hex: '#111113',
    eventBg: 'linear-gradient(145deg, #27272A 0%, #09090B 100%)',
  },
  {
    id: 'orange',
    label: 'Orange',
    hex: '#F2500D',
    eventBg: 'linear-gradient(145deg, #F2500D 0%, #431407 100%)',
  },
  {
    id: 'red',
    label: 'Red',
    hex: '#DF291F',
    eventBg: 'linear-gradient(145deg, #DF291F 0%, #450A0A 100%)',
  },
]

const FONT_OPTIONS = [
  { id: 'geist', label: 'Geist', family: "'Geist', 'Inter', sans-serif" },
  { id: 'figtree', label: 'Figtree', family: "'Figtree', sans-serif" },
  { id: 'dm-sans', label: 'DM Sans', family: "'DM Sans', sans-serif" },
  { id: 'urbanist', label: 'Urbanist', family: "'Urbanist', sans-serif" },
]

const HIGHLIGHT_ITEMS = ['Yoga', 'Recipes', 'Studio', 'Q&A', 'Travel', 'Tea']

function TileImageIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="2.5" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <path d="m21 15-5-5L5 21" />
    </svg>
  )
}

export default function DashboardPage({ user, onBackToLanding }) {
  const [selectedColorId, setSelectedColorId] = useState('purple')
  const [selectedFontId, setSelectedFontId] = useState('geist')
  const [feedFilter, setFeedFilter] = useState('all')
  const [completionMessage, setCompletionMessage] = useState('')

  const activeTheme =
    COLOR_THEMES.find((theme) => theme.id === selectedColorId) || COLOR_THEMES[0]
  const activeFont =
    FONT_OPTIONS.find((font) => font.id === selectedFontId) || FONT_OPTIONS[0]

  const displayName =
    user?.firstName && user?.lastName
      ? `${user.firstName} ${user.lastName}`
      : 'Maya Chen'
  const displayUsername = user?.username || 'aanya'
  const initials = displayName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div className="dash-root">
      <div className="dash-container">
        <header className="dash-header">
          <h1 className="dash-title">Here&apos;s your website</h1>
          <p className="dash-subtitle">
            Preview and customize the look — you can always change this later.
          </p>
        </header>

        <div className="dash-grid">
          <div className="dash-preview-col">
            <div className="dash-browser-frame">
              <div className="dash-browser-bar">
                <div className="dash-browser-dots" aria-hidden="true">
                  <span className="dash-browser-dot" />
                  <span className="dash-browser-dot" />
                  <span className="dash-browser-dot" />
                </div>
                <div className="dash-browser-url">
                  creators.app/{displayUsername}
                </div>
              </div>

              <div
                className="dash-site-body"
                style={{ fontFamily: activeFont.family }}
              >
                <div className="dash-site-nav">
                  <div className="dash-site-nav-links">
                    <span className="dash-site-nav-link active">Home</span>
                    <span className="dash-site-nav-link">Exclusive</span>
                  </div>
                  <div className="dash-site-nav-actions">
                    <button type="button" className="dash-site-login">
                      Log In
                    </button>
                    <button
                      type="button"
                      className="dash-site-join"
                      style={{ backgroundColor: activeTheme.hex }}
                    >
                      Join
                    </button>
                    <span className="dash-site-share" aria-hidden="true">
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="22" y1="2" x2="11" y2="13" />
                        <polygon points="22 2 15 22 11 13 2 9 22 2" />
                      </svg>
                    </span>
                  </div>
                </div>

                <div className="dash-site-columns">
                  <div className="site-profile-card">
                    <div className="site-cover-wrap">
                      <div className="site-cover-img">
                        <svg
                          viewBox="0 0 200 120"
                          width="100%"
                          height="100%"
                          preserveAspectRatio="xMidYMid slice"
                          aria-hidden="true"
                        >
                          <defs>
                            <linearGradient id="sunsetSky" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#9aa7bf" />
                              <stop offset="65%" stopColor="#f0bf9c" />
                              <stop offset="100%" stopColor="#6a5e70" />
                            </linearGradient>
                          </defs>
                          <rect width="200" height="120" fill="url(#sunsetSky)" />
                          <circle cx="100" cy="68" r="22" fill="#ffe4b8" opacity="0.65" />
                          <path
                            d="M55 96 L88 84 L106 54 L122 32 L113 62 L145 78 L112 96 Z"
                            fill="#231c24"
                            opacity="0.82"
                          />
                        </svg>
                      </div>
                      <div className="site-avatar-circle">
                        {user?.avatar ? (
                          <img src={user.avatar} alt={displayName} />
                        ) : (
                          <span>{initials}</span>
                        )}
                      </div>
                    </div>

                    <p className="site-creator-name">
                      {displayName}
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="#A1A1AA" aria-hidden="true">
                        <circle cx="12" cy="12" r="10" />
                        <path d="m9 12 2 2 4-4" stroke="#ffffff" strokeWidth="2.2" fill="none" />
                      </svg>
                    </p>
                    <p className="site-creator-bio">
                      Yoga teacher &amp; wellness coach · slow living advocate. Sharing what&apos;s helping me build a life that feels good, one mindful step at a time <strong>see more</strong>
                    </p>

                    <div className="site-creator-actions">
                      <button
                        type="button"
                        className="site-enquiry-btn"
                        style={{ backgroundColor: activeTheme.hex }}
                      >
                        Send Enquiry
                      </button>
                      <button type="button" className="site-connect-btn">
                        Connect
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="6 9 12 15 18 9" />
                        </svg>
                      </button>
                    </div>

                    <div className="site-highlights-box">
                      <p className="site-highlights-title">Highlights</p>
                      <div className="site-highlights-grid">
                        {HIGHLIGHT_ITEMS.map((item) => (
                          <div key={item} className="site-highlight-item">
                            <div className="site-highlight-thumb" />
                            <span className="site-highlight-label">{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="site-feed-tabs">
                      <button
                        type="button"
                        className={`site-feed-tab${feedFilter === 'all' ? ' active' : ''}`}
                        onClick={() => setFeedFilter('all')}
                      >
                        All
                      </button>
                      <button
                        type="button"
                        className={`site-feed-tab${feedFilter === 'members' ? ' active' : ''}`}
                        onClick={() => setFeedFilter('members')}
                      >
                        Members Only
                      </button>
                      <button
                        type="button"
                        className={`site-feed-tab${feedFilter === 'public' ? ' active' : ''}`}
                        onClick={() => setFeedFilter('public')}
                      >
                        Public
                      </button>
                    </div>

                    <div className="site-feed-meta">Recent</div>
                    <div className="site-feed-meta" style={{ fontSize: 8.5 }}>
                      Pinned · 1h ago
                    </div>

                    {(feedFilter === 'all' || feedFilter === 'public') && (
                      <div className="site-post-card">
                        <div className="site-photo-mosaic">
                          <div className="site-photo-tile">
                            <TileImageIcon />
                          </div>
                          <div className="site-photo-right-col">
                            <div className="site-photo-tile">
                              <TileImageIcon />
                            </div>
                            <div className="site-photo-bottom-split">
                              <div className="site-photo-tile">
                                <TileImageIcon />
                              </div>
                              <div className="site-photo-tile site-photo-more">
                                +3
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="site-post-caption">
                          Sunday market haul + what&apos;s in my studio bag this week
                        </div>
                      </div>
                    )}

                    {(feedFilter === 'all' || feedFilter === 'members') && (
                      <div className="site-post-card">
                        <div className="site-feed-meta">2h ago</div>
                        <div className="site-text-post">
                          Three things I wish someone told me before my first year of teaching yoga: your body will not look like your students&apos; bodies, rest is a practice not a reward, and the... <strong>see more</strong>
                        </div>
                      </div>
                    )}

                    {feedFilter === 'all' && (
                      <div className="site-post-card" style={{ marginBottom: 0 }}>
                        <div className="site-feed-meta">5h ago</div>
                        <div className="site-photo-mosaic-3">
                          <div className="site-photo-tile">
                            <TileImageIcon />
                          </div>
                          <div className="site-photo-right-col">
                            <div className="site-photo-tile">
                              <TileImageIcon />
                            </div>
                            <div className="site-photo-tile">
                              <TileImageIcon />
                            </div>
                          </div>
                        </div>
                        <div className="site-post-caption">Studio shoot</div>
                      </div>
                    )}
                  </div>

                  <div>
                    <div
                      className="site-event-card"
                      style={{ background: activeTheme.eventBg }}
                    >
                      <span className="site-event-pill">UPCOMING EVENT</span>
                      <p className="site-event-title">
                        Live Q&amp;A: Building a Slow Morning Routine
                      </p>
                      <button type="button" className="site-event-btn">
                        Set Reminder
                      </button>
                    </div>

                    <div className="site-subs-header">
                      <span className="site-subs-title">Subscriptions</span>
                      <span className="site-subs-viewall">View all ›</span>
                    </div>

                    <div className="site-sub-card">
                      <div className="site-sub-name">Community</div>
                      <div className="site-sub-price">
                        ₹199 <span>/ mo</span>
                      </div>
                      <div className="site-sub-desc">Community posts &amp; Lives</div>
                      <button
                        type="button"
                        className="site-sub-btn"
                        style={{ backgroundColor: activeTheme.hex }}
                      >
                        Subscribe
                      </button>
                    </div>

                    <div className="site-sub-card">
                      <div className="site-sub-name">Inner Circle</div>
                      <div className="site-sub-price">
                        ₹599 <span>/ mo</span>
                      </div>
                      <div className="site-sub-desc">Everything + 1:1 access</div>
                      <button
                        type="button"
                        className="site-sub-btn"
                        style={{ backgroundColor: activeTheme.hex }}
                      >
                        Subscribe
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="dash-bottom-actions">
              <button
                type="button"
                className="dash-complete-btn"
                onClick={() =>
                  setCompletionMessage(
                    `Website published at creators.app/${displayUsername} with ${activeTheme.label} theme and ${activeFont.label} font.`,
                  )
                }
              >
                Complete Building the Website
              </button>
              <button
                type="button"
                className="dash-skip-btn"
                onClick={() =>
                  setCompletionMessage(
                    `Saved draft for creators.app/${displayUsername}. You can customize your site anytime from your dashboard.`,
                  )
                }
              >
                Skip to Dashboard
              </button>
            </div>

            {completionMessage && (
              <div className="dash-status-banner" role="status">
                <span>{completionMessage}</span>
                <button
                  type="button"
                  className="dash-home-link"
                  onClick={onBackToLanding}
                >
                  Back to Landing Page
                </button>
              </div>
            )}
          </div>

          <aside className="dash-sidebar">
            <div className="dash-panel">
              <h2 className="dash-panel-title">Make it yours</h2>
              <p className="dash-panel-desc">
                Pick a look for your site. You can change this anytime.
              </p>

              <span className="dash-control-label">Color</span>
              <div className="dash-color-row">
                {COLOR_THEMES.map((theme) => {
                  const isActive = theme.id === selectedColorId
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      className={`dash-color-item${isActive ? ' active' : ''}`}
                      onClick={() => setSelectedColorId(theme.id)}
                      aria-pressed={isActive}
                    >
                      <span
                        className={`dash-color-swatch${isActive ? ' active' : ''}`}
                        style={{ backgroundColor: theme.hex }}
                      />
                      <span className="dash-color-name">{theme.label}</span>
                    </button>
                  )
                })}
              </div>

              <span className="dash-control-label">Font</span>
              <div className="dash-font-list">
                {FONT_OPTIONS.map((font) => {
                  const isActive = font.id === selectedFontId
                  return (
                    <button
                      key={font.id}
                      type="button"
                      className={`dash-font-option${isActive ? ' active' : ''}`}
                      style={{ fontFamily: font.family }}
                      onClick={() => setSelectedFontId(font.id)}
                      aria-pressed={isActive}
                    >
                      <span>Aa</span>
                      <span>{font.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="dash-panel">
              <div className="dash-feature-list">
                <div className="dash-feature-item">
                  <span className="dash-feature-icon" aria-hidden="true">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                      <rect x="3" y="3" width="18" height="18" rx="3" />
                      <circle cx="8.5" cy="8.5" r="1.5" />
                      <path d="m21 15-5-5L5 21" />
                    </svg>
                  </span>
                  <span>Post exclusive content for your subscribers</span>
                </div>
                <div className="dash-feature-item">
                  <span className="dash-feature-icon" aria-hidden="true">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                      <rect x="2" y="5" width="20" height="14" rx="2" />
                      <line x1="2" y1="10" x2="22" y2="10" />
                    </svg>
                  </span>
                  <span>Sell memberships &amp; one-off unlocks</span>
                </div>
                <div className="dash-feature-item">
                  <span className="dash-feature-icon" aria-hidden="true">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                    </svg>
                  </span>
                  <span>Replace every other bio link with this one</span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
