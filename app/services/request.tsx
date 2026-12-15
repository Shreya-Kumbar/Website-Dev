"use client";
import { useState } from "react";
import { MessageCircle } from "lucide-react";
export default function Request({ phone }: { phone: string }) {
  const [issue, setIssue] = useState(""),
    [model, setModel] = useState(""),
    [note, setNote] = useState("");
  return (
    <form
      className="repair-form"
      onSubmit={(e) => {
        e.preventDefault();
        const text = [
          "Hello Dev Computer, I need help with a laptop.",
          model.trim() && "Model: " + model.trim(),
          "Issue: " + issue,
          note.trim(),
          "When can I visit for a repair estimate?",
        ]
          .filter(Boolean)
          .join("\n");
        window.location.href =
          "https://wa.me/" +
          phone.replace(/\D/g, "") +
          "?text=" +
          encodeURIComponent(text);
      }}
    >
      <h2>What’s wrong with your laptop?</h2>
      <label>
        Brand and model (optional)
        <input
          value={model}
          maxLength={90}
          onChange={(e) => setModel(e.target.value)}
          placeholder="e.g. Lenovo IdeaPad Slim 3"
        />
      </label>
      <label>
        Issue
        <select
          required
          value={issue}
          onChange={(e) => setIssue(e.target.value)}
        >
          <option value="">Select an issue</option>
          {[
            "Power or charging",
            "Screen or display",
            "Keyboard or touchpad",
            "Slow performance",
            "Overheating",
            "Software or startup",
            "Other",
          ].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </label>
      <label>
        Details (optional)
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={450}
          placeholder="What happens when you try to use it?"
        />
      </label>
      <button className="btn">
        <MessageCircle />
        Continue to WhatsApp
      </button>
      <small>
        Review and send your message in WhatsApp. The shop will confirm the
        visit.
      </small>
    </form>
  );
}
