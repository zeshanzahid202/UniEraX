// THE single UniEraX contact form.
//
// There is exactly ONE contact form on this entire website. Every
// "Contact", "Start a conversation" and "Talk to UniEraX" link — in the
// header drawer, the footer, the services, the products and every
// standalone page — routes to this one component (on the Contact page /
// the home Join & Contact view). Every submission is emailed directly
// to the founder's inbox (zeshanzahid202@gmail.com) AND saved in his
// admin panel under Messages (the inquiries table) — nowhere else.

import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { actionFields } from "./fields";
import type { Actions } from "../../server/src/actions";
import { api } from "./api";

const FIELDS = actionFields<typeof Actions>();

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const send = useMutation({
    mutationFn: async () =>
      await api.submitInquiry({
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
        website,
      }),
    onSuccess: () => {
      setDone(true);
      setError("");
    },
    onError: (e) => setError(e instanceof Error ? e.message : "Try again."),
  });

  function submit(ev: FormEvent) {
    ev.preventDefault();
    if (!name.trim()) return setError("Please enter your name.");
    if (!email.trim()) return setError("Please enter your email.");
    if (!message.trim()) return setError("Please write your message.");
    send.mutate();
  }

  if (done) {
    return (
      <div className="arctic-panel rounded-2xl p-6 text-center">
        <p className="font-display text-lg font-bold text-[#080a0f]">
          Message sent.
        </p>
        <p className="mt-2.5 text-[15.5px] leading-[1.7] text-[#131820]">
          Thank you — your message goes directly to founder Zeshan Zahid at{" "}
          <span className="font-bold text-[#080a0f]">zeshanzahid202@gmail.com</span>{" "}
          — nothing is shared or sold. Zeshan reads every message personally
          and replies to the email you gave.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="arctic-panel rounded-2xl p-6 sm:p-7" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="ct-name" className="mb-1.5 block text-xs font-bold tracking-wide text-[#334155] uppercase">
            Your name
          </label>
          <input
            id="ct-name"
            className="field"
            placeholder="Full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            {...FIELDS.submitInquiry.name}
          />
        </div>
        <div>
          <label htmlFor="ct-email" className="mb-1.5 block text-xs font-bold tracking-wide text-[#334155] uppercase">
            Email
          </label>
          <input
            id="ct-email"
            className="field"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            {...FIELDS.submitInquiry.email}
          />
        </div>
      </div>
      <div className="mt-4">
        <label htmlFor="ct-subject" className="mb-1.5 block text-xs font-bold tracking-wide text-[#334155] uppercase">
          Subject <span className="font-normal normal-case">(optional)</span>
        </label>
        <input
          id="ct-subject"
          className="field"
          placeholder="Project, partnership, product question…"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          {...FIELDS.submitInquiry.subject}
        />
      </div>
      <div className="mt-4">
        <div className="sr-only" aria-hidden="true">
          <label htmlFor="ct-website">Leave this field empty</label>
          <input
            id="ct-website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </div>
        <label htmlFor="ct-message" className="mb-1.5 block text-xs font-bold tracking-wide text-[#334155] uppercase">
          Message
        </label>
        <textarea
          id="ct-message"
          className="field"
          rows={4}
          placeholder="Tell us what you're building or what you need…"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          {...FIELDS.submitInquiry.message}
        />
      </div>
      {error ? (
        <p role="alert" className="mt-3 text-sm font-semibold text-[#b91c1c]">
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={send.isPending}
        className="btn-gold mt-5 w-full rounded-xl px-5 py-3 text-sm"
      >
        {send.isPending ? "Sending…" : "Send Message"}
      </button>
      <p className="arctic-muted mt-3 text-center">
        This is the one UniEraX contact form — your message goes directly to
        the founder at zeshanzahid202@gmail.com — nothing is shared or sold.
      </p>
    </form>
  );
}
