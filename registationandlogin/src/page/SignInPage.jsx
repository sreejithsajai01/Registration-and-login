import { useEffect, useRef, useState } from 'react'
import ImageUploadModal from './ImageUploadModal'
import './SignInPage.css'

const STORAGE_KEY = 'creators_app_users_v1'

const DEFAULT_USERS = {
  'aanya@example.com': {
    email: 'aanya@example.com',
    password: 'Password@1',
    firstName: 'Aanya',
    lastName: 'Kapoor',
    username: 'aanya',
    avatar: '',
    profileCompleted: true,
  },
}

function loadUsers() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...DEFAULT_USERS }
    return { ...DEFAULT_USERS, ...JSON.parse(raw) }
  } catch {
    return { ...DEFAULT_USERS }
  }
}

function saveUserRecord(key, record) {
  try {
    const current = loadUsers()
    current[key] = record
    localStorage.setItem(STORAGE_KEY, JSON.stringify(current))
  } catch {
    // Ignore storage quota errors
  }
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
}

function extractMobileDigits(value) {
  const digits = value.replace(/\D/g, '')
  if (digits.startsWith('91') && digits.length > 10) {
    return digits.slice(2, 12)
  }
  return digits.slice(0, 10)
}

function formatIndianMobile(digits) {
  if (!digits) return ''
  if (digits.length <= 5) return `+91 ${digits}`
  return `+91 ${digits.slice(0, 5)} ${digits.slice(5, 10)}`
}

function validateNewPassword(password) {
  if (password.length < 8) {
    return { valid: false, message: 'Use 8+ characters with a mix of letters, numbers & symbols.' }
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password) || !/[^A-Za-z0-9\s]/.test(password)) {
    return { valid: false, message: 'Password must include letters, numbers, and symbols.' }
  }
  return { valid: true, message: '' }
}

function GoogleIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.22 1.18-3.24 0-5.99-2.19-6.97-5.13H1.03v3.14C3.04 21.17 7.21 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.03 14.04c-.25-.74-.39-1.54-.39-2.36 0-.82.14-1.62.39-2.36V6.18H1.03A11.98 11.98 0 0 0 0 11.68c0 1.93.46 3.76 1.03 5.5l4-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.8 0 3.41.62 4.68 1.84l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.04 2.83 1.03 6.82l4 3.14c.98-2.94 3.73-5.21 6.97-5.21Z"
      />
    </svg>
  )
}

function AppleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43Zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45Z" />
    </svg>
  )
}

