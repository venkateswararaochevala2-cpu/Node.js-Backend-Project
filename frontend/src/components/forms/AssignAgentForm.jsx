import React from "react";
export default function AssignAgentForm({ agents, currentAgentId, busy, onSave }) {
  if (agents.length === 0) return <p>Add an agent first, then reopen this application.</p>;
  return (
    <form className="actions" onSubmit={onSave}>
      <label>
        Assign to
        <select required name="agentId" defaultValue="">
          <option value="" disabled>
            Choose an agent
          </option>
          {agents.map((agent) => (
            <option key={agent._id} value={agent._id} disabled={agent._id === currentAgentId}>
              {agent.name} ({agent.email})
            </option>
          ))}
        </select>
      </label>
      <button disabled={busy}>Assign agent</button>
    </form>
  );
}
