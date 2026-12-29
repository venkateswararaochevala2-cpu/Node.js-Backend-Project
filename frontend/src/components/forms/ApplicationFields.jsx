import React from "react";
export default function ApplicationFields() {
  return (
    <>
      <label>
        Loan type
        <select name="loanType">
          {["Personal", "Home", "Education", "Business", "Vehicle"].map((type) => (
            <option key={type}>{type}</option>
          ))}
        </select>
      </label>
      <label>
        Phone number
        <input
          name="phone"
          inputMode="numeric"
          pattern="[0-9]{10}"
          placeholder="10 digits"
          required
        />
      </label>
      <label>
        Loan amount (₹)
        <input type="number" min="1" required name="amount" />
      </label>
      <label>
        Monthly income (₹)
        <input type="number" min="0" required name="monthlyIncome" />
      </label>
      <label className="wide">
        Purpose
        <textarea name="purpose" required maxLength="400" rows="3" />
      </label>
    </>
  );
}
