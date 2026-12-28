"use client";
import React, { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import piContent from "../../data/pi-content.json";
import {
  PhoneIcon,
  EnvelopeIcon,
  MapPinIcon,
  AcademicCapIcon,
  ArrowTopRightOnSquareIcon,
  BuildingLibraryIcon,
  BriefcaseIcon,
  TrophyIcon,
  BookOpenIcon,
  SparklesIcon,
} from "@heroicons/react/24/outline";

const TABS = [
  { id: "about", label: "About" },
  { id: "publications", label: "Publications" },
  { id: "activities", label: "Professional Activities" },
];

export default function PI() {
  const { hero, profile } = piContent;
  const [activeTab, setActiveTab] = useState("about");
  const tabRefs = useRef([]);

  const handleTabKeyDown = (e, index) => {
    let nextIndex = null;
    if (e.key === "ArrowRight") {
      nextIndex = (index + 1) % TABS.length;
    } else if (e.key === "ArrowLeft") {
      nextIndex = (index - 1 + TABS.length) % TABS.length;
    } else if (e.key === "Home") {
      nextIndex = 0;
    } else if (e.key === "End") {
      nextIndex = TABS.length - 1;
    }
    if (nextIndex !== null) {
      e.preventDefault();
      setActiveTab(TABS[nextIndex].id);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <main className="min-h-screen bg-[#0c2340]">
      {/* Hero Section */}
      <section className="relative h-[34vh] min-h-[240px] flex items-center justify-center overflow-hidden">
        <Image
          src={hero.backgroundImage}
          alt={hero.title}
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0c2340]/88 via-[#003087]/70 to-[#0c2340]/80" />
        <div className="relative z-10 text-center text-white px-4 max-w-4xl mx-auto">
          <p className="text-xs md:text-sm font-semibold uppercase tracking-[0.2em] text-[#ffd100] mb-2.5">
            Lab Leadership
          </p>
          <h1 className="text-4xl md:text-5xl font-bold mb-3 drop-shadow-lg">
            {hero.title}
          </h1>
          <p className="text-base md:text-lg text-[#e2e8f0] max-w-2xl mx-auto font-medium">
            {hero.subtitle}
          </p>
        </div>
      </section>
      <div className="w-full h-1 bg-[#ffd100]" aria-hidden="true" />

      {/* Two-Column Executive Faculty Profile */}
      <section className="py-12 md:py-16 bg-gradient-to-b from-[#dde4f2] to-[#edf1f8]">
        <div className="container mx-auto px-4 sm:px-6 max-w-6xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Sticky Left Faculty Rail */}
            <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-gradient-to-b from-[#0c2340] via-[#002868] to-[#0c2340] text-white rounded-2xl shadow-xl border-t-4 border-[#ffd100] p-6 md:p-7">
              {/* Portrait & Name */}
              <div className="flex flex-col items-center text-center pb-6 border-b border-white/15">
                <div className="relative w-36 h-36 rounded-full overflow-hidden ring-4 ring-[#ffd100] shadow-lg mb-4">
                  <Image
                    src={profile.image}
                    alt={profile.name}
                    fill
                    className="object-cover"
                    priority
                  />
                </div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#ffd100] mb-1">
                  Dr.
                </p>
                <h2 className="text-2xl font-bold text-white leading-tight">
                  {profile.name.replace(/,\s*Ph\.D\.$/, "")}
                </h2>
                <p className="text-xs font-medium text-[#cbd5e1] mt-1">
                  Ph.D., Biological &amp; Agricultural Engineering
                </p>

                {/* ORCID Badge */}
                {profile.orcid && (
                  <a
                    href={profile.orcidUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-mono text-white transition-colors"
                  >
                    <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#a6ce39] text-[#0c2340] font-sans font-extrabold text-[10px] leading-none">
                      iD
                    </span>
                    <span>{profile.orcid}</span>
                    <ArrowTopRightOnSquareIcon className="w-3.5 h-3.5 text-[#ffd100]" />
                  </a>
                )}
              </div>

              {/* Role & Department */}
              <div className="py-5 border-b border-white/15 flex items-start gap-3">
                <BuildingLibraryIcon className="w-5 h-5 text-[#ffd100] shrink-0 mt-0.5" />
                <div className="text-sm leading-snug">
                  <p className="font-bold text-white">{profile.shortTitle}</p>
                  <p className="text-[#cbd5e1] text-xs mt-1">
                    {profile.department}
                  </p>
                  <p className="text-[#94a3b8] text-xs mt-0.5">
                    {profile.institution}
                  </p>
                </div>
              </div>

              {/* Direct Contact */}
              <div className="py-5 border-b border-white/15 space-y-3 text-xs sm:text-sm">
                <div className="flex items-center gap-3 text-[#e2e8f0]">
                  <PhoneIcon className="w-4 h-4 text-[#ffd100] shrink-0" />
                  <a
                    href={`tel:${profile.contact.phone.replace(/[^0-9+]/g, "")}`}
                    className="hover:text-[#ffd100] transition-colors"
                  >
                    {profile.contact.phone}
                  </a>
                </div>
                <div className="flex items-center gap-3 text-[#e2e8f0]">
                  <EnvelopeIcon className="w-4 h-4 text-[#ffd100] shrink-0" />
                  <a
                    href={`mailto:${profile.contact.email}`}
                    className="hover:text-[#ffd100] transition-colors break-all underline underline-offset-2"
                  >
                    {profile.contact.email}
                  </a>
                </div>
                <div className="flex items-start gap-3 text-[#cbd5e1]">
                  <MapPinIcon className="w-4 h-4 text-[#ffd100] shrink-0 mt-0.5" />
                  <span className="leading-relaxed">
                    {profile.contact.office}
                    <br />
                    {profile.contact.address}
                  </span>
                </div>
              </div>

              {/* External Academic Profiles */}
              <div className="py-5 border-b border-white/15 space-y-2.5">
                {profile.directoryUrl && (
                  <a
                    href={profile.directoryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-white/8 hover:bg-white/15 text-xs sm:text-sm text-[#e2e8f0] hover:text-white transition-colors"
                  >
                    <span className="flex items-center gap-2.5">
                      <AcademicCapIcon className="w-4 h-4 text-[#ffd100]" />
                      <span>SDSU Faculty Directory</span>
                    </span>
                    <ArrowTopRightOnSquareIcon className="w-3.5 h-3.5 text-[#ffd100]" />
                  </a>
                )}
                {profile.socialLinks.map((link, idx) => (
                  <a
                    key={idx}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-white/8 hover:bg-white/15 text-xs sm:text-sm text-[#e2e8f0] hover:text-white transition-colors"
                  >
                    <span className="flex items-center gap-2.5">
                      <Image
                        src={link.icon}
                        alt={link.name}
                        width={18}
                        height={18}
                        className="rounded-sm bg-white p-0.5 object-contain"
                      />
                      <span>{link.name}</span>
                    </span>
                    <ArrowTopRightOnSquareIcon className="w-3.5 h-3.5 text-[#ffd100]" />
                  </a>
                ))}
              </div>

              {/* Join the Lab CTA */}
              <div className="pt-5">
                <Link
                  href="/join"
                  className="w-full inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-[#ffd100] text-[#0c2340] text-sm font-bold hover:bg-[#f1c400] transition-colors shadow"
                >
                  Prospective Students &rarr;
                </Link>
              </div>
            </aside>

            {/* Right Main Content Column */}
            <div className="lg:col-span-8 space-y-6">
              {/* Sub-Navigation Tabs */}
              <div
                className="flex flex-wrap gap-2 border-b border-[#cbd5e1] pb-3"
                role="tablist"
                aria-label="Principal Investigator profile sections"
              >
                {TABS.map((t, index) => {
                  const active = activeTab === t.id;
                  return (
                    <button
                      key={t.id}
                      id={`pi-tab-${t.id}`}
                      ref={(el) => {
                        tabRefs.current[index] = el;
                      }}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-controls={`pi-panel-${t.id}`}
                      tabIndex={active ? 0 : -1}
                      onClick={() => setActiveTab(t.id)}
                      onKeyDown={(e) => handleTabKeyDown(e, index)}
                      className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors ${
                        active
                          ? "bg-[#0033a0] text-white shadow-sm"
                          : "bg-white text-[#475569] hover:text-[#0c2340] ring-1 ring-[#0033a0]/15"
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>

              {/* TAB 1: ABOUT */}
              {activeTab === "about" && (
                <div
                  id="pi-panel-about"
                  role="tabpanel"
                  aria-labelledby="pi-tab-about"
                  className="space-y-6"
                >
                  {/* Bio Card */}
                  <div className="bg-white rounded-2xl shadow-md ring-1 ring-[#0033a0]/10 p-6 md:p-8 border-t-4 border-[#0033a0]">
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#0033a0] mb-3">
                      Biography
                    </p>
                    <div className="space-y-4 text-[#334155] text-sm md:text-base leading-relaxed">
                      {profile.bioParagraphs.map((para, i) => (
                        <p key={i}>{para}</p>
                      ))}
                    </div>
                  </div>

                  {/* Position & Department */}
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="bg-white rounded-2xl shadow-sm ring-1 ring-[#0033a0]/10 p-5">
                      <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#0033a0] mb-1.5">
                        Position
                      </p>
                      <p className="text-sm font-semibold text-[#0c2340]">
                        {profile.title}
                      </p>
                    </div>
                    <div className="bg-white rounded-2xl shadow-sm ring-1 ring-[#0033a0]/10 p-5">
                      <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#0033a0] mb-1.5">
                        Department
                      </p>
                      <p className="text-sm font-semibold text-[#0c2340]">
                        {profile.department}
                      </p>
                    </div>
                  </div>

                  {/* Fields of Research */}
                  <div className="bg-white rounded-2xl shadow-md ring-1 ring-[#0033a0]/10 p-6 md:p-7">
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#0033a0] mb-3">
                      Fields of Research
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {profile.researchInterests.map((interest, idx) => (
                        <span
                          key={idx}
                          className="px-3.5 py-1.5 rounded-full bg-[#edf1f8] text-[#0c2340] ring-1 ring-[#0033a0]/15 text-xs sm:text-sm font-medium"
                        >
                          {interest}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Academic Appointments */}
                  <div className="bg-white rounded-2xl shadow-md ring-1 ring-[#0033a0]/10 p-6 md:p-7">
                    <div className="flex items-center gap-2 mb-4">
                      <BriefcaseIcon className="w-5 h-5 text-[#0033a0]" />
                      <h3 className="text-lg font-bold text-[#0c2340]">
                        Academic &amp; Professional Appointments
                      </h3>
                    </div>
                    <ul className="space-y-4">
                      {profile.experience.map((exp, idx) => (
                        <li
                          key={idx}
                          className="pl-4 border-l-2 border-[#0033a0]/30"
                        >
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <span className="font-bold text-[#0c2340] text-sm md:text-base">
                              {exp.position}
                            </span>
                            <span className="text-xs font-semibold text-[#0033a0] bg-[#edf1f8] px-2.5 py-0.5 rounded-full">
                              {exp.period}
                            </span>
                          </div>
                          <p className="text-sm text-[#475569] mt-0.5">
                            {exp.institution}
                          </p>
                          {exp.note && (
                            <p className="text-xs text-[#64748b] mt-0.5">
                              {exp.note}
                            </p>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Education */}
                  <div className="bg-white rounded-2xl shadow-md ring-1 ring-[#0033a0]/10 p-6 md:p-7">
                    <div className="flex items-center gap-2 mb-4">
                      <AcademicCapIcon className="w-5 h-5 text-[#0033a0]" />
                      <h3 className="text-lg font-bold text-[#0c2340]">
                        Education
                      </h3>
                    </div>
                    <ul className="space-y-4">
                      {profile.education.map((edu, idx) => (
                        <li
                          key={idx}
                          className="pl-4 border-l-2 border-[#ffd100]"
                        >
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <span className="font-bold text-[#0c2340] text-sm md:text-base">
                              {edu.degree}
                            </span>
                            <span className="text-xs font-bold text-[#0c2340] bg-[#ffd100]/30 px-2.5 py-0.5 rounded-full">
                              {edu.year}
                            </span>
                          </div>
                          <p className="text-sm text-[#475569] mt-0.5">
                            {edu.institution}
                          </p>
                          {edu.detail && (
                            <p className="text-xs text-[#64748b] mt-1 leading-relaxed">
                              {edu.detail}
                            </p>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {/* TAB 2: PUBLICATIONS */}
              {activeTab === "publications" && (
                <div
                  id="pi-panel-publications"
                  role="tabpanel"
                  aria-labelledby="pi-tab-publications"
                  className="space-y-6"
                >
                  <div className="bg-white rounded-2xl shadow-md ring-1 ring-[#0033a0]/10 p-6 md:p-8 border-t-4 border-[#0033a0]">
                    <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#0033a0] mb-1">
                          Selected Peer-Reviewed Works
                        </p>
                        <h3 className="text-xl font-bold text-[#0c2340]">
                          Recent Journal Articles &amp; Edited Volumes
                        </h3>
                      </div>
                      <Link
                        href="/news"
                        className="inline-flex items-center px-4 py-2 rounded-lg bg-[#0033a0] text-white text-xs sm:text-sm font-semibold hover:bg-[#003087] transition-colors"
                      >
                        Full Searchable Archive &amp; BibTeX &rarr;
                      </Link>
                    </div>

                    <ol className="space-y-4">
                      {profile.selectedPublications.map((pub, idx) => (
                        <li
                          key={idx}
                          className="p-4 rounded-xl bg-[#f8fafc] border border-[#dde4f2]"
                        >
                          <div className="flex items-center gap-2 mb-1.5">
                            <span className="px-2.5 py-0.5 rounded-full bg-[#0c2340] text-[#ffd100] text-xs font-bold">
                              {pub.year}
                            </span>
                            <span className="text-xs font-semibold text-[#0033a0]">
                              {pub.venue}
                            </span>
                          </div>
                          <p className="text-sm text-[#334155] leading-relaxed">
                            {pub.citation}
                          </p>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              )}

              {/* TAB 3: PROFESSIONAL ACTIVITIES */}
              {activeTab === "activities" && (
                <div
                  id="pi-panel-activities"
                  role="tabpanel"
                  aria-labelledby="pi-tab-activities"
                  className="space-y-6"
                >
                  {/* Editorial & Conference Leadership */}
                  <div className="bg-white rounded-2xl shadow-md ring-1 ring-[#0033a0]/10 p-6 md:p-7 border-t-4 border-[#0033a0]">
                    <div className="flex items-center gap-2 mb-4">
                      <BookOpenIcon className="w-5 h-5 text-[#0033a0]" />
                      <h3 className="text-lg font-bold text-[#0c2340]">
                        Editorial &amp; Conference Leadership
                      </h3>
                    </div>
                    <ul className="space-y-2.5 text-sm text-[#334155]">
                      {profile.professionalActivities.editorialAndConferences.map(
                        (item, idx) => (
                          <li key={idx} className="flex items-start gap-2.5">
                            <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#0033a0] shrink-0" />
                            <span>{item}</span>
                          </li>
                        )
                      )}
                    </ul>
                  </div>

                  {/* Honors & Awards */}
                  <div className="bg-white rounded-2xl shadow-md ring-1 ring-[#0033a0]/10 p-6 md:p-7">
                    <div className="flex items-center gap-2 mb-4">
                      <TrophyIcon className="w-5 h-5 text-[#0033a0]" />
                      <h3 className="text-lg font-bold text-[#0c2340]">
                        Honors, Awards &amp; Fellowships
                      </h3>
                    </div>
                    <ul className="space-y-2.5 text-sm text-[#334155]">
                      {profile.professionalActivities.honorsAndAwards.map(
                        (item, idx) => (
                          <li key={idx} className="flex items-start gap-2.5">
                            <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#ffd100] ring-2 ring-[#0033a0]/25 shrink-0" />
                            <span>{item}</span>
                          </li>
                        )
                      )}
                    </ul>
                  </div>

                  {/* Teaching & Standards */}
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="bg-white rounded-2xl shadow-md ring-1 ring-[#0033a0]/10 p-6">
                      <div className="flex items-center gap-2 mb-3">
                        <SparklesIcon className="w-5 h-5 text-[#0033a0]" />
                        <h3 className="text-base font-bold text-[#0c2340]">
                          Standards &amp; Certifications
                        </h3>
                      </div>
                      <ul className="space-y-2 text-xs sm:text-sm text-[#334155]">
                        {profile.professionalActivities.standardsAndCertifications.map(
                          (item, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#0033a0] shrink-0" />
                              <span>{item}</span>
                            </li>
                          )
                        )}
                      </ul>
                    </div>

                    <div className="bg-white rounded-2xl shadow-md ring-1 ring-[#0033a0]/10 p-6 space-y-5">
                      <div>
                        <h3 className="text-base font-bold text-[#0c2340] mb-2.5">
                          Courses Taught at SDSU
                        </h3>
                        <ul className="space-y-2 text-xs sm:text-sm text-[#334155]">
                          {profile.professionalActivities.teaching.map(
                            (item, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#ffd100] ring-2 ring-[#0033a0]/25 shrink-0" />
                                <span>{item}</span>
                              </li>
                            )
                          )}
                        </ul>
                      </div>
                      <div className="pt-4 border-t border-[#dde4f2]">
                        <h3 className="text-base font-bold text-[#0c2340] mb-2.5">
                          Professional Memberships
                        </h3>
                        <ul className="space-y-2 text-xs sm:text-sm text-[#334155]">
                          {profile.professionalActivities.memberships.map(
                            (item, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#0033a0] shrink-0" />
                                <span>{item}</span>
                              </li>
                            )
                          )}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
