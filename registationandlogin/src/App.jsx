import { useState } from 'react'
import DashboardPage from './page/DashboardPage'
import LandingPage from './page/LandingPage'
import SignInPage from './page/SignInPage'

export default function App() {
  const [view, setView] = useState('landing') // landing | dashboard
  const [authOpen, setAuthOpen] = useState(false)
  const [currentUser, setCurrentUser] = useState(null)

  const handleOpenAuth = () => {
    setAuthOpen(true)
  }

  const handleCompleteAuth = (userData) => {
    setCurrentUser(userData)
    setAuthOpen(false)
    setView('dashboard')
  }

  if (view === 'dashboard') {
    return (
      <DashboardPage
        user={currentUser}
        onBackToLanding={() => {
          setView('landing')
          setAuthOpen(false)
        }}
      />
    )
  }

  return (
    <>
      <LandingPage onOpenAuth={handleOpenAuth} isBlurred={authOpen} />
      {authOpen && (
        <SignInPage
          onClose={() => setAuthOpen(false)}
          onCompleteAuth={handleCompleteAuth}
        />
      )}
    </>
  )
}
