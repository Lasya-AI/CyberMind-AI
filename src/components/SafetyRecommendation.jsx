import React, { useState } from "react";
import { ShieldCheck, CheckSquare } from "lucide-react";
import Button from "./Button.jsx";
import Modal from "./Modal.jsx";

const SAFETY_CHECKLIST = [
  "Never share OTPs, PINs, or passwords with anyone, including people claiming to be bank staff.",
  "Verify unexpected messages by contacting the organization through its official app or number.",
  "Avoid clicking shortened or unfamiliar links sent over SMS, email, or chat.",
  "Check the sender's actual email address or number, not just the display name.",
  "When in doubt, wait 24 hours and verify before acting — urgency is a common scam tactic.",
  "Report suspicious messages to your bank, employer, or the relevant cybercrime portal.",
];

export default function SafetyRecommendation({ headline, actions = [] }) {
  const [checklistOpen, setChecklistOpen] = useState(false);

  return (
    <div className="glass-card rounded-2xl border border-line p-6">
      <div className="mb-4 flex items-center gap-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-safe/15 text-safe">
          <ShieldCheck size={17} aria-hidden="true" />
        </span>
        <h3 className="font-display text-base font-semibold text-ink">
          Recommended Safety Actions
        </h3>
      </div>

      {headline && <p className="mb-4 text-sm font-medium text-ink">{headline}</p>}

      <ul className="space-y-2.5">
        {actions.map((action) => (
          <li key={action} className="flex items-start gap-2.5 text-sm text-ink-dim leading-relaxed">
            <CheckSquare size={15} className="mt-0.5 shrink-0 text-signal-bright" aria-hidden="true" />
            <span>{action}</span>
          </li>
        ))}
      </ul>

      <Button
        variant="ghost"
        size="sm"
        className="mt-5"
        onClick={() => setChecklistOpen(true)}
      >
        View Safety Checklist
      </Button>

      <Modal open={checklistOpen} onClose={() => setChecklistOpen(false)} title="Safety Checklist">
        <ul className="space-y-3">
          {SAFETY_CHECKLIST.map((item) => (
            <li key={item} className="flex items-start gap-2.5">
              <CheckSquare size={15} className="mt-0.5 shrink-0 text-signal-bright" aria-hidden="true" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </Modal>
    </div>
  );
}
