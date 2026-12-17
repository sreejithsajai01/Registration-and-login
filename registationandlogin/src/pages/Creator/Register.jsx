import { useRef, useState } from 'react'
import { BackArrowIcon, EyeIcon } from '../../components/AuthIcons'
import '../../components/AuthModal.css'
import ImageUploadModal from '../../components/ImageUploadModal'
import { saveUserRecord, validateNewPassword } from '../../components/authUtils'

export default function Register({
  initialStep = 'create-password',
  email = '',
  mobile = '',
  onBackToLogin,
  onClose,
  onCompleteAuth,
}) {
  const [step, setStep] = useState(initialStep) // create-password | profile
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [passwordError, setPasswordError] = useState('')

  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [username, setUsername] = useState('')
  const [avatarUrl, setAvatarUrl] = useState('')
  const [photoError, setPhotoError] = useState('')
  const [profileErrors, setProfileErrors] = useState({})

  const [pendingFile, setPendingFile] = useState(null)
  const [uploadModalOpen, setUploadModalOpen] = useState(false)
  const [uploadInitialError, setUploadInitialError] = useState('')

  const fileInputRef = useRef(null)

  const createPassCheck = validateNewPassword(password)

  const handleCreateAccountSubmit = (e) => {
    e.preventDefault()
    if (!createPassCheck.valid) {
      setPasswordError(createPassCheck.message)
      return
    }
    const normalized = email.trim().toLowerCase()
    if (normalized) {
      saveUserRecord(normalized, {
        email: normalized,
        password,
        firstName: '',
        lastName: '',
        username: '',
        avatar: '',
        profileCompleted: false,
      })
    }
    setPasswordError('')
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
    const userKey = email.trim().toLowerCase() || mobile
    const profileData = {
      email: email.trim().toLowerCase(),
      mobile,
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

  return (
    <>
      <div className="auth-overlay" onClick={handleOverlayClick}>
        <div className="auth-card" role="dialog" aria-modal="true" aria-label="Registration">
          {step === 'create-password' && (
            <form onSubmit={handleCreateAccountSubmit} noValidate>
              <button
                type="button"
                className="auth-back-btn"
                aria-label="Back to email"
                onClick={onBackToLogin}
              >
                <BackArrowIcon />
              </button>

              <div className="auth-email-pill">
                <span className="auth-email-pill-text">{email.trim()}</span>
                <button
                  type="button"
                  className="auth-edit-btn"
                  onClick={onBackToLogin}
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
