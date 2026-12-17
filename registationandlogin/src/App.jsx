import { useState } from 'react'
import DashboardLayout from './components/DashboardLayout'
import Availability from './pages/Booking/Availability'
import BookingLanding from './pages/Booking/BookingLanding'
import CallStatus, { CallNotificationBanner } from './pages/Calls/CallStatus'
import UpcomingCalls from './pages/Calls/UpcomingCalls'
import Dashboard from './pages/Creator/Dashboard'
import LandingPage from './pages/Creator/LandingPage'
import Login from './pages/Creator/Login'

const INITIAL_AVAILABILITY = {
  availableForCalls: true,
  weeklyHours: {
    Monday: {
      enabled: true,
      slots: [
        { start: '10:00 AM', end: '1:00 PM' },
        { start: '3:00 PM', end: '6:00 PM' },
      ],
    },
    Tuesday: {
      enabled: true,
      slots: [
        { start: '10:00 AM', end: '1:00 PM' },
        { start: '2:00 PM', end: '6:00 PM' },
      ],
    },
    Wednesday: {
      enabled: true,
      slots: [{ start: '10:00 AM', end: '6:00 PM' }],
    },
    Thursday: {
      enabled: true,
      slots: [
        { start: '11:00 AM', end: '1:00 PM' },
        { start: '2:00 PM', end: '6:00 PM' },
      ],
    },
    Friday: {
      enabled: true,
      slots: [{ start: '10:00 AM', end: '4:00 PM' }],
    },
    Saturday: {
      enabled: true,
      slots: [{ start: '11:00 AM', end: '2:00 PM' }],
    },
    Sunday: {
      enabled: false,
      slots: [],
    },
  },
  unavailableDays: [
    {
      id: 'unavail-1',
      label: 'Oct 15–18',
      shortMonth: 'OCT',
      shortRange: '15–18',
      reason: 'Travelling',
    },
  ],
  rules: {
    breakMinutes: '15 min',
    noticeHours: '24 hours',
    maxDaysAhead: '30 days ahead',
  },
}

const INITIAL_CALLS = [
  {
    id: 'call-101',
    callerName: 'Priya Sharma',
    callerEmail: 'priya.sharma@example.com',
    handle: '@priya.wellness',
    historyNote: 'First-time booking',
    callerType: 'Fan',
    callMode: 'Video',
    packageTitle: '30 min 1:1 Video Call',
    duration: '30 min',
    price: 1500,
    dateLabel: 'Thu, Oct 8',
    timeLabel: '4:00 – 4:30 PM',
    respondWindow: 'Respond in 22h',
    conflictNote: '1 other request for this time · the first one you accept gets the slot',
    topic: 'Looking for guidance on building a consistent morning yoga routine and staying mindful during workdays.',
    status: 'pending',
  },
  {
    id: 'call-102',
    callerName: 'Rohan Mehta',
    callerEmail: 'rohan.lifts@example.com',
    handle: '@rohan.lifts',
    historyNote: 'Booked 2 calls before',
    callerType: 'Fan',
    callMode: 'Voice',
    packageTitle: '15 min Voice Call',
    duration: '15 min',
    price: 800,
    dateLabel: 'Fri, Oct 9',
    timeLabel: '11:00 – 11:15 AM',
    respondWindow: 'Respond in 40h',
    topic: 'Quick fitness Q&A, following up on your last reel.',
    status: 'pending',
  },
  {
    id: 'call-103',
    callerName: 'Kabir Singh',
    callerEmail: 'kabir.s@example.com',
    callerType: 'Fan',
    callMode: 'Video',
    packageTitle: '30 min 1:1 Video Call',
    duration: '30 min',
    price: 1500,
    dateLabel: 'Today',
    dayShort: 'TODAY',
    dayNumber: '5',
    timeLabel: '4:00 – 4:30 PM',
    topic: '1:1 content strategy session and creator growth review.',
    status: 'upcoming',
  },
  {
    id: 'call-104',
    callerName: 'Ananya Rao',
    callerEmail: 'ananya.rao@example.com',
    callerType: 'Fan',
    callMode: 'Voice',
    packageTitle: '15 min Voice Call',
    duration: '15 min',
    price: 800,
    dateLabel: 'Wed, Oct 7',
    dayShort: 'WED',
    dayNumber: '7',
    timeLabel: '6:00 – 6:15 PM',
    topic: 'Quick Q&A on starting a creator wellness community.',
    status: 'upcoming',
  },
  {
    id: 'call-105',
    callerName: 'Meera Iyer',
    callerEmail: 'meera.iyer@example.com',
    callerType: 'Fan',
    callMode: 'Video',
    packageTitle: '30 min 1:1 Video Call',
    duration: '30 min',
    price: 1500,
    dateLabel: 'Sat, Oct 10',
    dayShort: 'SAT',
    dayNumber: '10',
    timeLabel: '12:00 – 12:30 PM',
    topic: 'Portfolio review and brand collaboration pricing tips.',
    status: 'upcoming',
  },
]

