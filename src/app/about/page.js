"use client";
import aboutContent from "../../data/about-content.json";
import Link from "next/link";
import Image from "next/image";

export default function About() {
  const { hero, mission, facilities, impact, opportunities } = aboutContent;
  return (
    <main className="min-h-screen bg-[#0c2340]">
      {/* Hero Section */}
      <section className="relative h-[38vh] min-h-[260px] flex items-center justify-center overflow-hidden">
        <Image
          src={hero.backgroundImage}
          alt={hero.subtitle}
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0c2340]/85 via-[#003087]/65 to-[#0c2340]/75" />
        <div className="relative z-10 text-center text-white px-4 max-w-4xl mx-auto">
          <p className="text-xs md:text-sm font-semibold uppercase tracking-[0.2em] text-[#ffd100] mb-3">
            MVOS Lab &bull; South Dakota State University
          </p>
          <h1 className="text-4xl md:text-5xl font-bold mb-4 drop-shadow-lg">
            {hero.title}
          </h1>
          <p className="text-lg md:text-xl text-[#e2e8f0] max-w-2xl mx-auto font-medium">
            {hero.subtitle}
          </p>
        </div>
      </section>
      <div className="w-full h-1 bg-[#ffd100]" aria-hidden="true" />

      {/* Mission Section */}
      <section className="py-16 bg-gradient-to-b from-[#dde4f2] to-[#edf1f8]">
        <div className="container mx-auto px-6 max-w-4xl">
          <div className="bg-white rounded-2xl shadow-xl border-t-4 border-[#0033a0] ring-1 ring-[#0033a0]/10 p-8 md:p-10 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#003087] mb-2">
              Who We Are
            </p>
            <h2 className="text-3xl font-bold text-[#0c2340]">{mission.title}</h2>
            <div className="w-14 h-1 bg-[#ffd100] mx-auto my-4 rounded-full" aria-hidden="true" />
            <p className="text-lg text-[#334155] leading-relaxed">{mission.content}</p>
          </div>
        </div>
      </section>

      {/* Facilities Section */}
      <section className="py-16 bg-gradient-to-b from-[#0c2340] to-[#003087] border-t-4 border-[#ffd100]">
        <div className="container mx-auto px-6 max-w-5xl">
          <div className="text-center mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ffd100] mb-2">
              Infrastructure
            </p>
            <h2 className="text-3xl font-bold text-white">Facilities &amp; Equipment</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-white rounded-2xl shadow-xl p-7 flex flex-col border-t-4 border-[#ffd100]">
              <h3 className="text-xl font-bold text-[#0c2340] mb-4">
                {facilities.laboratory.title}
              </h3>
              <ul className="space-y-2.5 text-[#334155] text-base">
                {facilities.laboratory.items.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="mt-2 h-2 w-2 rounded-full bg-[#0033a0] shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-white rounded-2xl shadow-xl p-7 flex flex-col border-t-4 border-[#ffd100]">
              <h3 className="text-xl font-bold text-[#0c2340] mb-4">
                {facilities.field.title}
              </h3>
              <ul className="space-y-2.5 text-[#334155] text-base">
                {facilities.field.items.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="mt-2 h-2 w-2 rounded-full bg-[#0033a0] shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Impact & Opportunities */}
      <section className="py-16 bg-gradient-to-b from-[#dde4f2] to-[#edf1f8]">
        <div className="container mx-auto px-6 max-w-5xl grid md:grid-cols-2 gap-8">
          <div className="bg-[#0c2340] text-white p-8 rounded-2xl shadow-xl flex flex-col border-t-4 border-[#ffd100]">
            <h3 className="text-2xl font-bold mb-4 text-white">{impact.title}</h3>
            <ul className="space-y-3 text-base text-[#e2e8f0]">
              {impact.items.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="mt-2 h-2 w-2 rounded-full bg-[#ffd100] shrink-0" />
                  <span>
                    <strong className="text-[#ffd100]">{item.title}:</strong>{" "}
                    {item.description}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-white p-8 rounded-2xl shadow-xl flex flex-col border-t-4 border-[#0033a0] ring-1 ring-[#0033a0]/10">
            <h3 className="text-2xl font-bold text-[#0c2340] mb-4">
              {opportunities.title}
            </h3>
            <ul className="space-y-3 text-[#334155] text-base">
              {opportunities.items.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="mt-2 h-2 w-2 rounded-full bg-[#0033a0] shrink-0" />
                  <span>
                    <strong className="text-[#0c2340]">{item.title}:</strong>{" "}
                    {item.description}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Contact Us Call-to-Action */}
        <div className="container mx-auto px-6 max-w-3xl text-center mt-14">
          <div className="bg-gradient-to-r from-[#0c2340] to-[#0033a0] rounded-2xl shadow-xl p-8 md:p-10 flex flex-col items-center border-t-4 border-[#ffd100]">
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">
              Interested in working with us?
            </h2>
            <p className="text-[#cbd3eb] mb-6 max-w-xl">
              Contact us to learn more about our research, collaboration
              opportunities, or joining the MVOS Lab.
            </p>
            <Link
              href="/contact"
              className="bg-[#ffd100] text-[#0c2340] font-bold px-7 py-3 rounded-lg shadow hover:bg-[#f1c400] transition-colors"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
