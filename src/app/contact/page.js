"use client";
import { useState } from "react";
import piContent from "../../data/pi-content.json";

const WEB3FORMS_ACCESS_KEY = "db77ff63-5503-405f-992d-6ec48d2b830e";

export default function Contact() {
  const { profile } = piContent;
  const recipientEmail = profile.contact.email;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [botcheck, setBotcheck] = useState(false);
  const [status, setStatus] = useState("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status === "submitting") return;

    if (botcheck) {
      setStatus("success");
      return;
    }

    setStatus("submitting");
    setErrorMessage("");

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          name: name.trim(),
          email: email.trim(),
          message: message.trim(),
          subject: `MVOS Lab Website Inquiry from ${name.trim()}`,
          from_name: "MVOS Lab Website",
          botcheck: false,
        }),
      });

      const data = await response.json().catch(() => ({}));
      const isSuccess = response.ok && data.success === true;

      if (!isSuccess) {
        throw new Error(
          data.message || "Unable to send your message right now."
        );
      }

      setStatus("success");
      setName("");
      setEmail("");
      setMessage("");
    } catch (err) {
      setStatus("error");
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Unable to send your message right now."
      );
    }
  };

  const mailtoFallback = `mailto:${recipientEmail}?subject=${encodeURIComponent(
    `MVOS Lab Website Inquiry${name.trim() ? ` from ${name.trim()}` : ""}`
  )}&body=${encodeURIComponent(
    `${message.trim()}${
      name.trim() || email.trim()
        ? `\n\n---\nFrom: ${name.trim()} (${email.trim()})`
        : ""
    }`
  )}`;

  return (
    <main className="min-h-screen bg-[#0c2340]">
      {/* Header Banner */}
      <section className="py-14 bg-gradient-to-r from-[#0c2340] via-[#003087] to-[#0033a0] text-white">
        <div className="container mx-auto px-6 max-w-4xl text-center">
          <p className="text-xs md:text-sm font-semibold uppercase tracking-[0.2em] text-[#ffd100] mb-2">
            Get in Touch
          </p>
          <h1 className="text-4xl md:text-5xl font-bold mb-3">Contact Us</h1>
          <p className="text-lg text-[#cbd3eb] max-w-2xl mx-auto">
            Interested in collaborating, joining the lab, or have a question?
            Reach out to us below.
          </p>
        </div>
      </section>
      <div className="w-full h-1 bg-[#ffd100]" aria-hidden="true" />

      {/* Contact Form & Info */}
      <section className="py-16 bg-gradient-to-b from-[#dde4f2] to-[#edf1f8]">
        <div className="container mx-auto px-6 max-w-5xl grid md:grid-cols-5 gap-8 items-start">
          <div className="md:col-span-3 bg-white rounded-2xl shadow-xl border-t-4 border-[#0033a0] ring-1 ring-[#0033a0]/10 p-8">
            <h2 className="text-2xl font-bold text-[#0c2340] mb-5">
              Send a Message
            </h2>

            {status === "success" ? (
              <div
                role="status"
                className="rounded-xl bg-emerald-50 border border-emerald-200 p-6 text-[#0c2340]"
              >
                <p className="font-bold text-emerald-800 text-lg mb-1">
                  Message sent!
                </p>
                <p className="text-sm text-[#334155] leading-relaxed">
                  Thank you for reaching out to the MVOS Lab. Your message has
                  been delivered to {recipientEmail}.
                </p>
                <button
                  type="button"
                  onClick={() => setStatus("idle")}
                  className="mt-4 inline-flex items-center px-4 py-2 rounded-lg bg-[#0033a0] text-white text-sm font-semibold hover:bg-[#003087] transition-colors"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form
                action="https://api.web3forms.com/submit"
                method="POST"
                onSubmit={handleSubmit}
                className="flex flex-col gap-4"
              >
                <input
                  type="hidden"
                  name="access_key"
                  value={WEB3FORMS_ACCESS_KEY}
                />
                <input
                  type="hidden"
                  name="from_name"
                  value="MVOS Lab Website"
                />
                {/* Hidden spam honeypot */}
                <input
                  type="checkbox"
                  name="botcheck"
                  checked={botcheck}
                  onChange={(e) => setBotcheck(e.target.checked)}
                  className="hidden"
                  tabIndex={-1}
                  aria-hidden="true"
                />
                <input
                  type="text"
                  name="name"
                  aria-label="Your Name"
                  placeholder="Your Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={status === "submitting"}
                  className="rounded-lg border border-[#cbd3eb] bg-[#f8fafc] px-4 py-3 text-[#0c2340] focus:outline-none focus:border-[#0033a0] focus:bg-white transition-colors disabled:opacity-60"
                  required
                />
                <input
                  type="email"
                  name="email"
                  aria-label="Your Email"
                  placeholder="Your Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={status === "submitting"}
                  className="rounded-lg border border-[#cbd3eb] bg-[#f8fafc] px-4 py-3 text-[#0c2340] focus:outline-none focus:border-[#0033a0] focus:bg-white transition-colors disabled:opacity-60"
                  required
                />
                <textarea
                  name="message"
                  aria-label="Your Message"
                  placeholder="Your Message"
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  disabled={status === "submitting"}
                  className="rounded-lg border border-[#cbd3eb] bg-[#f8fafc] px-4 py-3 text-[#0c2340] focus:outline-none focus:border-[#0033a0] focus:bg-white transition-colors disabled:opacity-60"
                  required
                />

                {status === "error" && (
                  <div
                    role="alert"
                    className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800"
                  >
                    <p className="font-semibold">{errorMessage}</p>
                    <p className="mt-1">
                      You can also{" "}
                      <a
                        href={mailtoFallback}
                        className="underline font-semibold text-[#0033a0] hover:text-[#003087]"
                      >
                        open your email client to send directly to{" "}
                        {recipientEmail}
                      </a>
                      .
                    </p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={status === "submitting"}
                  className="bg-[#0033a0] text-white font-semibold rounded-lg px-6 py-3 mt-2 hover:bg-[#003087] transition-colors shadow disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {status === "submitting" ? "Sending..." : "Send Message"}
                </button>
              </form>
            )}
          </div>

          <div className="md:col-span-2 bg-gradient-to-b from-[#0c2340] to-[#003087] text-white rounded-2xl shadow-xl border-t-4 border-[#ffd100] p-8 flex flex-col gap-4">
            <h2 className="text-2xl font-bold text-white">
              Lab Contact Information
            </h2>
            <div className="space-y-3 text-[#e2e8f0] text-sm md:text-base">
              <div>
                <strong className="text-[#ffd100] block text-xs uppercase tracking-wider mb-0.5">
                  Email
                </strong>
                <a
                  href={`mailto:${recipientEmail}`}
                  className="hover:text-[#ffd100] underline decoration-white/30 underline-offset-2 transition-colors"
                >
                  {recipientEmail}
                </a>
              </div>
              <div>
                <strong className="text-[#ffd100] block text-xs uppercase tracking-wider mb-0.5">
                  Office
                </strong>
                {profile.contact.office}
              </div>
              <div>
                <strong className="text-[#ffd100] block text-xs uppercase tracking-wider mb-0.5">
                  Address
                </strong>
                {profile.contact.address}
              </div>
              <div>
                <strong className="text-[#ffd100] block text-xs uppercase tracking-wider mb-0.5">
                  Phone
                </strong>
                {profile.contact.phone}
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
