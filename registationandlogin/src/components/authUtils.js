export const STORAGE_KEY = 'creators_app_users_v1'

export const DEFAULT_USERS = {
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

export function loadUsers() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...DEFAULT_USERS }
    return { ...DEFAULT_USERS, ...JSON.parse(raw) }
  } catch {
    return { ...DEFAULT_USERS }
  }
}

export function saveUserRecord(key, record) {
  try {
    const current = loadUsers()
    current[key] = record
    localStorage.setItem(STORAGE_KEY, JSON.stringify(current))
  } catch {
    // Ignore storage quota errors
  }
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
}

export function extractMobileDigits(value) {
  const digits = value.replace(/\D/g, '')
  if (digits.startsWith('91') && digits.length > 10) {
    return digits.slice(2, 12)
  }
  return digits.slice(0, 10)
}

export function formatIndianMobile(digits) {
  if (!digits) return ''
  if (digits.length <= 5) return `+91 ${digits}`
  return `+91 ${digits.slice(0, 5)} ${digits.slice(5, 10)}`
}

export function validateNewPassword(password) {
  if (password.length < 8) {
    return {
      valid: false,
      message: 'Use 8+ characters with a mix of letters, numbers & symbols.',
    }
  }
  if (
    !/[A-Za-z]/.test(password) ||
    !/[0-9]/.test(password) ||
    !/[^A-Za-z0-9\s]/.test(password)
  ) {
    return {
      valid: false,
      message: 'Password must include letters, numbers, and symbols.',
    }
  }
  return { valid: true, message: '' }
}
