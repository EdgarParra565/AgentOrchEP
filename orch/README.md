# orch

Local dashboard for running coding agents (Claude Code, Codex).

Needs Node 20+ and pnpm. On Linux, `node-pty` also needs python3, make and g++.

```bash
pnpm install
pnpm build
pnpm orch up --dir /path/to/project              # runs `claude`
pnpm orch up --dir /path/to/project --cmd codex
pnpm orch up --cmd bash                          # try it without an agent
pnpm orch up --cmd powershell                    # same, on Windows
```

Open http://localhost:7777 and click the agent.

Development with hot reload: `pnpm dev`, then http://localhost:5173.
Set `ORCH_CMD` and `ORCH_CWD` to change the agent command and folder.

## Packages
- `server`: agent PTYs, API, WebSocket
- `web`: React dashboard
- `cli`: the `orch` command

## Milestones
- [x] 1. One agent streamed to the browser
- [ ] 2. Multiple agents, one git worktree each
- [ ] 3. Live status through hooks
- [ ] 4. Codex status
- [ ] 5. Notifications, diffs, merge button
