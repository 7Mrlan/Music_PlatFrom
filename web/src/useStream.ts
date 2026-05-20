import { useEffect, useRef, useState } from 'react';
import type { WsMessage } from './types';

export function useStream(onMessage: (msg: WsMessage) => void) {
  const [connected, setConnected] = useState(false);
  const handlerRef = useRef(onMessage);
  handlerRef.current = onMessage;

  useEffect(() => {
    const proto = window.location.protocol === 'https:' ? 'wss' : 'ws';
    const ws = new WebSocket(`${proto}://${window.location.host}/stream`);
    ws.onopen = () => setConnected(true);
    ws.onclose = () => setConnected(false);
    ws.onmessage = (ev) => {
      try {
        const msg = JSON.parse(ev.data) as WsMessage;
        handlerRef.current(msg);
      } catch {
        /* ignore */
      }
    };
    return () => ws.close();
  }, []);

  return connected;
}
