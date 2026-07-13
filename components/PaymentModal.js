"use client";

import { useState } from "react";

// Simulated payment step. No real payment processing happens — this authorizes
// a mock charge. Test card is pre-filled so the flow is easy to demo.
export default function PaymentModal({
  amount,
  mentorName,
  slotLabel,
  onCancel,
  onConfirm,
}) {
  const [card, setCard] = useState("4242 4242 4242 4242");
  const [exp, setExp] = useState("12 / 28");
  const [cvc, setCvc] = useState("123");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    // Simulate a processing delay for realism.
    await new Promise((r) => setTimeout(r, 700));
    await onConfirm();
  }

  return (
    <div className="modal-overlay" onClick={busy ? undefined : onCancel}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>Confirm & authorize</h2>
        <div className="sub">
          {mentorName} · {slotLabel}
        </div>

        <form onSubmit={submit}>
          <div className="field">
            <label>Card number</label>
            <input
              value={card}
              onChange={(e) => setCard(e.target.value)}
              inputMode="numeric"
            />
          </div>
          <div className="card-input-row">
            <div className="field" style={{ flex: 1 }}>
              <label>Expiry</label>
              <input value={exp} onChange={(e) => setExp(e.target.value)} />
            </div>
            <div className="field" style={{ width: 100 }}>
              <label>CVC</label>
              <input value={cvc} onChange={(e) => setCvc(e.target.value)} />
            </div>
          </div>

          <div className="summary-row total" style={{ marginBottom: 14 }}>
            <span>Authorize</span>
            <span>${amount}</span>
          </div>

          <div className="actions">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={onCancel}
              disabled={busy}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary btn-block"
              disabled={busy}
            >
              {busy ? "Authorizing…" : `Authorize $${amount}`}
            </button>
          </div>
          <p className="note">
            Simulated payment — no real card is charged. You&apos;re only charged
            when the mentor accepts.
          </p>
        </form>
      </div>
    </div>
  );
}
