"use client";
import { useState } from "react";

const topics = ["An order I placed", "Custom or bulk order", "Returns", "Something else"];

export default function ContactForm() {
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  if (done)
    return (
      <div role="status">
        <h2 className="text-2xl font-semibold">Form checked.</h2>
        <p className="mt-3 text-mute">This is a sample store, so your message wasn&apos;t sent anywhere. On a live site it would reach the studio inbox.</p>
        <button type="button" className="btn btn-ghost mt-6" onClick={() => setDone(false)}>Write another</button>
      </div>
    );
  return (
    <form noValidate className="space-y-5" onSubmit={(e) => {
      e.preventDefault();
      const f = new FormData(e.currentTarget), v = (k: string) => f.get(k)?.toString().trim() ?? "";
      const bad: Record<string, string> = {};
      if (v("name").length < 2) bad.name = "Enter your name";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v("email"))) bad.email = "Enter an email address like name@example.com";
      if (v("msg").length < 10) bad.msg = "Write at least a sentence so we know how to help";
      setErrs(bad);
      const first = Object.keys(bad)[0];
      if (first) document.getElementById(`c-${first}`)?.focus(); else setDone(true);
    }}>
      <h2 className="text-2xl font-semibold">Send a message</h2>
      {([["name", "Your name", "name", "text"], ["email", "Email", "email", "email"]] as const).map(([k, l, ac, t]) => (
        <div key={k}>
          <label htmlFor={`c-${k}`} className="label">{l}</label>
          <input id={`c-${k}`} name={k} type={t} autoComplete={ac} className="field" aria-invalid={!!errs[k]} aria-describedby={errs[k] ? `c-${k}-e` : undefined} />
          {errs[k] && <p id={`c-${k}-e`} className="err">{errs[k]}</p>}
        </div>
      ))}
      <div>
        <label htmlFor="c-topic" className="label">What&apos;s it about?</label>
        <select id="c-topic" name="topic" className="field">{topics.map((t) => <option key={t}>{t}</option>)}</select>
      </div>
      <div>
        <label htmlFor="c-order" className="label">Order number <span className="text-mute font-normal">(optional)</span></label>
        <input id="c-order" name="order" className="field" placeholder="JNG-123456" />
      </div>
      <div>
        <label htmlFor="c-msg" className="label">Message</label>
        <textarea id="c-msg" name="msg" className="field" rows={5} aria-invalid={!!errs.msg} aria-describedby={errs.msg ? "c-msg-e" : undefined} />
        {errs.msg && <p id="c-msg-e" className="err">{errs.msg}</p>}
      </div>
      <button className="btn w-full">Send message</button>
    </form>
  );
}
