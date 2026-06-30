// frontend/src/hooks/usePoseDrawing.js
import { useCallback } from 'react'

// ── Skeleton connection pairs (MediaPipe Pose indices) ────────
const CONNECTIONS = [
  // Torso
  [11, 12], [11, 23], [12, 24], [23, 24],
  // Left arm
  [11, 13], [13, 15],
  // Right arm
  [12, 14], [14, 16],
  // Left leg
  [23, 25], [25, 27],
  // Right leg
  [24, 26], [26, 28],
  // Feet
  [27, 29], [28, 30], [29, 31], [30, 32],
]

// Landmark indices to draw as filled circles
const KEY_POINTS = [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28]

/**
 * Draws a pose skeleton onto a canvas overlay.
 *
 * @param {React.RefObject} canvasRef  - ref to the <canvas> element
 * @param {React.RefObject} webcamRef  - ref to the react-webcam component
 */
export default function usePoseDrawing(canvasRef, webcamRef) {

  // ── drawPose ───────────────────────────────────────────────
  const drawPose = useCallback((landmarks) => {
    const canvas = canvasRef?.current
    if (!canvas) return
    if (!landmarks || landmarks.length === 0) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // ── Sync canvas pixel size to actual video dimensions ──
    const video = webcamRef?.current?.video
    if (video) {
      const w = video.videoWidth  || 640
      const h = video.videoHeight || 480
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width  = w
        canvas.height = h
      }
    }

    const W = canvas.width
    const H = canvas.height

    ctx.clearRect(0, 0, W, H)

    if (landmarks.length < 33) return

    // ── Draw skeleton connections ──────────────────────────
    ctx.strokeStyle = 'rgba(232, 130, 90, 0.80)'
    ctx.lineWidth   = 2.5
    ctx.lineCap     = 'round'

    for (const [startIdx, endIdx] of CONNECTIONS) {
      const startLm = landmarks[startIdx]
      const endLm   = landmarks[endIdx]
      if (!startLm || !endLm) continue
      if (startLm.visibility < 0.4 || endLm.visibility < 0.4) continue

      ctx.beginPath()
      ctx.moveTo(startLm.x * W, startLm.y * H)
      ctx.lineTo(endLm.x   * W, endLm.y   * H)
      ctx.stroke()
    }

    // ── Draw key-point dots ───────────────────────────────
    for (const idx of KEY_POINTS) {
      const lm = landmarks[idx]
      if (!lm || lm.visibility < 0.4) continue

      ctx.beginPath()
      ctx.arc(lm.x * W, lm.y * H, 5, 0, Math.PI * 2)
      ctx.fillStyle   = 'rgba(255, 255, 255, 0.90)'
      ctx.fill()
      ctx.strokeStyle = '#E8825A'
      ctx.lineWidth   = 2
      ctx.stroke()
    }

    // ── Draw nose (head marker) ───────────────────────────
    const nose = landmarks[0]
    if (nose && nose.visibility > 0.4) {
      ctx.beginPath()
      ctx.arc(nose.x * W, nose.y * H, 7, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(232, 130, 90, 0.90)'
      ctx.fill()
    }
  }, [canvasRef, webcamRef])

  // ── clearCanvas ────────────────────────────────────────────
  const clearCanvas = useCallback(() => {
    const canvas = canvasRef?.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height)
  }, [canvasRef])

  return { drawPose, clearCanvas }
}
