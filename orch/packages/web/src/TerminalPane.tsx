import { useEffect, useRef } from "react";
import { Terminal } from "@xterm/xterm";
import { FitAddon } from "@xterm/addon-fit";

export function TerminalPane({ agentId }: { agentId: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const term = new Terminal({ fontSize: 13, cursorBlink: true });
    const fit = new FitAddon();
    term.loadAddon(fit);
    term.open(ref.current!);

    const proto = location.protocol === "https:" ? "wss" : "ws";
    const ws = new WebSocket(`${proto}://${location.host}/ws?agent=${encodeURIComponent(agentId)}`);
    const send = (msg: object) => ws.readyState === WebSocket.OPEN && ws.send(JSON.stringify(msg));
    const resize = () => { fit.fit(); send({ type: "resize", cols: term.cols, rows: term.rows }); };

    ws.onopen = resize;
    ws.onmessage = (e) => term.write(e.data);
    ws.onclose = () => term.write("\r\n[disconnected]\r\n");
    term.onData((data) => send({ type: "input", data }));
    const ro = new ResizeObserver(resize);
    ro.observe(ref.current!);

    return () => { ro.disconnect(); ws.onclose = null; ws.close(); term.dispose(); };
  }, [agentId]);

  return <div className="terminal" ref={ref} />;
}