export default function App() {
  const [view, setView] = useState('landing') // landing | creator-dashboard | booking-landing | availability | calls
  const [authOpen, setAuthOpen] = useState(false)
  const [currentUser, setCurrentUser] = useState(null)

  const [availability, setAvailability] = useState(INITIAL_AVAILABILITY)
  const [availabilitySaved, setAvailabilitySaved] = useState(false)
  const [availabilityDirty, setAvailabilityDirty] = useState(false)
  const [pendingExternalNav, setPendingExternalNav] = useState(null)
  const [calls, setCalls] = useState(INITIAL_CALLS)

  const [callAlertPhase] = useState('soon') // default | soon | started
  const [bannerDismissed, setBannerDismissed] = useState(false)
  const [globalLiveCall, setGlobalLiveCall] = useState(null)

  const handleCompleteAuth = (userData) => {
    setCurrentUser(userData)
    setAuthOpen(false)
    setView('creator-dashboard')
  }

  const handleAcceptRequest = (id) => {
    setCalls((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: 'upcoming' } : c)),
    )
  }

  const handleDeclineCall = (id, reason) => {
    setCalls((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, status: 'declined', declineReason: reason } : c,
      ),
    )
  }

  const handleRestoreDeclinedCall = (id) => {
    setCalls((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, status: 'pending', declineReason: undefined } : c,
      ),
    )
  }

  const handleCancelAllUpcoming = () => {
    setCalls((prev) =>
      prev.map((c) =>
        c.status === 'upcoming'
          ? { ...c, status: 'declined', declineReason: 'Cancelled by creator' }
          : c,
      ),
    )
  }

  const handleCompleteCall = (id) => {
    setCalls((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: 'completed' } : c)),
    )
  }

  const handleRescheduleCall = (id) => {
    setCalls((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, dateLabel: 'Tomorrow', timeLabel: '06:00 PM' } : c,
      ),
    )
  }

  if (view === 'landing') {
    return (
      <>
        <LandingPage onOpenAuth={() => setAuthOpen(true)} isBlurred={authOpen} />
        {authOpen && (
          <Login
            onClose={() => setAuthOpen(false)}
            onCompleteAuth={handleCompleteAuth}
          />
        )}
      </>
    )
  }

  if (view === 'creator-dashboard') {
    return (
      <Dashboard
        user={currentUser}
        onGoToBooking={() => setView('booking-landing')}
      />
    )
  }

  const nextUpcomingCall = calls.find((c) => c.status === 'upcoming') || null

  const executeNavigation = (target) => {
    if (target === 'signout') {
      setView('landing')
      setAuthOpen(false)
      return
    }
    if (target === 'bookings') {
      setView(availabilitySaved ? 'calls' : 'booking-landing')
      return
    }
    setView(target)
  }

  const handleLayoutNavigate = (target) => {
    if (view === 'availability' && availabilityDirty && target !== 'availability') {
      setPendingExternalNav(target)
      return
    }
    executeNavigation(target)
  }

  return (
    <>
      <DashboardLayout
        user={currentUser}
        activeSection={
          view === 'calls' ||
          view === 'booking-landing' ||
          view === 'availability'
            ? 'bookings'
            : 'home'
        }
        onNavigate={handleLayoutNavigate}
        onSignOut={() => handleLayoutNavigate('signout')}
      >
        {view === 'booking-landing' && (
          <BookingLanding
            availabilitySaved={availabilitySaved}
            onSetupBookings={() => setView('availability')}
          />
        )}

        {view === 'availability' && (
          <Availability
            username={currentUser?.username || 'aanya'}
            availability={availability}
            pendingExternalNav={pendingExternalNav}
            onClearExternalNav={() => setPendingExternalNav(null)}
            onProceedExternalNav={(target) => {
              setPendingExternalNav(null)
              setAvailabilityDirty(false)
              executeNavigation(target)
            }}
            onDirtyChange={setAvailabilityDirty}
            onSaveAvailability={(nextAvail) => {
              setAvailability(nextAvail)
              setAvailabilitySaved(true)
            }}
            onBack={() => setView(availabilitySaved ? 'calls' : 'booking-landing')}
          />
        )}

        {view === 'calls' && (
          <UpcomingCalls
            calls={calls}
            callAlertPhase={callAlertPhase}
            onAcceptRequest={handleAcceptRequest}
            onDeclineCall={handleDeclineCall}
            onRestoreDeclinedCall={handleRestoreDeclinedCall}
            onCancelAllUpcoming={handleCancelAllUpcoming}
            onCompleteCall={handleCompleteCall}
            onRescheduleCall={handleRescheduleCall}
            onOpenAvailability={() => setView('availability')}
          />
        )}
      </DashboardLayout>

      {view !== 'calls' &&
        !bannerDismissed &&
        nextUpcomingCall &&
        callAlertPhase !== 'default' && (
          <CallNotificationBanner
            call={nextUpcomingCall}
            phase={callAlertPhase}
            onDismiss={() => setBannerDismissed(true)}
            onJoin={(callObj) => {
              setBannerDismissed(true)
              setGlobalLiveCall(callObj)
            }}
          />
        )}

      <CallStatus
        activeCall={globalLiveCall}
        onLeaveRoom={() => setGlobalLiveCall(null)}
        onEndCall={(id) => {
          handleCompleteCall(id)
          setGlobalLiveCall(null)
        }}
      />
    </>
  )
}
