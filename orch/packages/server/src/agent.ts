import * as pty from "node-pty";

const MAX_BUFFER = 200_000;

/** One CLI agent running in a pseudo-terminal. */
export class Agent {
  status: "running" | "exited" = "running";
  private proc: pty.IPty;
  private buffer = "";
  private listeners = new Set<(data: string) => void>();

  constructor(readonly id: string, readonly command: string, readonly cwd: string) {
    const win = process.platform === "win32";
    const shell = win ? "cmd.exe" : process.env.SHELL || "/bin/sh";
    this.proc = pty.spawn(shell, win ? ["/c", command] : ["-lc", command], {
      name: "xterm-256color", cols: 100, rows: 30, cwd,
      env: process.env as Record<string, string>,
    });
    this.proc.onData((d) => this.emit(d));
    this.proc.onExit(({ exitCode }) => {
      this.status = "exited";
      this.emit(`\r\n[exited with code ${exitCode}]\r\n`);
    });
  }

  private emit(data: string) {
    this.buffer = (this.buffer + data).slice(-MAX_BUFFER);
    for (const l of this.listeners) l(data);
  }

  /** Replays recent output, then streams. Returns an unsubscribe function. */
  subscribe(fn: (data: string) => void) {
    if (this.buffer) fn(this.buffer);
    this.listeners.add(fn);
    return () => void this.listeners.delete(fn);
  }

  write(data: string) { if (this.status === "running") this.proc.write(data); }
  resize(cols: number, rows: number) {
    if (this.status === "running" && cols > 0 && rows > 0) this.proc.resize(cols, rows);
  }
  kill() { if (this.status === "running") this.proc.kill(); }
  info() { return { id: this.id, command: this.command, cwd: this.cwd, status: this.status }; }
}
