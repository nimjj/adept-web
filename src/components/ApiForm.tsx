"use client";

import { useState, type FormEvent, type ReactNode } from "react";

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "ok"; msg: string } | { kind: "error"; msg: string };

/**
 * Wraps a server-rendered form: native validation, then POST (multipart, so résumés work)
 * to /api/contact. A hidden honeypot field and the page path travel with the payload.
 */
export default function ApiForm({ children, className, endpoint = "/api/contact", ...rest }: { children: ReactNode; className?: string; endpoint?: string; "aria-label"?: string }) {
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.reportValidity()) return;
    setStatus({ kind: "sending" });
    try {
      const data = new FormData(form);
      data.set("_page", window.location.pathname);
      const res = await fetch(endpoint, { method: "POST", body: data });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Something went wrong. Please try again.");
      form.reset();
      setStatus({ kind: "ok", msg: json.message || "Thank you for your message. It has been sent." });
    } catch (err) {
      setStatus({ kind: "error", msg: err instanceof Error && !(err instanceof TypeError) ? err.message : "Sorry, we could not send your message. Please check your connection and try again." });
    }
  }

  return (
    <form className={className} onSubmit={onSubmit} noValidate={false} {...rest}>
      {children}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Leave this empty
          <input type="text" name="_hp" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div role="status" aria-live="polite" className={status.kind === "idle" ? "hidden" : "mt-4 rounded-lg border px-4 py-3 text-[14px] leading-[1.5]"} style={status.kind === "error" ? { borderColor: "#dc3232", color: "#b32d2d" } : status.kind === "ok" ? { borderColor: "#46b450", color: "#2a6b32" } : { borderColor: "#ccc", color: "#555" }}>
        {status.kind === "sending" && "Sending…"}
        {(status.kind === "ok" || status.kind === "error") && status.msg}
      </div>
    </form>
  );
}
