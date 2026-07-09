// frontend/src/hooks/useFrameCapture.js
import { useRef, useEffect, useCallback } from 'react'

/**
 * Captures webcam frames and sends them via WebSocket using a
 * request/response flow-control pattern instead of a fixed interval.
 *
 * How it works:
 *   - A requestAnimationFrame loop runs continuously while `isActive`.
 *   - A frame is only sent when `waitingForResponse` is false, i.e. the
 *     server has already replied to the previous frame (pose_result received).
 *   - The caller must invoke `onServerReply()` whenever a "pose_result"
 *     message arrives from the server so the flag is cleared.
 *   - This eliminates backpressure: the client never outpaces the server,
 *     so frames never queue up and lag never grows over time.
 *
 * @param {React.RefObject} webcamRef       - ref to the react-webcam component
 * @param {Function}        sendFrame       - sends a base64 image string
 * @param {boolean}         isActive        - capturing runs only while true
 * @param {Function}        onServerReply   - call this when pose_result arrives
 * @param {number}          fps             - target frames-per-second (default 6)
 */
export default function useFrameCapture(webcamRef, sendFrame, isActive, onServerReply, fps = 6) {
  const rafId              = useRef(null)
  const frameCount         = useRef(0)
  const waitingForResponse = useRef(false)   // mailbox: true = in-flight, skip capture
  const lastSentTime       = useRef(0)       // timestamp of last sent frame for timeout recovery
  const sendFrameRef       = useRef(sendFrame)
  const isActiveRef        = useRef(isActive)

  // Keep refs stable so the rAF loop always sees the latest values
  useEffect(() => { sendFrameRef.current  = sendFrame  }, [sendFrame])
  useEffect(() => { isActiveRef.current   = isActive   }, [isActive])

  // Expose onServerReply so the parent can clear the in-flight flag
  // when "pose_result" is received.  Stable identity — same ref object.
  const serverReply = useCallback(() => {
    waitingForResponse.current = false
  }, [])

  // Provide this to the parent via the return value
  useEffect(() => {
    if (onServerReply) onServerReply(serverReply)
  }, [onServerReply, serverReply])

  const stopCapture = useCallback(() => {
    if (rafId.current) {
      cancelAnimationFrame(rafId.current)
      rafId.current = null
    }
    waitingForResponse.current = false
    frameCount.current = 0
  }, [])

  const startCapture = useCallback(() => {
    stopCapture()

    const loop = () => {
      if (!isActiveRef.current) {
        stopCapture()
        return
      }

      const now = Date.now()
      
      // Safety timeout: If we have been waiting for a response for more than 1000ms,
      // reset the flag so we don't lock up forever on a dropped frame or connection glitch.
      if (waitingForResponse.current && (now - lastSentTime.current) > 1000) {
        console.warn('[useFrameCapture] Response timeout (1000ms), resetting flag to resume capturing.')
        waitingForResponse.current = false
      }

      // Check if enough time has elapsed based on target FPS throttle
      const intervalMs = 1000 / fps
      const timeElapsed = now - lastSentTime.current

      // Only send if the server has replied to the previous frame (or timeout reset it) and enough time has elapsed
      if (!waitingForResponse.current && timeElapsed >= intervalMs && webcamRef?.current) {
        try {
          const screenshot = webcamRef.current.getScreenshot({ width: 320, height: 240 })
          if (screenshot) {
            waitingForResponse.current = true   // mark in-flight
            lastSentTime.current = Date.now()
            frameCount.current++
            
            // Send frame and immediately reset flag if the sending failed (e.g. WS closed/connecting)
            const sent = sendFrameRef.current(screenshot)
            if (!sent) {
              waitingForResponse.current = false
            }
          }
        } catch (err) {
          // Webcam not ready yet — keep looping, don't mark in-flight
          console.debug('[useFrameCapture] getScreenshot failed:', err.message)
        }
      }

      rafId.current = requestAnimationFrame(loop)
    }

    rafId.current = requestAnimationFrame(loop)
  }, [stopCapture, webcamRef])

  // Start / stop in sync with isActive
  useEffect(() => {
    if (isActive) {
      startCapture()
    } else {
      stopCapture()
    }
    return stopCapture
  }, [isActive, startCapture, stopCapture])

  return { frameCount, serverReply }
}
