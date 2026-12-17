import { useEffect, useRef, useState } from 'react'
import './ImageUploadModal.css'

const ALLOWED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp']
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024 // 5 MB

function validateImageFile(file) {
  if (!file) {
    return { valid: false, reason: 'No file selected.' }
  }
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return {
      valid: false,
      reason: 'Please choose a PNG, JPG, or WEBP image file.',
    }
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      reason: 'Image must be 5 MB or smaller.',
    }
  }
  return { valid: true, reason: '' }
}

function getInitialValidationError(file, initialError) {
  if (initialError) return initialError
  if (!file) return ''
  const validation = validateImageFile(file)
  if (!validation.valid) return validation.reason
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return 'Check your connection and try again.'
  }
  return ''
}

export default function ImageUploadModal({
  isOpen,
  file,
  initialError = '',
  onCancel,
  onSave,
  onRetryPick,
}) {
  const [imageSrc, setImageSrc] = useState('')
  const [naturalSize, setNaturalSize] = useState({ width: 0, height: 0 })
  const [stageSize, setStageSize] = useState(312)
  const [zoom, setZoom] = useState(1.15)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [loadError, setLoadError] = useState('')
  const [lowResWarning, setLowResWarning] = useState(false)

  const stageRef = useRef(null)
  const imgRef = useRef(null)
  const dragState = useRef({ active: false, startX: 0, startY: 0, originX: 0, originY: 0 })

  const uploadError = getInitialValidationError(file, initialError) || loadError

  useEffect(() => {
    const updateSize = () => {
      if (stageRef.current?.clientWidth) {
        setStageSize(stageRef.current.clientWidth)
      }
    }
    updateSize()
    window.addEventListener('resize', updateSize)
    return () => window.removeEventListener('resize', updateSize)
  }, [imageSrc])

  useEffect(() => {
    if (!isOpen || !file || getInitialValidationError(file, initialError)) return

    let revoked = false
    const objectUrl = URL.createObjectURL(file)
    const probe = new Image()

    probe.onload = () => {
      if (revoked) return
      setNaturalSize({ width: probe.naturalWidth, height: probe.naturalHeight })
      setLowResWarning(probe.naturalWidth < 300 || probe.naturalHeight < 300)
      setImageSrc(objectUrl)
      setLoadError('')
      setZoom(1.15)
      setOffset({ x: 0, y: 0 })
    }

    probe.onerror = () => {
      if (revoked) return
      URL.revokeObjectURL(objectUrl)
      setLoadError('Could not read the selected image. Please try another file.')
      setImageSrc('')
    }

    probe.src = objectUrl

    return () => {
      revoked = true
      URL.revokeObjectURL(objectUrl)
    }
  }, [file, initialError, isOpen])

  if (!isOpen) return null

  const getBaseImageSize = () => {
    const { width, height } = naturalSize
    if (!width || !height) return { width: stageSize, height: stageSize }

    const ratio = width / height
    if (ratio >= 1) {
      return { width: stageSize * ratio, height: stageSize }
    }
    return { width: stageSize, height: stageSize / ratio }
  }

  const handlePointerDown = (e) => {
    if (!imageSrc) return
    e.currentTarget.setPointerCapture(e.pointerId)
    dragState.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      originX: offset.x,
      originY: offset.y,
    }
  }

  const handlePointerMove = (e) => {
    if (!dragState.current.active) return
    const dx = e.clientX - dragState.current.startX
    const dy = e.clientY - dragState.current.startY
    const limit = 140 * zoom
    setOffset({
      x: Math.max(-limit, Math.min(limit, dragState.current.originX + dx)),
      y: Math.max(-limit, Math.min(limit, dragState.current.originY + dy)),
    })
  }

  const handlePointerUp = () => {
    dragState.current.active = false
  }

  const handleSaveCrop = () => {
    if (!imgRef.current || !stageRef.current) return

    try {
      const outputSize = 300
      const canvas = document.createElement('canvas')
      canvas.width = outputSize
      canvas.height = outputSize
      const ctx = canvas.getContext('2d')

      const { width: baseW, height: baseH } = getBaseImageSize()
      const currentStageSize = stageRef.current?.clientWidth || stageSize
      const cropDiameter = currentStageSize * 0.78
      const scaleToOutput = outputSize / cropDiameter

      const drawnW = baseW * zoom * scaleToOutput
      const drawnH = baseH * zoom * scaleToOutput
      const centerX = outputSize / 2 + offset.x * scaleToOutput
      const centerY = outputSize / 2 + offset.y * scaleToOutput

      ctx.beginPath()
      ctx.arc(outputSize / 2, outputSize / 2, outputSize / 2, 0, Math.PI * 2)
      ctx.closePath()
      ctx.clip()

      ctx.drawImage(
        imgRef.current,
        centerX - drawnW / 2,
        centerY - drawnH / 2,
        drawnW,
        drawnH,
      )

      const croppedDataUrl = canvas.toDataURL('image/png')
      onSave(croppedDataUrl)
    } catch {
      setLoadError('Failed to process image. Check your connection and try again.')
    }
  }

  if (uploadError) {
    return (
      <div className="upload-modal-overlay" role="dialog" aria-modal="true" aria-labelledby="upload-failed-title">
        <div className="upload-modal-card">
          <h2 id="upload-failed-title" className="upload-modal-title">
            Upload failed
          </h2>
          <p className="upload-modal-subtitle">Check your connection and try again.</p>

          <div className="upload-failed-box">
            <div className="upload-failed-icon-wrap" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
            </div>
            <span className="upload-failed-label">Upload failed</span>
            {uploadError !== 'Check your connection and try again.' && (
              <span className="upload-failed-reason">{uploadError}</span>
            )}
          </div>

          <div className="upload-modal-actions">
            <button type="button" className="upload-cancel-btn" onClick={onCancel}>
              Cancel
            </button>
            <button type="button" className="upload-save-btn" onClick={onRetryPick}>
              Try Again
            </button>
          </div>
        </div>
      </div>
    )
  }

  const { width: baseW, height: baseH } = getBaseImageSize()

  return (
    <div className="upload-modal-overlay" role="dialog" aria-modal="true" aria-labelledby="crop-photo-title">
      <div className="upload-modal-card">
        <h2 id="crop-photo-title" className="upload-modal-title">
          Crop your photo
        </h2>
        <p className="upload-modal-subtitle">
          For best results, use a PNG or JPG image at least 300 × 300px.
        </p>

        <div
          ref={stageRef}
          className="upload-crop-stage"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          {imageSrc && (
            <img
              ref={imgRef}
              src={imageSrc}
              alt="Crop preview"
              className="upload-crop-image"
              style={{
                width: `${baseW}px`,
                height: `${baseH}px`,
                transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px)) scale(${zoom})`,
              }}
            />
          )}
          <div className="upload-crop-circle-mask" />
        </div>

        <div className="upload-zoom-row">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="3" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <path d="m21 15-5-5L5 21" />
          </svg>
          <input
            type="range"
            min="1"
            max="3"
            step="0.01"
            value={zoom}
            aria-label="Zoom photo"
            className="upload-zoom-slider"
            onChange={(e) => setZoom(parseFloat(e.target.value))}
          />
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="3" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <path d="m21 15-5-5L5 21" />
          </svg>
        </div>

        {lowResWarning && (
          <p className="upload-dimension-note">
            Image is smaller than 300 × 300px ({naturalSize.width} × {naturalSize.height}px) and may look blurry.
          </p>
        )}

        <div className="upload-modal-actions">
          <button type="button" className="upload-cancel-btn" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="upload-save-btn" onClick={handleSaveCrop}>
            Save Photo
          </button>
        </div>
      </div>
    </div>
  )
}
