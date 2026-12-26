"use client";
import peopleContent from "../../data/people-content.json";
import Image from "next/image";
import Link from "next/link";
import React, { useState } from "react";

function groupMembers(members) {
  const groups = {};
  members.forEach((m) => {
    const group = m.group || "Other";
    if (!groups[group]) groups[group] = [];
    groups[group].push(m);
  });
  return groups;
}

const groupOrder = ["Graduate", "Undergraduate", "Other"];
const groupLabels = {
  Graduate: "Graduate Students",
  Undergraduate: "Undergraduate Students",
  Other: "Other Members",
};

export default function People() {
  const { hero, staff, teamMembers, alumni } = peopleContent;
  const grouped = groupMembers(teamMembers);
  const [modalMember, setModalMember] = useState(null);
  const [modalAlum, setModalAlum] = useState(null);

  return (
    <main className="min-h-screen bg-[#0c2340]">
      {/* Hero Section */}
      <section className="relative h-[38vh] min-h-[260px] flex items-center justify-center overflow-hidden">
        <Image
          src={hero.backgroundImage}
          alt={hero.title}
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0c2340]/85 via-[#003087]/65 to-[#0c2340]/75" />
        <div className="relative z-10 text-center text-white px-4 max-w-4xl mx-auto">
          <p className="text-xs md:text-sm font-semibold uppercase tracking-[0.2em] text-[#ffd100] mb-3">
            MVOS Lab Members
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

      {/* Current Staff & Students */}
      <section className="py-16 bg-gradient-to-b from-[#dde4f2] to-[#edf1f8]">
        <div className="container mx-auto px-6 max-w-6xl space-y-14">
          {/* Join the Lab CTA Banner */}
          <div className="bg-gradient-to-r from-[#0c2340] via-[#003087] to-[#0c2340] rounded-2xl shadow-lg p-6 md:p-8 border-l-4 border-[#ffd100] flex flex-col md:flex-row md:items-center justify-between gap-4 text-white">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#ffd100] mb-1">
                Open Opportunities
              </p>
              <h2 className="text-xl md:text-2xl font-bold">
                Interested in Joining the MVOS Lab?
              </h2>
              <p className="text-sm text-[#e2e8f0] mt-1 max-w-2xl">
                We welcome motivated Ph.D., M.S., and SDSU undergraduate students passionate about AI, hyperspectral imaging, and agricultural robotics.
              </p>
            </div>
            <Link
              href="/join"
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#ffd100] text-[#0c2340] text-sm font-bold hover:bg-[#f1c400] transition-colors shadow shrink-0"
            >
              Join the Lab &rarr;
            </Link>
          </div>

          {staff && staff.length > 0 && (
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-[#0c2340] mb-8 border-b-4 border-[#ffd100] inline-block pb-1">
                Staffs
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {staff.map((member, idx) => (
                  <div
                    key={idx}
                    className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow flex flex-col items-center border-t-4 border-[#0033a0] ring-1 ring-[#0033a0]/10 overflow-hidden w-full max-w-xs mx-auto"
                  >
                    <div className="w-full">
                      <Image
                        src={member.image}
                        alt={member.name}
                        width={320}
                        height={200}
                        className="object-cover w-full h-[210px]"
                      />
                    </div>
                    <div className="flex-1 flex flex-col items-center w-full px-4 py-5">
                      <h3 className="text-lg font-bold text-[#0c2340] mb-3 text-center break-words leading-tight">
                        {member.name}
                      </h3>
                      <button
                        className="mt-auto px-5 py-1.5 rounded-lg bg-[#0033a0] text-white font-semibold hover:bg-[#003087] transition-colors text-sm"
                        onClick={() => setModalMember(member)}
                      >
                        Read More
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {groupOrder.map((group) =>
            grouped[group] && grouped[group].length > 0 ? (
              <div key={group}>
                <h2 className="text-2xl md:text-3xl font-bold text-[#0c2340] mb-8 border-b-4 border-[#ffd100] inline-block pb-1">
                  {groupLabels[group]}
                </h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
                  {grouped[group].map((member, idx) => (
                    <div
                      key={idx}
                      className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow flex flex-col items-center border-t-4 border-[#0033a0] ring-1 ring-[#0033a0]/10 overflow-hidden w-full max-w-xs mx-auto"
                    >
                      <div className="w-full">
                        <Image
                          src={member.image}
                          alt={member.name}
                          width={320}
                          height={200}
                          className="object-cover w-full h-[210px]"
                        />
                      </div>
                      <div className="flex-1 flex flex-col items-center w-full px-4 py-5">
                        <h3 className="text-lg font-bold text-[#0c2340] mb-2 text-center break-words leading-tight">
                          {member.name}
                        </h3>
                        <div className="flex gap-2 mb-4">
                          {member.socialLinks &&
                            member.socialLinks.map((link, i) => (
                              <a
                                key={i}
                                href={link.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                title={link.name}
                                className="hover:scale-110 transition-transform"
                              >
                                <Image
                                  src={link.icon}
                                  alt={link.name}
                                  width={22}
                                  height={22}
                                  className="inline-block"
                                />
                              </a>
                            ))}
                        </div>
                        <button
                          className="mt-auto px-5 py-1.5 rounded-lg bg-[#0033a0] text-white font-semibold hover:bg-[#003087] transition-colors text-sm"
                          onClick={() => setModalMember(member)}
                        >
                          Read More
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null
          )}
        </div>
      </section>

      {/* Modal for Member Details */}
      {modalMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c2340]/70 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl border-t-4 border-[#ffd100] max-w-lg w-full max-h-[90vh] flex flex-col overflow-hidden">
            <div className="flex justify-end px-4 pt-3 pb-1 shrink-0">
              <button
                className="text-2xl leading-none text-gray-400 hover:text-[#0c2340] font-bold px-1.5 py-0.5 rounded"
                onClick={() => setModalMember(null)}
                aria-label="Close"
              >
                &times;
              </button>
            </div>
            <div className="overflow-y-auto px-6 sm:px-8 pb-6 sm:pb-8">
              <div className="flex flex-col items-center mb-4 w-full">
                <div className="w-full mb-4">
                  <Image
                    src={modalMember.image}
                    alt={modalMember.name}
                    width={320}
                    height={200}
                    className="object-cover w-full h-[220px] rounded-xl"
                  />
                </div>
                <h3 className="text-2xl font-bold text-[#0c2340] mb-1 text-center break-words leading-tight">
                  {modalMember.name}
                </h3>
                <div className="flex gap-2 mt-1 mb-2">
                  {modalMember.socialLinks &&
                    modalMember.socialLinks.map((link, i) => (
                      <a
                        key={i}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={link.name}
                        className="hover:scale-110 transition-transform"
                      >
                        <Image
                          src={link.icon}
                          alt={link.name}
                          width={24}
                          height={24}
                          className="inline-block"
                        />
                      </a>
                    ))}
                </div>
              </div>
              <div className="text-[#334155] text-base leading-relaxed whitespace-pre-line text-center">
                {modalMember.description}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Alumni Band */}
      <section className="py-16 bg-gradient-to-b from-[#0c2340] to-[#003087] border-t-4 border-[#ffd100]">
        <div className="container mx-auto px-6 max-w-6xl">
          <div className="text-center mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ffd100] mb-2">
              Past Members
            </p>
            <h2 className="text-3xl font-bold text-white">Alumni</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {alumni.map((alum, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl shadow-xl flex flex-col items-center w-full max-w-xs mx-auto overflow-hidden border-t-4 border-[#ffd100]"
              >
                <div className="w-full">
                  <Image
                    src={alum.image}
                    alt={alum.name}
                    width={320}
                    height={200}
                    className="object-cover w-full h-[200px]"
                  />
                </div>
                <div className="flex-1 flex flex-col items-center w-full px-4 py-5">
                  <h3 className="text-lg font-bold text-[#0c2340] mb-3 text-center break-words leading-tight">
                    {alum.name}
                  </h3>
                  <button
                    className="mt-auto px-5 py-1.5 rounded-lg bg-[#0033a0] text-white font-semibold hover:bg-[#003087] transition-colors text-sm"
                    onClick={() => setModalAlum(alum)}
                  >
                    Read More
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {modalAlum && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c2340]/70 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl border-t-4 border-[#ffd100] max-w-lg w-full max-h-[90vh] flex flex-col overflow-hidden">
            <div className="flex justify-end px-4 pt-3 pb-1 shrink-0">
              <button
                className="text-2xl leading-none text-gray-400 hover:text-[#0c2340] font-bold px-1.5 py-0.5 rounded"
                onClick={() => setModalAlum(null)}
                aria-label="Close"
              >
                &times;
              </button>
            </div>
            <div className="overflow-y-auto px-6 sm:px-8 pb-6 sm:pb-8">
              <div className="flex flex-col items-center mb-4 w-full">
                <div className="w-full mb-4">
                  <Image
                    src={modalAlum.image}
                    alt={modalAlum.name}
                    width={320}
                    height={200}
                    className="object-cover w-full h-[220px] rounded-xl"
                  />
                </div>
                <h3 className="text-2xl font-bold text-[#0c2340] mb-1 text-center break-words leading-tight">
                  {modalAlum.name}
                </h3>
              </div>
              <div className="text-[#334155] text-base leading-relaxed whitespace-pre-line text-center">
                {modalAlum.description}
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
