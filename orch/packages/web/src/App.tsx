import { useEffect, useState } from "react";
import { TerminalPane } from "./TerminalPane";

interface AgentInfo { id: string; command: string; cwd: string; status: string }

export function App() {
  const [agents, setAgents] = useState<AgentInfo[]>([]);
  const [selected, setSelected] = useState<string>();

  useEffect(() => {
    const load = () =>
      fetch("/api/agents").then((r) => r.json()).then(setAgents).catch(() => setAgents([]));
    load();
    const t = setInterval(load, 2000);
    return () => clearInterval(t);
  }, []);

  return (
    <main>
      <h1>orch</h1>
      <table>
        <thead><tr><th>Agent</th><th>Command</th><th>Folder</th><th>Status</th></tr></thead>
        <tbody>
          {agents.map((a) => (
            <tr key={a.id} className={a.id === selected ? "selected" : ""}>
              <td><button onClick={() => setSelected(a.id)}>{a.id}</button></td>
              <td>{a.command}</td><td>{a.cwd}</td><td>{a.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {!agents.length && <p>No agents. Is the server running?</p>}
      {selected && <TerminalPane key={selected} agentId={selected} />}
    </main>
  );
}
