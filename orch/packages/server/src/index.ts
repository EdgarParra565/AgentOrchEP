import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import Fastify from "fastify";
import fastifyStatic from "@fastify/static";
import { WebSocketServer } from "ws";
import { Agent } from "./agent.ts";

export interface ServerOptions { port: number; cwd: string; command: string }

export async function startServer({ port, cwd, command }: ServerOptions) {
  const app = Fastify();
  const agents = new Map<string, Agent>();
  agents.set("agent-1", new Agent("agent-1", command, cwd));

  app.get("/api/agents", () => [...agents.values()].map((a) => a.info()));

  const dist = fileURLToPath(new URL("../../web/dist", import.meta.url));
  if (existsSync(dist)) app.register(fastifyStatic, { root: dist });

  // Browsers can reach localhost from any site, so only accept our own pages.
  const origins = new Set([port, 5173].flatMap((p) => [`http://localhost:${p}`, `http://127.0.0.1:${p}`]));
  const wss = new WebSocketServer({
    server: app.server,
    path: "/ws",
    verifyClient: ({ origin }: { origin: string }) => origins.has(origin),
  });
  wss.on("error", () => {}); // listen errors are reported by app.listen below

  wss.on("connection", (ws, req) => {
    const id = new URL(req.url!, "http://localhost").searchParams.get("agent") ?? "";
    const agent = agents.get(id);
    if (!agent) return ws.close(1008, "unknown agent");
    const unsubscribe = agent.subscribe((d) => ws.send(d));
    ws.on("message", (raw) => {
      try {
        const msg = JSON.parse(raw.toString());
        if (msg.type === "input") agent.write(String(msg.data));
        if (msg.type === "resize") agent.resize(Number(msg.cols), Number(msg.rows));
      } catch { /* ignore malformed messages */ }
    });
    ws.on("close", unsubscribe);
  });

  try {
    await app.listen({ port, host: "127.0.0.1" });
  } catch (err) {
    for (const a of agents.values()) a.kill();
    throw err;
  }

  return async () => {
    for (const a of agents.values()) a.kill();
    for (const c of wss.clients) c.terminate();
    await app.close();
  };
}
