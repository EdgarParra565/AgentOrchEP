import { resolve } from "node:path";
import { program } from "commander";
import { startServer } from "@orch/server";

program.name("orch").description("Local coding-agent orchestrator");

program
  .command("up")
  .description("Start the dashboard and one agent")
  .option("-p, --port <port>", "port", "7777")
  .option("-d, --dir <dir>", "project folder the agent works in", ".")
  .option("-c, --cmd <command>", "agent command", "claude")
  .action(async (o) => {
    const stop = await startServer({ port: Number(o.port), cwd: resolve(o.dir), command: o.cmd });
    console.log(`orch running at http://localhost:${o.port} (Ctrl+C to stop)`);
    for (const s of ["SIGINT", "SIGTERM"] as const) process.on(s, () => void stop().then(() => process.exit(0)));
  });

await program.parseAsync();
