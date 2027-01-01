import { startServer } from "./index.ts";

const stop = await startServer({
  port: 7777,
  cwd: process.env.ORCH_CWD ?? process.cwd(),
  command: process.env.ORCH_CMD ?? "claude",
});
for (const s of ["SIGINT", "SIGTERM"] as const) process.on(s, () => void stop().then(() => process.exit(0)));
