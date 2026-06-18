// frontend/hooks/useTrafficWebSocket.ts

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ConnectionStatus, TelemetryPoint, WsMessage } from "@/lib/types";
import { WS_URL } from "@/lib/api";

const MAX_LIVE_POINTS = 80;
const RECONNECT_DELAY_MS = 3000;

interface UseTrafficWebSocketReturn {
  livePoints: Map<string, TelemetryPoint>;
  status: ConnectionStatus;
  msgCount: number;
  latestPoint: TelemetryPoint | null;
}

export function useTrafficWebSocket(): UseTrafficWebSocketReturn {
  const wsRef     = useRef<WebSocket | null>(null);
  const timerRef  = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isMounted = useRef(true);

  const [livePoints,  setLivePoints]  = useState<Map<string, TelemetryPoint>>(new Map());
  const [status,      setStatus]      = useState<ConnectionStatus>("connecting");
  const [msgCount,    setMsgCount]    = useState(0);
  const [latestPoint, setLatestPoint] = useState<TelemetryPoint | null>(null);

  const connect = useCallback(() => {
    if (!isMounted.current) return;

    const ws = new WebSocket(`${WS_URL}/ws/live-traffic`);
    wsRef.current = ws;
    setStatus("connecting");

    ws.onopen = () => {
      if (!isMounted.current) { ws.close(); return; }
      setStatus("connected");
    };

    ws.onmessage = (event: MessageEvent<string>) => {
      if (!isMounted.current) return;
      try {
        const msg: WsMessage = JSON.parse(event.data);
        if (msg.type !== "telemetry_update") return;
        const point = msg.payload;
        setLatestPoint(point);
        setMsgCount(c => c + 1);
        setLivePoints(prev => {
          const next = new Map(prev);
          next.set(point.id, point);
          if (next.size > MAX_LIVE_POINTS) {
            const oldest = Array.from(next.keys())[0];
            next.delete(oldest);
          }
          return next;
        });
      } catch (err) {
        console.warn("[WS] Parse error:", err);
      }
    };

    ws.onerror = () => {
      if (!isMounted.current) return;
      setStatus("error");
    };

    ws.onclose = (ev) => {
      if (!isMounted.current) return;
      setStatus("disconnected");
      if (ev.code !== 1000) {
        timerRef.current = setTimeout(connect, RECONNECT_DELAY_MS);
      }
    };
  }, []);

  useEffect(() => {
    isMounted.current = true;
    connect();
    return () => {
      isMounted.current = false;
      timerRef.current && clearTimeout(timerRef.current);
      if (wsRef.current) {
        wsRef.current.close(1000, "component unmounted");
        wsRef.current = null;
      }
    };
  }, [connect]);

  return { livePoints, status, msgCount, latestPoint };
}