// frontend/src/hooks/useFrameCapture.js
import { useRef, useEffect, useCallback } from 'react'

/**
 * Captures webcam frames at a fixed rate and sends them via WebSocket.
 *
 * @param {React.RefObject} webcamRef  - ref to the react-webcam component
 * @param {Function}        sendFrame  - function that sends a base64 image string
 * @param {boolean}         isActive   - capturing runs only while true
 * @param {number}          fps        - target frames-per-second (default 10)
 */
export default function useFrameCapture(webcamRef, sendFrame, isActive, fps = 10) {
  const captureInterval = useRef(null)
  const frameCount      = useRef(0)
  const sendFrameRef    = useRef(sendFrame)

  // Keep sendFrame ref stable so the interval doesn't need to restart
  useEffect(() => { sendFrameRef.current = sendFrame }, [sendFrame])

  const stopCapture = useCallback(() => {
    if (captureInterval.current) {
      clearInterval(captureInterval.current)
      captureInterval.current = null
    }
    frameCount.current = 0
  }, [])

  const startCapture = useCallback(() => {
    stopCapture()
    const intervalMs = Math.round(1000 / fps)   // 100ms at 10fps

    captureInterval.current = setInterval(() => {
      if (!isActive)             return
      if (!webcamRef?.current)   return

      try {
        const screenshot = webcamRef.current.getScreenshot({
          width:  640,
          height: 480,
        })
        if (screenshot) {
          frameCount.current++
          sendFrameRef.current(screenshot)
        }
      } catch (err) {
        // Webcam may not be ready yet — silently skip this frame
        console.debug('[useFrameCapture] getScreenshot failed:', err.message)
      }
    }, intervalMs)
  }, [isActive, fps, stopCapture, webcamRef])

  // Start / stop in sync with isActive
  useEffect(() => {
    if (isActive) {
      startCapture()
    } else {
      stopCapture()
    }
    return stopCapture
  }, [isActive, startCapture, stopCapture])

  return { frameCount }
}
