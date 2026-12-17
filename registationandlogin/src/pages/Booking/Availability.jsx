import { useEffect, useState } from 'react'
import './Booking.css'

const DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
]

const TIME_OPTIONS = [
  '8:00 AM',
  '8:30 AM',
  '9:00 AM',
  '9:30 AM',
  '10:00 AM',
  '10:30 AM',
  '11:00 AM',
  '11:30 AM',
  '12:00 PM',
  '12:30 PM',
  '1:00 PM',
  '1:30 PM',
  '2:00 PM',
  '2:30 PM',
  '3:00 PM',
  '3:30 PM',
  '4:00 PM',
  '4:30 PM',
  '5:00 PM',
  '5:30 PM',
  '6:00 PM',
  '6:30 PM',
  '7:00 PM',
  '7:30 PM',
  '8:00 PM',
  '8:30 PM',
  '9:00 PM',
  '9:30 PM',
]

function parseTimeMinutes(label) {
  const match = label.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i)
  if (!match) return 0
  let hours = Number(match[1])
  const mins = Number(match[2])
  const period = match[3].toUpperCase()
  if (period === 'PM' && hours !== 12) hours += 12
  if (period === 'AM' && hours === 12) hours = 0
  return hours * 60 + mins
}

function isTimeInUse(timeLabel, existingSlots) {
  const targetMin = parseTimeMinutes(timeLabel)
  return existingSlots.some((slot) => {
    const startMin = parseTimeMinutes(slot.start)
    const endMin = parseTimeMinutes(slot.end)
    return targetMin >= startMin && targetMin <= endMin
  })
}

function TimeDropdown({
  value,
  isOpen,
  onToggle,
  onSelect,
  existingSlots,
  minMinutes = -1,
  ariaLabel,
}) {
  return (
    <div className="avail-time-dropdown">
      <button
        type="button"
        className={`avail-time-trigger${isOpen ? ' open' : ''}`}
        aria-label={ariaLabel}
        aria-expanded={isOpen}
        onClick={onToggle}
      >
        <span>{value}</span>
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#71717a" strokeWidth="2" aria-hidden="true">
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {isOpen && (
        <div className="avail-time-menu" role="listbox">
          <div className="avail-time-list">
            {TIME_OPTIONS.map((opt) => {
              const optMin = parseTimeMinutes(opt)
              const inUse = isTimeInUse(opt, existingSlots)
              const disabled = inUse || optMin <= minMinutes
              const isSelected = opt === value
              return (
                <button
                  key={opt}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  disabled={disabled}
                  className={`avail-time-option${isSelected ? ' selected' : ''}`}
                  onClick={() => onSelect(opt)}
                >
                  <span>{opt}</span>
                  {inUse ? (
                    <span className="avail-time-inuse">In use</span>
                  ) : isSelected ? (
                    <span style={{ fontSize: 11, color: '#18181b' }}>✓</span>
                  ) : null}
                </button>
              )
            })}
          </div>
          <div className="avail-time-footer">
            Times already in your hours are greyed out.
          </div>
        </div>
      )}
    </div>
  )
}

function slotsMatch(a, b) {
  return JSON.stringify(a) === JSON.stringify(b)
}

function formatDaySlotsSummary(slots) {
  return slots.map((s) => `${s.start} – ${s.end}`).join(', ')
}

