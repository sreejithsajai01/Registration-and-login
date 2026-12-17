import { useState } from 'react'
import { isValidEmail } from '../../components/authUtils'
import './Booking.css'

const UPCOMING_DATES = [
  { id: '2026-12-18', label: 'Fri, Dec 18', dayName: 'Friday' },
  { id: '2026-12-19', label: 'Sat, Dec 19', dayName: 'Saturday' },
  { id: '2026-12-21', label: 'Mon, Dec 21', dayName: 'Monday' },
  { id: '2026-12-22', label: 'Tue, Dec 22', dayName: 'Tuesday' },
]

const SLOT_TIMES = [
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '03:30 PM',
  '04:30 PM',
  '05:30 PM',
]

export default function BookingDetails({
  user,
  availability,
  packages,
  onBack,
  onConfirmBooking,
}) {
  const [selectedPkgId, setSelectedPkgId] = useState(packages[0]?.id || 'pkg-30')
  const [selectedDate, setSelectedDate] = useState(UPCOMING_DATES[0].label)
  const [selectedSlot, setSelectedSlot] = useState(SLOT_TIMES[0])
  const [callerName, setCallerName] = useState('')
  const [callerEmail, setCallerEmail] = useState('')
  const [callerType, setCallerType] = useState('Fan')
  const [topic, setTopic] = useState('')
  const [errors, setErrors] = useState({})

  const activePackage =
    packages.find((pkg) => pkg.id === selectedPkgId) || packages[0]
  const creatorName =
    user?.firstName && user?.lastName
      ? `${user.firstName} ${user.lastName}`
      : 'Aanya Kapoor'
  const username = user?.username || 'aanya'

  const activeDates = UPCOMING_DATES.filter(
    (d) => availability.weeklyHours[d.dayName]?.enabled,
  )

  const handleSubmit = (e) => {
    e.preventDefault()
    const nextErrors = {}

    if (callerName.trim().length < 2) {
      nextErrors.callerName = 'Please enter your full name.'
    }
    if (!isValidEmail(callerEmail)) {
      nextErrors.callerEmail = 'Please enter a valid email address.'
    }
    if (!selectedDate) {
      nextErrors.selectedDate = 'Please select a date.'
    }
    if (!selectedSlot) {
      nextErrors.selectedSlot = 'Please select a time slot.'
    }
    if (topic.trim().length < 6) {
      nextErrors.topic = 'Please describe what you want to discuss (min 6 characters).'
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    onConfirmBooking({
      id: `call-${Date.now()}`,
      callerName: callerName.trim(),
      callerEmail: callerEmail.trim().toLowerCase(),
      callerType,
      packageTitle: activePackage.title,
      duration: activePackage.duration,
      price: activePackage.price,
      dateLabel: selectedDate,
      timeLabel: selectedSlot,
      topic: topic.trim(),
      status: 'pending',
    })
  }

  return (
    <div className="booking-page">
      <button type="button" className="avail-back-link" onClick={onBack}>
        ← Back to Bookings
      </button>

      <div className="booking-top-row">
        <div>
          <h1 className="booking-page-title">Book a 1:1 call with {creatorName}</h1>
          <p className="booking-page-subtitle">
            creators.app/{username}/calls · Select a call type and time slot.
          </p>
        </div>
      </div>

      <div className="bk-details-grid">
        <div className="avail-card">
          <h2 className="avail-card-title">1. Choose call package</h2>
          <p className="avail-card-desc">
            Every booking is reviewed and approved by {creatorName}.
          </p>

          {packages.map((pkg) => {
            const isActive = pkg.id === activePackage?.id
            return (
              <button
                key={pkg.id}
                type="button"
                className={`bk-package-card${isActive ? ' active' : ''}`}
                onClick={() => setSelectedPkgId(pkg.id)}
              >
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#18181b' }}>
                    {pkg.title}
                  </div>
                  <div style={{ fontSize: 11.5, color: '#71717a', marginTop: 2 }}>
                    {pkg.duration} · {pkg.audience}
                  </div>
                </div>
                <div style={{ fontSize: 13.5, fontWeight: 700, color: '#18181b' }}>
                  ₹{pkg.price.toLocaleString('en-IN')}
                </div>
              </button>
            )
          })}

          <h2 className="avail-card-title" style={{ marginTop: 18 }}>
            2. Select date &amp; time
          </h2>
          <p className="avail-card-desc" style={{ marginBottom: 10 }}>
            Showing available slots based on creator hours.
          </p>

          <div className="bk-slot-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
            {(activeDates.length > 0 ? activeDates : UPCOMING_DATES).map((d) => (
              <button
                key={d.id}
                type="button"
                className={`bk-slot-pill${selectedDate === d.label ? ' active' : ''}`}
                onClick={() => setSelectedDate(d.label)}
              >
                {d.label}
              </button>
            ))}
          </div>
          {errors.selectedDate && <p className="bk-error">{errors.selectedDate}</p>}

          <div className="bk-slot-grid">
            {SLOT_TIMES.map((slot) => (
              <button
                key={slot}
                type="button"
                className={`bk-slot-pill${selectedSlot === slot ? ' active' : ''}`}
                onClick={() => setSelectedSlot(slot)}
              >
                {slot}
              </button>
            ))}
          </div>
          {errors.selectedSlot && <p className="bk-error">{errors.selectedSlot}</p>}
        </div>

        <form className="avail-card" onSubmit={handleSubmit} noValidate>
          <h2 className="avail-card-title">3. Your booking details</h2>
          <p className="avail-card-desc">
            Share a few details so {creatorName} can prepare for your call.
          </p>

          <div style={{ marginBottom: 12 }}>
            <label style={{ display: 'block', fontSize: 11.5, fontWeight: 600, marginBottom: 5 }}>
              Booking as
            </label>
            <div style={{ display: 'flex', gap: 8 }}>
              {['Fan', 'Brand'].map((type) => (
                <button
                  key={type}
                  type="button"
                  className={`bk-slot-pill${callerType === type ? ' active' : ''}`}
                  style={{ flex: 1 }}
                  onClick={() => setCallerType(type)}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: 12 }}>
            <label htmlFor="bk-caller-name" style={{ display: 'block', fontSize: 11.5, fontWeight: 600, marginBottom: 5 }}>
              Full Name
            </label>
            <input
              id="bk-caller-name"
              type="text"
              className="bk-input"
              placeholder="e.g., Priya Sharma"
              value={callerName}
              onChange={(e) => {
                setCallerName(e.target.value)
                if (errors.callerName) setErrors((prev) => ({ ...prev, callerName: '' }))
              }}
            />
            {errors.callerName && <p className="bk-error">{errors.callerName}</p>}
          </div>

          <div style={{ marginBottom: 12 }}>
            <label htmlFor="bk-caller-email" style={{ display: 'block', fontSize: 11.5, fontWeight: 600, marginBottom: 5 }}>
              Email Address
            </label>
            <input
              id="bk-caller-email"
              type="email"
              className="bk-input"
              placeholder="you@example.com"
              value={callerEmail}
              onChange={(e) => {
                setCallerEmail(e.target.value)
                if (errors.callerEmail) setErrors((prev) => ({ ...prev, callerEmail: '' }))
              }}
            />
            {errors.callerEmail && <p className="bk-error">{errors.callerEmail}</p>}
          </div>

          <div style={{ marginBottom: 16 }}>
            <label htmlFor="bk-topic" style={{ display: 'block', fontSize: 11.5, fontWeight: 600, marginBottom: 5 }}>
              What would you like to discuss?
            </label>
            <textarea
              id="bk-topic"
              className="bk-textarea"
              placeholder="Share your questions or collaboration brief..."
              value={topic}
              onChange={(e) => {
                setTopic(e.target.value)
                if (errors.topic) setErrors((prev) => ({ ...prev, topic: '' }))
              }}
            />
            {errors.topic && <p className="bk-error">{errors.topic}</p>}
          </div>

          <button type="submit" className="bk-btn-dark" style={{ width: '100%', padding: '11px 16px' }}>
            Send Booking Request · ₹{activePackage?.price.toLocaleString('en-IN')}
          </button>
        </form>
      </div>
    </div>
  )
}
