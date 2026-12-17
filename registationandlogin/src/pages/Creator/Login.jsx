import { useEffect, useRef, useState } from 'react'
import {
  AppleIcon,
  BackArrowIcon,
  EyeIcon,
  GoogleIcon,
} from '../../components/AuthIcons'
import '../../components/AuthModal.css'
import {
  extractMobileDigits,
  formatIndianMobile,
  isValidEmail,
  loadUsers,
} from '../../components/authUtils'
import Register from './Register'

export default function Login({ onClose, onCompleteAuth }) {
  const [step, setStep] = useState('welcome') // welcome | login-password | forgot-password | otp | register-password | register-profile
  const [authMode, setAuthMode] = useState('email') // email | mobile

  const [email, setEmail] = useState('')
  const [emailError, setEmailError] = useState('')

  const [mobileDigits, setMobileDigits] = useState('')
  const [mobileError, setMobileError] = useState('')

  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [passwordError, setPasswordError] = useState('')
  const [resetSent, setResetSent] = useState(false)

  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', ''])
  const [otpError, setOtpError] = useState('')
  const [resendSeconds, setResendSeconds] = useState(30)

  const otpInputRefs = useRef([])

  useEffect(() => {
    if (step !== 'otp' || resendSeconds <= 0) return undefined
    const timer = setInterval(() => {
      setResendSeconds((prev) => Math.max(0, prev - 1))
    }, 1000)
    return () => clearInterval(timer)
  }, [step, resendSeconds])

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  const emailReady = isValidEmail(email)
  const mobileReady = mobileDigits.length === 10
  const formattedMobile = formatIndianMobile(mobileDigits)

  if (step === 'register-password' || step === 'register-profile') {
    return (
      <Register
        initialStep={step === 'register-password' ? 'create-password' : 'profile'}
        email={email}
        mobile={formattedMobile}
        onBackToLogin={() => setStep('welcome')}
        onClose={onClose}
        onCompleteAuth={onCompleteAuth}
      />
    )
  }

  const handleContinueEmail = (e) => {
    e.preventDefault()
    if (!emailReady) {
      setEmailError('Please enter a valid email address.')
      return
    }
    setEmailError('')
    setPassword('')
    setPasswordError('')
    setShowPassword(false)

    const normalized = email.trim().toLowerCase()
    const users = loadUsers()
    if (users[normalized]) {
      setStep('login-password')
    } else {
      setStep('register-password')
    }
  }

  const handleSendMobileOtp = (e) => {
    e.preventDefault()
    if (!mobileReady) {
      setMobileError('Please enter a valid 10-digit mobile number.')
      return
    }
    setMobileError('')
    setOtpDigits(['', '', '', '', '', ''])
    setOtpError('')
    setResendSeconds(30)
    setStep('otp')
    setTimeout(() => {
      otpInputRefs.current[0]?.focus()
    }, 50)
  }

  const handleSocialLogin = (provider) => {
    const cleanName = provider === 'google' ? 'googlecreator' : 'applecreator'
    setEmail(`${cleanName}@example.com`)
    setStep('register-profile')
  }

  const handleLoginSubmit = (e) => {
    e.preventDefault()
    if (!password) {
      setPasswordError('Please enter your password.')
      return
    }
    if (password.length < 8) {
      setPasswordError('Password must be at least 8 characters.')
      return
    }

    const normalized = email.trim().toLowerCase()
    const users = loadUsers()
    const user = users[normalized]

    if (user && user.password !== password) {
      setPasswordError(
        normalized === 'aanya@example.com'
          ? 'Incorrect password. Demo password is Password@1.'
          : 'Incorrect password. Please try again.',
      )
      return
    }

    setPasswordError('')
    if (user?.profileCompleted) {
      onCompleteAuth({
        email: normalized,
        firstName: user.firstName,
        lastName: user.lastName,
        username: user.username,
        avatar: user.avatar,
      })
    } else {
      setStep('register-profile')
    }
  }

  const handleOtpChange = (index, rawValue) => {
    const digit = rawValue.replace(/\D/g, '').slice(-1)
    const next = [...otpDigits]
    next[index] = digit
    setOtpDigits(next)
    setOtpError('')

    if (digit && index < 5) {
      otpInputRefs.current[index + 1]?.focus()
    }
  }

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus()
    }
  }

  const handleOtpPaste = (e) => {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (!pasted) return
    const next = ['', '', '', '', '', '']
    for (let i = 0; i < pasted.length; i += 1) {
      next[i] = pasted[i]
    }
    setOtpDigits(next)
    setOtpError('')
    const focusIdx = Math.min(pasted.length, 5)
    otpInputRefs.current[focusIdx]?.focus()
  }

  const otpCode = otpDigits.join('')
  const otpComplete = otpCode.length === 6

  const handleVerifyOtp = (e) => {
    e.preventDefault()
    if (!otpComplete || !/^\d{6}$/.test(otpCode)) {
      setOtpError('Please enter all 6 digits of the verification code.')
      return
    }
    if (otpCode === '000000') {
      setOtpError('Invalid verification code. Please check and try again.')
      return
    }

    setOtpError('')
    setStep('register-profile')
  }

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  const formattedTimer = `00:${String(resendSeconds).padStart(2, '0')}`

  return (
    <div className="auth-overlay" onClick={handleOverlayClick}>
      <div className="auth-card" role="dialog" aria-modal="true" aria-label="Sign in">
        {step === 'welcome' && (
          <>
            <div className="auth-avatar-checker" aria-hidden="true" />
            <h2 className="auth-title-center">Welcome to Creators.app</h2>
            <p className="auth-subtitle-center">Please sign in or sign up below.</p>

            {authMode === 'email' ? (
              <form onSubmit={handleContinueEmail} noValidate>
                <div className="auth-field-header">
                  <label htmlFor="auth-email-input" className="auth-field-label">
                    Email
                  </label>
                  <button
                    type="button"
                    className="auth-mode-toggle"
                    onClick={() => {
                      setAuthMode('mobile')
                      setEmailError('')
                    }}
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                      <rect x="6" y="2" width="12" height="20" rx="2" />
                      <line x1="12" y1="18" x2="12.01" y2="18" />
                    </svg>
                    Use Mobile Number
                  </button>
                </div>

                <input
                  id="auth-email-input"
                  type="email"
                  className={`auth-input${emailError ? ' has-error' : ''}`}
                  placeholder="you@email.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    if (emailError) setEmailError('')
                  }}
                  autoFocus
                />

                {emailError && <p className="auth-error-text">{emailError}</p>}

                <button
                  type="submit"
                  className={`auth-primary-btn${emailReady ? '' : ' is-muted'}`}
                >
                  Continue with Email
                </button>

                <div className="auth-divider" />

                <div className="auth-social-stack">
                  <button
                    type="button"
                    className="auth-social-btn"
                    onClick={() => handleSocialLogin('google')}
                  >
                    <GoogleIcon />
                    Sign in with Google
                  </button>
                  <button
                    type="button"
                    className="auth-social-btn"
                    onClick={() => handleSocialLogin('apple')}
                  >
                    <AppleIcon />
                    Sign in with Apple
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleSendMobileOtp} noValidate>
                <div className="auth-field-header">
                  <label htmlFor="auth-mobile-input" className="auth-field-label">
                    Mobile number
                  </label>
                  <button
                    type="button"
                    className="auth-mode-toggle"
                    onClick={() => {
                      setAuthMode('email')
                      setMobileError('')
                    }}
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                      <rect x="2" y="4" width="20" height="16" rx="2" />
                      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                    </svg>
                    Use Email
                  </button>
                </div>

                <input
                  id="auth-mobile-input"
                  type="tel"
                  inputMode="numeric"
                  className={`auth-input${mobileError ? ' has-error' : ''}`}
                  placeholder="+91 00000 00000"
                  value={formattedMobile}
                  onChange={(e) => {
                    const nextDigits = extractMobileDigits(e.target.value)
                    setMobileDigits(nextDigits)
                    if (mobileError) setMobileError('')
                  }}
                  autoFocus
                />

                {mobileError && <p className="auth-error-text">{mobileError}</p>}

                <button
                  type="submit"
                  className={`auth-primary-btn${mobileReady ? '' : ' is-muted'}`}
                >
                  Send Code
                </button>
              </form>
            )}
          </>
        )}

        {step === 'login-password' && (
          <form onSubmit={handleLoginSubmit} noValidate>
            <button
              type="button"
              className="auth-back-btn"
              aria-label="Back to email"
              onClick={() => setStep('welcome')}
            >
              <BackArrowIcon />
            </button>

            <div className="auth-email-pill">
              <span className="auth-email-pill-text">{email.trim()}</span>
              <button
                type="button"
                className="auth-edit-btn"
                onClick={() => setStep('welcome')}
              >
                Edit
              </button>
            </div>

            <h2 className="auth-title-left">Enter your password</h2>
            <p className="auth-subtitle-left">Welcome back! Enter your password to continue.</p>

            <div className="auth-input-wrap">
              <input
                type={showPassword ? 'text' : 'password'}
                className={`auth-input with-icon${passwordError ? ' has-error' : ''}`}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  if (passwordError) setPasswordError('')
                }}
                autoFocus
              />
              <button
                type="button"
                className="auth-eye-btn"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((prev) => !prev)}
              >
                <EyeIcon visible={showPassword} />
              </button>
            </div>

            {passwordError && <p className="auth-error-text">{passwordError}</p>}

            <div className="auth-forgot-row">
              <button
                type="button"
                className="auth-forgot-btn"
                onClick={() => {
                  setResetSent(false)
                  setStep('forgot-password')
                }}
              >
                Forgot password?
              </button>
            </div>

            <button type="submit" className="auth-primary-btn">
              Log In
            </button>
          </form>
        )}

        {step === 'forgot-password' && (
          <>
            <button
              type="button"
              className="auth-back-btn"
              aria-label="Back to password"
              onClick={() => setStep('login-password')}
            >
              <BackArrowIcon />
            </button>

            <div className="auth-email-pill">
              <span className="auth-email-pill-text">{email.trim()}</span>
              <button
                type="button"
                className="auth-edit-btn"
                onClick={() => setStep('welcome')}
              >
                Edit
              </button>
            </div>

            <h2 className="auth-title-left">Reset your password</h2>
            <p className="auth-subtitle-left">We&apos;ll send a reset link to the email above.</p>

            <button
              type="button"
              className="auth-primary-btn"
              onClick={() => setResetSent(true)}
            >
              Send Reset Link
            </button>

            {resetSent && (
              <p className="auth-success-text">
                Password reset link sent to {email.trim()}. Check your inbox to reset and sign in.
              </p>
            )}
          </>
        )}

        {step === 'otp' && (
          <form onSubmit={handleVerifyOtp} noValidate>
            <button
              type="button"
              className="auth-back-btn"
              aria-label="Back to mobile number"
              onClick={() => setStep('welcome')}
            >
              <BackArrowIcon />
            </button>

            <h2 className="auth-title-left">Enter verification code</h2>
            <p className="auth-subtitle-left">
              We sent a 6-digit code to {formattedMobile}.
            </p>

            <div className="auth-otp-row" onPaste={handleOtpPaste}>
              {otpDigits.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => {
                    otpInputRefs.current[index] = el
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  aria-label={`Verification digit ${index + 1}`}
                  className={`auth-otp-box${otpError ? ' has-error' : ''}`}
                  value={digit}
                  onChange={(e) => handleOtpChange(index, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(index, e)}
                />
              ))}
            </div>

            {otpError && (
              <p className="auth-error-text" style={{ textAlign: 'center', marginBottom: 10 }}>
                {otpError}
              </p>
            )}

            <div className="auth-resend-row">
              {resendSeconds > 0 ? (
                <>
                  Didn&apos;t get a code?{' '}
                  <span className="auth-resend-timer">Resend in {formattedTimer}</span>
                </>
              ) : (
                <>
                  Didn&apos;t get a code?{' '}
                  <button
                    type="button"
                    className="auth-resend-btn"
                    onClick={() => {
                      setOtpDigits(['', '', '', '', '', ''])
                      setOtpError('')
                      setResendSeconds(30)
                      otpInputRefs.current[0]?.focus()
                    }}
                  >
                    Resend code
                  </button>
                </>
              )}
            </div>

            <button
              type="submit"
              className={`auth-primary-btn${otpComplete ? '' : ' is-muted'}`}
            >
              Verify
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
