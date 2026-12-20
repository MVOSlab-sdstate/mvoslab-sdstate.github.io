"use client";
import piContent from "../../data/pi-content.json";

export default function Contact() {
  const { profile } = piContent;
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
            <form className="flex flex-col gap-4">
              <input
                type="text"
                placeholder="Your Name"
                className="rounded-lg border border-[#cbd3eb] bg-[#f8fafc] px-4 py-3 text-[#0c2340] focus:outline-none focus:border-[#0033a0] focus:bg-white transition-colors"
                required
              />
              <input
                type="email"
                placeholder="Your Email"
                className="rounded-lg border border-[#cbd3eb] bg-[#f8fafc] px-4 py-3 text-[#0c2340] focus:outline-none focus:border-[#0033a0] focus:bg-white transition-colors"
                required
              />
              <textarea
                placeholder="Your Message"
                rows={5}
                className="rounded-lg border border-[#cbd3eb] bg-[#f8fafc] px-4 py-3 text-[#0c2340] focus:outline-none focus:border-[#0033a0] focus:bg-white transition-colors"
                required
              />
              <button
                type="submit"
                className="bg-[#0033a0] text-white font-semibold rounded-lg px-6 py-3 mt-2 hover:bg-[#003087] transition-colors shadow"
              >
                Send Message
              </button>
            </form>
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
                {profile.contact.email}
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