function EyeIcon({ visible }) {
  if (visible) {
    return (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
        <line x1="1" y1="1" x2="23" y2="23" />
      </svg>
    )
  }
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

export default function SignInPage({ onClose, onCompleteAuth }) {
  const [step, setStep] = useState('welcome') // welcome | login-password | create-password | forgot-password | otp | profile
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

  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [username, setUsername] = useState('')
  const [avatarUrl, setAvatarUrl] = useState('')
  const [photoError, setPhotoError] = useState('')
  const [profileErrors, setProfileErrors] = useState({})

  const [pendingFile, setPendingFile] = useState(null)
  const [uploadModalOpen, setUploadModalOpen] = useState(false)
  const [uploadInitialError, setUploadInitialError] = useState('')

  const otpInputRefs = useRef([])
  const fileInputRef = useRef(null)

  useEffect(() => {
    if (step !== 'otp' || resendSeconds <= 0) return undefined
    const timer = setInterval(() => {
      setResendSeconds((prev) => Math.max(0, prev - 1))
    }, 1000)
    return () => clearInterval(timer)
  }, [step, resendSeconds])

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !uploadModalOpen) {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose, uploadModalOpen])

  const emailReady = isValidEmail(email)
  const mobileReady = mobileDigits.length === 10
  const formattedMobile = formatIndianMobile(mobileDigits)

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
      setStep('create-password')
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
    setFirstName('')
    setLastName('')
    setUsername('')
    setAvatarUrl('')
    setPhotoError('')
    setProfileErrors({})
    setStep('profile')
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
      setStep('profile')
    }
  }

  const createPassCheck = validateNewPassword(password)

  const handleCreateAccountSubmit = (e) => {
    e.preventDefault()
    if (!createPassCheck.valid) {
      setPasswordError(createPassCheck.message)
      return
    }
    const normalized = email.trim().toLowerCase()
    saveUserRecord(normalized, {
      email: normalized,
      password,
      firstName: '',
      lastName: '',
      username: '',
      avatar: '',
      profileCompleted: false,
    })
    setPasswordError('')
    setStep('profile')
  }

  const handleSendResetLink = () => {
    setResetSent(true)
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
    setStep('profile')
  }

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0]
    e.target.value = ''
    if (!selected) return

    setUploadInitialError('')
    setPendingFile(selected)
    setUploadModalOpen(true)
  }

  const handleOpenFilePicker = () => {
    fileInputRef.current?.click()
  }

  const textFieldsFilled =
    firstName.trim().length > 0 &&
    lastName.trim().length > 0 &&
    username.trim().length > 0

  const validateProfileFields = () => {
    const errors = {}
    if (firstName.trim().length < 2) {
      errors.firstName = 'First name must be at least 2 characters.'
    } else if (!/^[A-Za-z\s'-]+$/.test(firstName.trim())) {
      errors.firstName = 'First name can only contain letters.'
    }

    if (lastName.trim().length < 1) {
      errors.lastName = 'Last name is required.'
    } else if (!/^[A-Za-z\s'-]+$/.test(lastName.trim())) {
      errors.lastName = 'Last name can only contain letters.'
    }

    const cleanUsername = username.trim().toLowerCase()
    if (!/^[a-z0-9_-]{3,20}$/.test(cleanUsername)) {
      errors.username = 'Use 3–20 lowercase letters, numbers, - or _.'
    }

    return errors
  }

  const handleProfileSubmit = (e) => {
    e.preventDefault()
    const fieldErrors = validateProfileFields()
    setProfileErrors(fieldErrors)

    if (!avatarUrl) {
      setPhotoError('A profile photo is required')
      return
    }
    setPhotoError('')

    if (Object.keys(fieldErrors).length > 0) {
      return
    }

    const normalizedUsername = username.trim().toLowerCase()
    const userKey = email.trim().toLowerCase() || formattedMobile
    const profileData = {
      email: email.trim().toLowerCase(),
      mobile: formattedMobile,
      password,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      username: normalizedUsername,
      avatar: avatarUrl,
      profileCompleted: true,
    }
    if (userKey) {
      saveUserRecord(userKey, profileData)
    }
    onCompleteAuth(profileData)
  }

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget && !uploadModalOpen) {
      onClose()
    }
  }

  const formattedTimer = `00:${String(resendSeconds).padStart(2, '0')}`

  return (
    <>
      <div className="auth-overlay" onClick={handleOverlayClick}>
        <div className="auth-card" role="dialog" aria-modal="true" aria-label="Authentication">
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
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="19" y1="12" x2="5" y2="12" />
                  <polyline points="12 19 5 12 12 5" />
                </svg>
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

          {step === 'create-password' && (
            <form onSubmit={handleCreateAccountSubmit} noValidate>
              <button
                type="button"
                className="auth-back-btn"
                aria-label="Back to email"
                onClick={() => setStep('welcome')}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="19" y1="12" x2="5" y2="12" />
                  <polyline points="12 19 5 12 12 5" />
                </svg>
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

              <h2 className="auth-title-left">Create a password</h2>
              <p className="auth-subtitle-left">You&apos;re creating a new Creators.app account.</p>

              <div className="auth-input-wrap">
                <input
                  type={showPassword ? 'text' : 'password'}
                  className={`auth-input with-icon${passwordError ? ' has-error' : ''}`}
                  placeholder="Create a password"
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

              {passwordError ? (
                <p className="auth-error-text">{passwordError}</p>
              ) : (
                <p className="auth-helper-text">
                  Use 8+ characters with a mix of letters, numbers &amp; symbols.
                </p>
              )}

              <button
                type="submit"
                className={`auth-primary-btn${createPassCheck.valid ? '' : ' is-muted'}`}
              >
                Create Account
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
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="19" y1="12" x2="5" y2="12" />
                  <polyline points="12 19 5 12 12 5" />
                </svg>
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
                onClick={handleSendResetLink}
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
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="19" y1="12" x2="5" y2="12" />
                  <polyline points="12 19 5 12 12 5" />
                </svg>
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

          {step === 'profile' && (
            <form onSubmit={handleProfileSubmit} noValidate>
              <h2 className="auth-title-center">Complete your profile</h2>
              <p className="auth-subtitle-center" style={{ marginBottom: 20 }}>
                This is how fans will see you.
              </p>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                style={{ display: 'none' }}
                onChange={handleFileChange}
              />

              <div className="profile-avatar-section">
                <button
                  type="button"
                  className={`profile-avatar-trigger${photoError ? ' has-error' : ''}`}
                  aria-label="Upload profile photo"
                  onClick={handleOpenFilePicker}
                >
                  {avatarUrl ? (
                    <img src={avatarUrl} alt="Profile avatar" className="profile-avatar-img" />
                  ) : (
                    <>
                      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                        <circle cx="12" cy="7" r="4" />
                      </svg>
                      <span className="profile-avatar-plus" aria-hidden="true">
                        +
                      </span>
                    </>
                  )}
                </button>

                {avatarUrl && (
                  <button
                    type="button"
                    className="profile-replace-btn"
                    onClick={handleOpenFilePicker}
                  >
                    Replace Photo
                  </button>
                )}

                {photoError && (
                  <div className="profile-photo-error" role="alert">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                      <line x1="12" y1="9" x2="12" y2="13" />
                      <line x1="12" y1="17" x2="12.01" y2="17" />
                    </svg>
                    <span>{photoError}</span>
                  </div>
                )}
              </div>

              <div className="profile-name-grid">
                <div>
                  <label htmlFor="profile-first-name" className="profile-label">
                    First Name
                  </label>
                  <input
                    id="profile-first-name"
                    type="text"
                    className={`auth-input${profileErrors.firstName ? ' has-error' : ''}`}
                    placeholder="First name"
                    value={firstName}
                    onChange={(e) => {
                      setFirstName(e.target.value)
                      if (profileErrors.firstName) {
                        setProfileErrors((prev) => ({ ...prev, firstName: '' }))
                      }
                    }}
                  />
                  {profileErrors.firstName && (
                    <p className="auth-error-text">{profileErrors.firstName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="profile-last-name" className="profile-label">
                    Last Name
                  </label>
                  <input
                    id="profile-last-name"
                    type="text"
                    className={`auth-input${profileErrors.lastName ? ' has-error' : ''}`}
                    placeholder="Last name"
                    value={lastName}
                    onChange={(e) => {
                      setLastName(e.target.value)
                      if (profileErrors.lastName) {
                        setProfileErrors((prev) => ({ ...prev, lastName: '' }))
                      }
                    }}
                  />
                  {profileErrors.lastName && (
                    <p className="auth-error-text">{profileErrors.lastName}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="profile-username" className="profile-label">
                  Username
                </label>
                <input
                  id="profile-username"
                  type="text"
                  className={`auth-input${profileErrors.username ? ' has-error' : ''}`}
                  placeholder="Choose a username"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value.replace(/\s+/g, '').toLowerCase())
                    if (profileErrors.username) {
                      setProfileErrors((prev) => ({ ...prev, username: '' }))
                    }
                  }}
                />
                {profileErrors.username && (
                  <p className="auth-error-text">{profileErrors.username}</p>
                )}
              </div>

              <p className="profile-url-preview">
                creators.app/{username.trim() || 'username'}
              </p>

              <button
                type="submit"
                className={`auth-primary-btn ${
                  avatarUrl && textFieldsFilled
                    ? 'is-purple'
                    : textFieldsFilled
                      ? 'is-slate-muted'
                      : 'is-muted'
                }`}
              >
                Continue
              </button>
            </form>
          )}
        </div>
      </div>

      <ImageUploadModal
        key={pendingFile ? `${pendingFile.name}-${pendingFile.lastModified}-${pendingFile.size}` : 'empty'}
        isOpen={uploadModalOpen}
        file={pendingFile}
        initialError={uploadInitialError}
        onCancel={() => {
          setUploadModalOpen(false)
          setPendingFile(null)
          setUploadInitialError('')
        }}
        onSave={(croppedUrl) => {
          setAvatarUrl(croppedUrl)
          setPhotoError('')
          setUploadModalOpen(false)
          setPendingFile(null)
        }}
        onRetryPick={() => {
          setUploadModalOpen(false)
          setPendingFile(null)
          setUploadInitialError('')
          setTimeout(() => handleOpenFilePicker(), 50)
        }}
      />
    </>
  )
}