export default function Availability({
  username = 'aanya',
  availability,
  packages,
  pendingExternalNav,
  onClearExternalNav,
  onProceedExternalNav,
  onDirtyChange,
  onSaveAvailability,
  onSavePackages,
  onBack,
  onOpenBookingPage,
}) {
  const [activeTab, setActiveTab] = useState('availability') // availability | pricing
  const [draft, setDraft] = useState(() => structuredClone(availability))
  const [draftPackages, setDraftPackages] = useState(() => structuredClone(packages))
  const [saving, setSaving] = useState(false)
  const [toastMsg, setToastMsg] = useState('')
  const [showPricingTabs, setShowPricingTabs] = useState(false)

  const [addingDay, setAddingDay] = useState('')
  const [newSlotStart, setNewSlotStart] = useState('7:00 PM')
  const [newSlotEnd, setNewSlotEnd] = useState('9:00 PM')
  const [openTimeMenu, setOpenTimeMenu] = useState('') // '' | 'start' | 'end'

  const [copyOpenDay, setCopyOpenDay] = useState('')
  const [copyTargets, setCopyTargets] = useState([])

  const [unavailModalOpen, setUnavailModalOpen] = useState(false)
  const [selectedDates, setSelectedDates] = useState([20, 21, 22])
  const [unavailNote, setUnavailNote] = useState('')

  const [unsavedModalTarget, setUnsavedModalTarget] = useState(null)
  const [priceErrors, setPriceErrors] = useState({})

  const isDirty =
    JSON.stringify(draft) !== JSON.stringify(availability) ||
    JSON.stringify(draftPackages) !== JSON.stringify(packages)

  useEffect(() => {
    onDirtyChange?.(isDirty)
  }, [isDirty, onDirtyChange])

  useEffect(() => {
    if (!isDirty) return undefined
    const handleBeforeUnload = (e) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [isDirty])

  const showToast = (msg) => {
    setToastMsg(msg)
    setTimeout(() => setToastMsg(''), 3000)
  }

  const updateDraft = (updater) => {
    setDraft((prev) => updater(structuredClone(prev)))
  }

  const handleToggleDay = (day) => {
    updateDraft((next) => {
      const current = next.weeklyHours[day]
      next.weeklyHours[day] = {
        enabled: !current.enabled,
        slots:
          current.slots.length > 0
            ? current.slots
            : [{ start: '10:00 AM', end: '01:00 PM' }],
      }
      return next
    })
  }

  const handleConfirmAddSlot = (day) => {
    updateDraft((next) => {
      next.weeklyHours[day].enabled = true
      next.weeklyHours[day].slots.push({ start: newSlotStart, end: newSlotEnd })
      return next
    })
    setAddingDay('')
  }

  const handleRemoveSlot = (day, index) => {
    updateDraft((next) => {
      next.weeklyHours[day].slots.splice(index, 1)
      if (next.weeklyHours[day].slots.length === 0) {
        next.weeklyHours[day].enabled = false
      }
      return next
    })
  }

  const handleOpenCopy = (day) => {
    if (copyOpenDay === day) {
      setCopyOpenDay('')
      return
    }
    setCopyOpenDay(day)
    setCopyTargets([])
  }

  const handleApplyCopy = (sourceDay) => {
    if (copyTargets.length === 0) return
    const sourceData = draft.weeklyHours[sourceDay]
    updateDraft((next) => {
      copyTargets.forEach((target) => {
        next.weeklyHours[target] = {
          enabled: true,
          slots: structuredClone(sourceData.slots),
        }
      })
      return next
    })
    setCopyOpenDay('')
    setCopyTargets([])
  }

  const handleAddUnavailable = () => {
    if (selectedDates.length === 0) return
    const sorted = [...selectedDates].sort((a, b) => a - b)
    const label =
      sorted.length === 1
        ? `Oct ${sorted[0]}`
        : `Oct ${sorted[0]}–${sorted[sorted.length - 1]}`

    updateDraft((next) => {
      next.unavailableDays.push({
        id: `unavail-${Date.now()}`,
        dayNumRange: label,
        shortMonth: 'OCT',
        shortRange:
          sorted.length === 1 ? `${sorted[0]}` : `${sorted[0]}–${sorted[sorted.length - 1]}`,
        reason: unavailNote.trim() || 'Unavailable',
      })
      return next
    })
    setUnavailModalOpen(false)
    setUnavailNote('')
  }

  const handleRemoveUnavailable = (id) => {
    updateDraft((next) => {
      next.unavailableDays = next.unavailableDays.filter((item) => item.id !== id)
      return next
    })
  }

  const validatePackages = () => {
    const errs = {}
    draftPackages.forEach((pkg) => {
      if (!pkg.price || Number(pkg.price) < 99) {
        errs[pkg.id] = 'Minimum price is ₹99.'
      }
    })
    setPriceErrors(errs)
    return Object.keys(errs).length === 0
  }

  const commitSaveSync = () => {
    if (!validatePackages()) {
      setActiveTab('pricing')
      return false
    }
    onSaveAvailability(draft)
    onSavePackages(draftPackages)
    onDirtyChange?.(false)
    return true
  }

  const handleSave = () => {
    if (!validatePackages()) {
      setShowPricingTabs(true)
      setActiveTab('pricing')
      return
    }
    setSaving(true)
    setTimeout(() => {
      onSaveAvailability(draft)
      onSavePackages(draftPackages)
      onDirtyChange?.(false)
      setSaving(false)
      showToast('Changes saved')
    }, 200)
  }

  const handleNavigationAttempt = (target) => {
    if (target === 'tab-availability' && activeTab === 'availability') return
    if (target === 'tab-pricing' && activeTab === 'pricing') return

    if (isDirty) {
      setUnsavedModalTarget(target)
      return
    }
    if (target === 'back') onBack()
    if (target === 'open-booking') onOpenBookingPage()
    if (target === 'tab-pricing') setActiveTab('pricing')
    if (target === 'tab-availability') setActiveTab('availability')
  }

  const showUnsavedModal = Boolean(unsavedModalTarget || pendingExternalNav)

  const handleKeepEditing = () => {
    setUnsavedModalTarget(null)
    onClearExternalNav?.()
  }

  const confirmLeave = (saveFirst) => {
    if (saveFirst) {
      const ok = commitSaveSync()
      if (!ok) {
        setUnsavedModalTarget(null)
        onClearExternalNav?.()
        return
      }
      showToast('Changes saved')
    } else {
      setDraft(structuredClone(availability))
      setDraftPackages(structuredClone(packages))
      onDirtyChange?.(false)
    }

    const externalTarget = pendingExternalNav
    const localTarget = unsavedModalTarget
    setUnsavedModalTarget(null)

    if (externalTarget) {
      onProceedExternalNav?.(externalTarget)
      return
    }

    if (localTarget === 'back') onBack()
    if (localTarget === 'open-booking') onOpenBookingPage()
    if (localTarget === 'tab-pricing') setActiveTab('pricing')
    if (localTarget === 'tab-availability') setActiveTab('availability')
  }

  const sortedSelectedDates = [...selectedDates].sort((a, b) => a - b)
  const selectedRangeSummary =
    sortedSelectedDates.length === 0
      ? 'Select dates on calendar'
      : sortedSelectedDates.length === 1
        ? `Oct ${sortedSelectedDates[0]} · 1 day unavailable`
        : `Oct ${sortedSelectedDates[0]} – Oct ${sortedSelectedDates[sortedSelectedDates.length - 1]} · ${sortedSelectedDates.length} days unavailable`

  return (
    <div className="booking-page">
      <button
        type="button"
        className="avail-back-link"
        onClick={() => handleNavigationAttempt('back')}
      >
        ← Bookings
      </button>

      <div className="booking-top-row" style={{ marginBottom: 16 }}>
        <div>
          <h1 className="booking-page-title">
            {showPricingTabs ? 'Availability & pricing' : 'Availability'}
          </h1>
          <p className="booking-page-subtitle">
            Set when people can book you, and what your calls cost.
          </p>
        </div>

        <div className="booking-top-actions">
          <span
            className="bk-btn-outline"
            style={{ cursor: 'default', display: 'inline-flex', alignItems: 'center', gap: 6, color: '#52525b' }}
          >
            🌐 Asia/Kolkata (IST)
          </span>

          <button
            type="button"
            className="bk-btn-dark"
            disabled={!isDirty || saving}
            onClick={handleSave}
          >
            {saving ? 'Saving...' : 'Save availability'}
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 18 }}>
        <button
          type="button"
          className={activeTab === 'availability' ? 'bk-btn-dark' : 'bk-btn-outline'}
          onClick={() => handleNavigationAttempt('tab-availability')}
        >
          Availability
        </button>
        <button
          type="button"
          className={activeTab === 'pricing' ? 'bk-btn-dark' : 'bk-btn-outline'}
          onClick={() => {
            setShowPricingTabs(true)
            handleNavigationAttempt('tab-pricing')
          }}
        >
          ₹ Pricing
        </button>
      </div>

      {activeTab === 'availability' ? (
        <div className="avail-grid">
          <div>
            <div className="avail-card">
              <h2 className="avail-card-title">Weekly hours</h2>
              <p className="avail-card-desc">
                Set when you&apos;re free. Fans and brands book from these hours — you approve every request. Brand calls follow your AI agent&apos;s hours while it&apos;s on.
              </p>

              {DAYS.map((day) => {
                const dayConfig = draft.weeklyHours[day]
                const matchingDays = DAYS.filter(
                  (d) =>
                    d !== day &&
                    dayConfig.enabled &&
                    draft.weeklyHours[d].enabled &&
                    slotsMatch(draft.weeklyHours[d].slots, dayConfig.slots),
                )

                return (
                  <div key={day} className="avail-day-row">
                    <div className="avail-day-left">
                      <input
                        type="checkbox"
                        checked={dayConfig.enabled}
                        aria-label={`Toggle ${day}`}
                        style={{ width: 16, height: 16, accentColor: '#18181b', cursor: 'pointer' }}
                        onChange={() => handleToggleDay(day)}
                      />
                      <span
                        className={`avail-day-name${dayConfig.enabled ? '' : ' off'}`}
                      >
                        {day}
                      </span>
                    </div>

                    <div className="avail-slots-col">
                      {dayConfig.enabled ? (
                        <>
                          <div className="avail-slot-line">
                            {dayConfig.slots.map((slot, index) => (
                              <span key={index} className="avail-slot-pill">
                                <span>
                                  {slot.start} – {slot.end}
                                </span>
                                {dayConfig.slots.length > 1 && (
                                  <button
                                    type="button"
                                    className="avail-slot-pill-remove"
                                    title="Remove range"
                                    onClick={() => handleRemoveSlot(day, index)}
                                  >
                                    ×
                                  </button>
                                )}
                              </span>
                            ))}
                            <button
                              type="button"
                              className="avail-icon-btn"
                              title="Add hours"
                              onClick={() => {
                                if (addingDay === day) {
                                  setAddingDay('')
                                  setOpenTimeMenu('')
                                } else {
                                  setAddingDay(day)
                                  setNewSlotStart('7:00 PM')
                                  setNewSlotEnd('9:00 PM')
                                  setOpenTimeMenu('start')
                                }
                              }}
                            >
                              +
                            </button>
                          </div>

                          {addingDay === day && (
                            <div className="avail-slot-line" style={{ marginTop: 6 }}>
                              <TimeDropdown
                                value={newSlotStart}
                                isOpen={openTimeMenu === 'start'}
                                existingSlots={dayConfig.slots}
                                ariaLabel={`${day} new start time`}
                                onToggle={() =>
                                  setOpenTimeMenu((prev) =>
                                    prev === 'start' ? '' : 'start',
                                  )
                                }
                                onSelect={(val) => {
                                  setNewSlotStart(val)
                                  if (parseTimeMinutes(newSlotEnd) <= parseTimeMinutes(val)) {
                                    const nextEnd = TIME_OPTIONS.find(
                                      (t) => parseTimeMinutes(t) > parseTimeMinutes(val),
                                    )
                                    if (nextEnd) setNewSlotEnd(nextEnd)
                                  }
                                  setOpenTimeMenu('')
                                }}
                              />
                              <span style={{ color: '#a1a1aa', fontSize: 12 }}>–</span>
                              <TimeDropdown
                                value={newSlotEnd}
                                isOpen={openTimeMenu === 'end'}
                                existingSlots={dayConfig.slots}
                                minMinutes={parseTimeMinutes(newSlotStart)}
                                ariaLabel={`${day} new end time`}
                                onToggle={() =>
                                  setOpenTimeMenu((prev) =>
                                    prev === 'end' ? '' : 'end',
                                  )
                                }
                                onSelect={(val) => {
                                  setNewSlotEnd(val)
                                  setOpenTimeMenu('')
                                }}
                              />
                              <button
                                type="button"
                                className="bk-btn-dark"
                                style={{
                                  width: 26,
                                  height: 26,
                                  padding: 0,
                                  borderRadius: 6,
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  fontSize: 12,
                                }}
                                onClick={() => {
                                  setOpenTimeMenu('')
                                  handleConfirmAddSlot(day)
                                }}
                              >
                                ✓
                              </button>
                              <button
                                type="button"
                                className="avail-icon-btn"
                                style={{ border: 'none' }}
                                onClick={() => {
                                  setOpenTimeMenu('')
                                  setAddingDay('')
                                }}
                              >
                                ×
                              </button>
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="avail-unavailable-text">Unavailable</div>
                      )}
                    </div>

                    <div className="avail-copy-wrap">
                      <button
                        type="button"
                        className="avail-copy-btn"
                        disabled={!dayConfig.enabled}
                        style={!dayConfig.enabled ? { opacity: 0.45, cursor: 'default' } : undefined}
                        onClick={() => dayConfig.enabled && handleOpenCopy(day)}
                      >
                        Copy
                      </button>

                      {copyOpenDay === day && (
                        <div className="avail-copy-popover">
                          <div style={{ fontSize: 11.5, fontWeight: 700, marginBottom: 2 }}>
                            Copy {day}&apos;s hours to
                          </div>
                          <div style={{ fontSize: 10, color: '#71717a', marginBottom: 8 }}>
                            {formatDaySlotsSummary(dayConfig.slots)}
                          </div>

                          {matchingDays.length > 0 && (
                            <div
                              style={{
                                fontSize: 10,
                                color: '#71717a',
                                backgroundColor: '#fafafa',
                                borderRadius: 6,
                                padding: '6px 8px',
                                marginBottom: 8,
                              }}
                            >
                              {matchingDays.map((d) => d.slice(0, 3)).join(', ')} already have these hours.
                            </div>
                          )}

                          {DAYS.filter((d) => d !== day).map((target) => {
                            const alreadySame = matchingDays.includes(target)
                            const isOff = !draft.weeklyHours[target].enabled
                            const checked = copyTargets.includes(target)
                            return (
                              <label
                                key={target}
                                className="avail-copy-check"
                                style={{
                                  justifyContent: 'space-between',
                                  opacity: alreadySame ? 0.5 : 1,
                                }}
                              >
                                <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                                  <input
                                    type="checkbox"
                                    disabled={alreadySame}
                                    checked={checked}
                                    onChange={() => {
                                      setCopyTargets((prev) =>
                                        checked
                                          ? prev.filter((item) => item !== target)
                                          : [...prev, target],
                                      )
                                    }}
                                  />
                                  <span>{target}</span>
                                </span>
                                {alreadySame && (
                                  <span style={{ fontSize: 9.5, color: '#a1a1aa' }}>
                                    Same hours
                                  </span>
                                )}
                                {!alreadySame && isOff && (
                                  <span style={{ fontSize: 9.5, color: '#71717a' }}>
                                    Turns it on
                                  </span>
                                )}
                              </label>
                            )
                          })}

                          <div style={{ fontSize: 9.5, color: '#a1a1aa', margin: '8px 0 10px' }}>
                            Replaces the hours on the days you pick.
                          </div>

                          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}>
                            <button
                              type="button"
                              className="bk-btn-outline"
                              style={{ padding: '5px 10px', fontSize: 11 }}
                              onClick={() => setCopyOpenDay('')}
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              className="bk-btn-dark"
                              style={{ padding: '5px 10px', fontSize: 11 }}
                              disabled={copyTargets.length === 0}
                              onClick={() => handleApplyCopy(day)}
                            >
                              Copy to {copyTargets.length || ''} days
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}

              <div className="avail-info-note">
                <span aria-hidden="true">🛡</span>
                <span>
                  Changes to your hours only apply to new bookings — calls already booked won&apos;t change. Every request needs your approval, and unanswered requests expire after 48h or 2h before the call.
                </span>
              </div>
            </div>
          </div>

          <div>
            <div className="avail-card">
              <h2 className="avail-card-title">Unavailable days</h2>
              <p className="avail-card-desc">
                No one can book you on these days. If your AI agent is on, it still takes brand calls.
              </p>

              {draft.unavailableDays.map((item) => (
                <div key={item.id} className="avail-unavail-chip">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ textAlign: 'center', minWidth: 34 }}>
                      <div style={{ fontSize: 8.5, fontWeight: 700, color: '#71717a' }}>
                        {item.shortMonth || 'OCT'}
                      </div>
                      <div style={{ fontSize: 12, fontWeight: 700 }}>
                        {item.shortRange || item.label}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontWeight: 600 }}>{item.reason}</div>
                      <div style={{ color: '#71717a', fontSize: 10 }}>
                        Unavailable all day
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="avail-icon-btn"
                    aria-label={`Remove ${item.label || item.reason}`}
                    onClick={() => handleRemoveUnavailable(item.id)}
                  >
                    ×
                  </button>
                </div>
              ))}

              <button
                type="button"
                className="bk-btn-outline"
                style={{ width: '100%', marginTop: 4 }}
                onClick={() => setUnavailModalOpen(true)}
              >
                Add unavailable days
              </button>
            </div>

            <div className="avail-card">
              <h2 className="avail-card-title">Booking rules</h2>
              <p className="avail-card-desc">Recommended settings — most creators keep these.</p>

              <div className="avail-rule-row">
                <span>Break between calls</span>
                <select
                  className="avail-select"
                  value={draft.rules.breakMinutes}
                  onChange={(e) =>
                    updateDraft((next) => {
                      next.rules.breakMinutes = e.target.value
                      return next
                    })
                  }
                >
                  <option value="No break">No break</option>
                  <option value="15 min">15 min</option>
                  <option value="30 min">30 min</option>
                </select>
              </div>

              <div className="avail-rule-row">
                <span>Notice before a booking</span>
                <select
                  className="avail-select"
                  value={draft.rules.noticeHours}
                  onChange={(e) =>
                    updateDraft((next) => {
                      next.rules.noticeHours = e.target.value
                      return next
                    })
                  }
                >
                  <option value="1 hour">1 hour</option>
                  <option value="12 hours">12 hours</option>
                  <option value="24 hours">24 hours</option>
                  <option value="48 hours">48 hours</option>
                </select>
              </div>

              <div className="avail-rule-row">
                <span>Book up to</span>
                <select
                  className="avail-select"
                  value={draft.rules.maxDaysAhead}
                  onChange={(e) =>
                    updateDraft((next) => {
                      next.rules.maxDaysAhead = e.target.value
                      return next
                    })
                  }
                >
                  <option value="14 days ahead">14 days ahead</option>
                  <option value="30 days ahead">30 days ahead</option>
                  <option value="60 days ahead">60 days ahead</option>
                </select>
              </div>

              <button
                type="button"
                className="avail-copy-btn"
                style={{ padding: '4px 0 0', fontWeight: 500 }}
                onClick={() =>
                  updateDraft((next) => {
                    next.rules = {
                      breakMinutes: '15 min',
                      noticeHours: '24 hours',
                      maxDaysAhead: '30 days ahead',
                    }
                    return next
                  })
                }
              >
                Reset to recommended
              </button>
            </div>

            <div className="avail-card" style={{ marginBottom: 0 }}>
              <h2 className="avail-card-title">Barter collaborations</h2>
              <p className="avail-card-desc" style={{ marginBottom: 10 }}>
                Whether brands can offer you a product-exchange deal instead of a paid one — based on your Instagram follower count.
              </p>
              <div style={{ fontSize: 11, fontWeight: 600, color: '#18181b', marginBottom: 6 }}>
                ● Available to you — under 10,000 Instagram followers
              </div>
              <p style={{ margin: 0, fontSize: 10.5, color: '#71717a', lineHeight: 1.45 }}>
                AI never takes a barter call, even if your AI agent is on. You&apos;ll handle those yourself.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="avail-card" style={{ maxWidth: 640 }}>
          <h2 className="avail-card-title">Call pricing</h2>
          <p className="avail-card-desc">
            Set rates for fan 1:1 calls and brand collaboration calls.
          </p>

          {draftPackages.map((pkg, idx) => (
            <div
              key={pkg.id}
              style={{
                padding: '12px 0',
                borderTop: idx > 0 ? '1px solid #f4f4f5' : 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 14,
                flexWrap: 'wrap',
              }}
            >
              <div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{pkg.title}</div>
                <div style={{ fontSize: 11.5, color: '#71717a' }}>
                  {pkg.duration} · {pkg.audience}
                </div>
              </div>

              <div style={{ minWidth: 140 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: 12.5, color: '#71717a' }}>₹</span>
                  <input
                    type="number"
                    min={99}
                    className="bk-input"
                    style={{ width: 110 }}
                    value={pkg.price}
                    onChange={(e) => {
                      const val = e.target.value
                      setDraftPackages((prev) =>
                        prev.map((item) =>
                          item.id === pkg.id ? { ...item, price: Number(val) || 0 } : item,
                        ),
                      )
                    }}
                  />
                </div>
                {priceErrors[pkg.id] && (
                  <p className="bk-error">{priceErrors[pkg.id]}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="avail-floating-share">
        <div className="avail-floating-pill">
          <div>
            <div style={{ fontSize: 9.5, color: '#71717a' }}>Your booking page</div>
            <div style={{ fontSize: 11.5, fontWeight: 600 }}>
              creators.app/{username}/calls
            </div>
          </div>
          <button
            type="button"
            className="bk-btn-outline"
            style={{ padding: '5px 10px', fontSize: 11 }}
            onClick={() => {
              navigator.clipboard?.writeText(`https://creators.app/${username}/calls`)
              showToast('Booking link copied')
            }}
          >
            Copy
          </button>
          <button
            type="button"
            className="bk-btn-dark"
            style={{ padding: '5px 11px', fontSize: 11 }}
            onClick={() => handleNavigationAttempt('open-booking')}
          >
            ↗ Open
          </button>
        </div>
      </div>

      {unavailModalOpen && (
        <div className="bk-modal-backdrop" role="dialog" aria-modal="true" aria-label="Add unavailable days">
          <div className="bk-modal-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
              <h2 className="avail-card-title" style={{ fontSize: 16 }}>
                Add unavailable days
              </h2>
              <button
                type="button"
                className="avail-icon-btn"
                style={{ border: 'none' }}
                aria-label="Close"
                onClick={() => setUnavailModalOpen(false)}
              >
                ×
              </button>
            </div>
            <p className="avail-card-desc" style={{ marginBottom: 8 }}>
              Pick the days you&apos;re not available. No one can book you on these days.
            </p>

            <div style={{ fontSize: 12, fontWeight: 600, textAlign: 'center', marginTop: 8 }}>
              October 2026
            </div>

            <div className="bk-cal-grid">
              {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d) => (
                <div key={d} className="bk-cal-head">
                  {d}
                </div>
              ))}
              {Array.from({ length: 31 }, (_, i) => i + 1).map((dayNum) => {
                const selected = selectedDates.includes(dayNum)
                return (
                  <button
                    key={dayNum}
                    type="button"
                    className={`bk-cal-day${selected ? ' selected' : ''}`}
                    onClick={() =>
                      setSelectedDates((prev) =>
                        selected
                          ? prev.filter((d) => d !== dayNum)
                          : [...prev, dayNum],
                      )
                    }
                  >
                    {dayNum}
                  </button>
                )
              })}
            </div>

            <div
              style={{
                border: '1px solid #ecebef',
                borderRadius: 8,
                padding: '8px 10px',
                fontSize: 11.5,
                fontWeight: 500,
                marginBottom: 12,
                backgroundColor: '#fafafa',
              }}
            >
              📅 {selectedRangeSummary}
            </div>

            <div style={{ marginBottom: 12 }}>
              <label style={{ display: 'block', fontSize: 11.5, fontWeight: 600, marginBottom: 4 }}>
                Note for yourself (optional)
              </label>
              <input
                type="text"
                className="bk-input"
                placeholder="Goa shoot"
                value={unavailNote}
                onChange={(e) => setUnavailNote(e.target.value)}
              />
            </div>

            {selectedDates.includes(21) && (
              <div className="bk-conflict-box">
                <div style={{ fontWeight: 700, marginBottom: 4 }}>
                  ⚠ 2 booked calls fall on these days
                </div>
                <div>Ananya Rao · Wed, Oct 21 · 6:00 PM · Voice</div>
                <div style={{ marginTop: 4, color: '#b45309' }}>
                  These calls stay booked. If you can&apos;t make one, cancel it from Upcoming — they&apos;ll get your booking link to pick another time.
                </div>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button
                type="button"
                className="bk-btn-outline"
                onClick={() => setUnavailModalOpen(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="bk-btn-dark"
                disabled={selectedDates.length === 0}
                onClick={handleAddUnavailable}
              >
                Add unavailable days
              </button>
            </div>
          </div>
        </div>
      )}

      {showUnsavedModal && (
        <div
          className="bk-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Save changes to availability"
          onClick={(e) => {
            if (e.target === e.currentTarget) handleKeepEditing()
          }}
        >
          <div className="bk-modal-card" style={{ maxWidth: 380, textAlign: 'center', padding: 26 }}>
            <h2 className="avail-card-title" style={{ fontSize: 16, marginBottom: 6 }}>
              Save changes to availability?
            </h2>
            <p className="avail-card-desc" style={{ marginBottom: 18 }}>
              You changed your weekly hours. If you leave now, these changes won&apos;t be saved.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
              <button
                type="button"
                className="bk-btn-outline"
                onClick={() => confirmLeave(false)}
              >
                Discard
              </button>
              <button
                type="button"
                className="bk-btn-dark"
                onClick={() => confirmLeave(true)}
              >
                Save and leave
              </button>
            </div>
            <button
              type="button"
              className="avail-copy-btn"
              style={{ fontWeight: 600, color: '#18181b' }}
              onClick={handleKeepEditing}
            >
              Keep editing
            </button>
          </div>
        </div>
      )}

      {toastMsg && (
        <div className="avail-toast" role="status">
          {toastMsg}
        </div>
      )}
    </div>
  )
}
