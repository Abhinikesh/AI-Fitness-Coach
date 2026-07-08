// frontend/src/hooks/useWebSocket.js
import { useState, useRef, useCallback, useEffect } from 'react'

const MAX_RECONNECT_ATTEMPTS = 5
const BASE_RECONNECT_DELAY   = 2000   // ms

/**
 * Manages a WebSocket connection with auto-reconnect and exponential backoff.
 *
 * @param {string}   url            - WebSocket server URL (e.g. ws://localhost:8000/ws)
 * @param {Function} onMessage      - Called with parsed JSON whenever a message arrives
 * @param {Function} onConnect      - Called when the connection opens
 * @param {Function} onDisconnect   - Called when the connection closes
 */
export default function useWebSocket(url, onMessage, onConnect, onDisconnect) {
  const socket                = useRef(null)
  const reconnectAttempts     = useRef(0)
  const isMounted             = useRef(true)
  const onMessageRef          = useRef(onMessage)
  const onConnectRef          = useRef(onConnect)
  const onDisconnectRef       = useRef(onDisconnect)
  const serverReplyNotifier   = useRef(null)   // cleared by useFrameCapture on pose_result

  // Keep callbacks fresh without re-triggering effects
  useEffect(() => { onMessageRef.current    = onMessage    }, [onMessage])
  useEffect(() => { onConnectRef.current    = onConnect    }, [onConnect])
  useEffect(() => { onDisconnectRef.current = onDisconnect }, [onDisconnect])

  const [isConnected,      setIsConnected]      = useState(false)
  const [connectionStatus, setConnectionStatus] = useState('disconnected')

  // ── disconnect ────────────────────────────────────────────
  const disconnect = useCallback(() => {
    reconnectAttempts.current = 0   // stop auto-reconnect
    if (socket.current) {
      socket.current.onclose = null // suppress the auto-reconnect handler
      socket.current.close()
      socket.current = null
    }
    if (isMounted.current) {
      setIsConnected(false)
      setConnectionStatus('disconnected')
    }
  }, [])

  // ── connect ───────────────────────────────────────────────
  const connect = useCallback(() => {
    // Don't double-connect
    if (
      socket.current &&
      (socket.current.readyState === WebSocket.OPEN ||
       socket.current.readyState === WebSocket.CONNECTING)
    ) return

    if (!url) return

    setConnectionStatus('connecting')

    const wsUrl = url.endsWith('/ws') ? url : `${url}/ws`
    const ws    = new WebSocket(wsUrl)
    socket.current = ws

    ws.onopen = () => {
      if (!isMounted.current) return
      reconnectAttempts.current = 0
      setIsConnected(true)
      setConnectionStatus('connected')
      onConnectRef.current?.()
    }

    ws.onmessage = (event) => {
      if (!isMounted.current) return
      try {
        const parsed = JSON.parse(event.data)
        // Flow-control: notify the frame-capture hook that the server replied
        if (parsed.type === 'pose_result') {
          serverReplyNotifier.current?.()
        }
        onMessageRef.current?.(parsed)
      } catch {
        console.warn('[useWebSocket] Received non-JSON message:', event.data)
      }
    }

    ws.onerror = (err) => {
      console.error('[useWebSocket] Connection error:', err)
      if (isMounted.current) setConnectionStatus('error')
    }

    ws.onclose = () => {
      if (!isMounted.current) return
      setIsConnected(false)
      setConnectionStatus('disconnected')
      onDisconnectRef.current?.()
      socket.current = null

      // Auto-reconnect with exponential backoff
      if (reconnectAttempts.current < MAX_RECONNECT_ATTEMPTS) {
        const delay = Math.min(
          BASE_RECONNECT_DELAY * Math.pow(2, reconnectAttempts.current),
          10_000
        )
        console.log(
          `[useWebSocket] Reconnecting in ${delay}ms ` +
          `(attempt ${reconnectAttempts.current + 1}/${MAX_RECONNECT_ATTEMPTS})`
        )
        setTimeout(() => {
          if (isMounted.current) {
            reconnectAttempts.current++
            connect()
          }
        }, delay)
      } else {
        if (isMounted.current) setConnectionStatus('error')
      }
    }
  }, [url]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── sendMessage ───────────────────────────────────────────
  const sendMessage = useCallback((data) => {
    if (socket.current?.readyState === WebSocket.OPEN) {
      socket.current.send(JSON.stringify(data))
      return true
    }
    return false
  }, [])

  // ── sendFrame ─────────────────────────────────────────────
  const sendFrame = useCallback((base64Image) => {
    return sendMessage({
      type:      'frame',
      image:     base64Image,
      timestamp: Date.now(),
    })
  }, [sendMessage])

  // ── sendPing ──────────────────────────────────────────────
  const sendPing = useCallback(() => {
    return sendMessage({ type: 'ping', timestamp: Date.now() })
  }, [sendMessage])

  // ── sendStop ──────────────────────────────────────────────
  const sendStop = useCallback(() => {
    return sendMessage({ type: 'stop' })
  }, [sendMessage])

  // ── Cleanup on unmount ────────────────────────────────────
  useEffect(() => {
    isMounted.current = true
    return () => {
      isMounted.current             = false
      reconnectAttempts.current     = MAX_RECONNECT_ATTEMPTS // prevent reconnect
      if (socket.current) {
        socket.current.onclose = null
        socket.current.close()
        socket.current = null
      }
    }
  }, [])

  return {
    isConnected,
    connectionStatus,
    connect,
    disconnect,
    sendMessage,
    sendFrame,
    sendPing,
    sendStop,
    /** Register the frame-capture hook's reply callback for flow control */
    setServerReplyNotifier: useCallback((fn) => { serverReplyNotifier.current = fn }, []),
  }
}
