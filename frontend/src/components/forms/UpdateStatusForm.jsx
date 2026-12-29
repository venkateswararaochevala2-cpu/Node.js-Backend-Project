import React from "react";
export default function UpdateStatusForm({ busy, onSave }) {
  return (
    <form className="actions" onSubmit={onSave}>
      <label>
        New status
        <select name="status" required defaultValue="">
          <option value="" disabled>
            Choose status
          </option>
          {["Under review", "Documents needed", "Approved", "Rejected"].map((status) => (
            <option key={status}>{status}</option>
          ))}
        </select>
      </label>
      <button disabled={busy}>Update status</button>
      <small>Approved and rejected applications are closed permanently.</small>
    </form>
  );
}
