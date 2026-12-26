"use client";
import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AcademicCapIcon,
  BeakerIcon,
  GlobeAltIcon,
  EnvelopeIcon,
  CheckCircleIcon,
  CpuChipIcon,
} from "@heroicons/react/24/outline";

const tracks = [
  {
    badge: "Graduate Research",
    title: "Ph.D. & M.S. Research Assistants",
    icon: AcademicCapIcon,
    accent: "border-[#0033a0]",
    summary:
      "We welcome motivated graduate students interested in advancing AI-driven precision agriculture, hyperspectral/optical sensing, and autonomous field robotics within SDSU's Department of Agricultural & Biosystems Engineering.",
    bullets: [
      "Full-time research on USDA-NIFA, NSF, and industry-funded projects",
      "Hands-on fieldwork with autonomous ground robots, UAS drones, and hyperspectral rigs",
      "Opportunities to publish in top journals and present at SPIE, ASABE, and FIRA USA",
    ],
  },
  {
    badge: "Undergraduate",
    title: "SDSU Undergraduate Researchers",
    icon: BeakerIcon,
    accent: "border-[#ffd100]",
    summary:
      "Undergraduate students from Agricultural & Biosystems Engineering, Computer Science, Electrical/Mechanical Engineering, or Agronomy can join for semester research credits, senior capstone projects, or summer fieldwork.",
    bullets: [
      "Build real computer vision pipelines (PyTorch, YOLO, ONNX) and robotic hardware",
      "Co-author conference posters, papers, and open-source Python packages",
      "Direct mentorship from Dr. Yadav and senior Ph.D. researchers",
    ],
  },
  {
    badge: "Partnerships",
    title: "Visiting Scholars & Industry Collaborators",
    icon: GlobeAltIcon,
    accent: "border-[#0033a0]",
    summary:
      "We actively collaborate with academic institutions, USDA-ARS centers, and ag-tech industry partners on joint grant proposals, field trials, dataset benchmarking, and custom sensing/robotics prototypes.",
    bullets: [
      "Joint federal & commodity-board research proposals",
      "Field validation across South Dakota corn, soybean, and specialty crop plots",
      "Sponsored capstone and graduate fellowship collaborations",
    ],
  },
];

const desiredSkills = [
  {
    area: "AI & Computer Vision",
    details:
      "Python, PyTorch, YOLO/detection & segmentation, self-supervised learning, edge inference (ONNX/TensorRT).",
  },
  {
    area: "Robotics & Mechatronics",
    details:
      "ROS/ROS 2, autonomous navigation, RTK-GPS, Jetson/edge devices, actuation, CAD, and field-robot integration.",
  },
  {
    area: "Optical & Hyperspectral Sensing",
    details:
      "VIS–NIR hyperspectral/multispectral imaging, UV-C fluorescence, spectral calibration, UAV photogrammetry.",
  },
  {
    area: "Precision Agriculture & Agronomy",
    details:
      "Crop stress & disease phenotyping, targeted weed/nitrogen management, UAS operations (FAA Part 107 a plus).",
  },
];

const checklist = [
  "Your CV / Resume (highlighting research projects, GitHub, or publications)",
  "Unofficial academic transcripts (and English proficiency scores if applicable)",
  "A short paragraph explaining which MVOS Lab research area or paper excites you most",
  "Your target start term (Fall / Spring / Summer) and degree program (Ph.D., M.S., or B.S.)",
];

export default function JoinPage() {
  return (
    <main className="min-h-screen bg-[#0c2340]">
      {/* Hero Section */}
      <section className="relative h-[38vh] min-h-[260px] flex items-center justify-center overflow-hidden">
        <Image
          src="/images/banner/banner-03.jpg"
          alt="MVOS Lab team and autonomous robot in the field"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0c2340]/90 via-[#003087]/75 to-[#0c2340]/85" />
        <div className="relative z-10 text-center text-white px-4 max-w-4xl mx-auto">
          <p className="text-xs md:text-sm font-semibold uppercase tracking-[0.2em] text-[#ffd100] mb-3">
            Prospective Students &amp; Collaborators
          </p>
          <h1 className="text-4xl md:text-5xl font-bold mb-4 drop-shadow-lg">
            Join the MVOS Lab
          </h1>
          <p className="text-lg md:text-xl text-[#e2e8f0] max-w-2xl mx-auto font-medium">
            Build real-world AI, optical sensing, and autonomous robotics systems for sustainable agriculture at South Dakota State University.
          </p>
        </div>
      </section>
      <div className="w-full h-1 bg-[#ffd100]" aria-hidden="true" />

      {/* Open Tracks */}
      <section className="py-16 bg-gradient-to-b from-[#dde4f2] to-[#edf1f8]">
        <div className="container mx-auto px-6 max-w-6xl">
          <div className="text-center mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#003087] mb-2">
              Opportunities
            </p>
            <h2 className="text-3xl font-bold text-[#0c2340]">
              Ways to Work With Us
            </h2>
            <div className="w-14 h-1 bg-[#ffd100] mx-auto mt-4 rounded-full" aria-hidden="true" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {tracks.map((track) => {
              const Icon = track.icon;
              return (
                <article
                  key={track.title}
                  className={`bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow border-t-4 ${track.accent} ring-1 ring-[#0033a0]/10 p-6 flex flex-col`}
                >
                  <div className="flex items-center gap-2.5 mb-4">
                    <span className="p-2 rounded-lg bg-[#0033a0]/10 text-[#0033a0]">
                      <Icon className="w-5 h-5" />
                    </span>
                    <span className="px-3 py-1 rounded-full bg-[#0c2340] text-[#ffd100] text-xs font-bold uppercase tracking-wider">
                      {track.badge}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-[#0c2340] mb-3">
                    {track.title}
                  </h3>
                  <p className="text-sm text-[#475569] leading-relaxed mb-4">
                    {track.summary}
                  </p>
                  <ul className="space-y-2 mt-auto pt-4 border-t border-[#e2e8f0]">
                    {track.bullets.map((b, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 text-xs sm:text-sm text-[#334155]"
                      >
                        <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#ffd100] ring-2 ring-[#0033a0]/25 shrink-0" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>

          {/* Desired Skills */}
          <div className="mt-14 bg-white rounded-2xl shadow-lg ring-1 ring-[#0033a0]/10 p-6 md:p-8 border-l-4 border-[#0033a0]">
            <div className="flex items-center gap-2.5 mb-2">
              <CpuChipIcon className="w-6 h-6 text-[#0033a0]" />
              <h2 className="text-2xl font-bold text-[#0c2340]">
                Background &amp; Skills We Look For
              </h2>
            </div>
            <p className="text-sm text-[#475569] mb-6">
              You do not need every skill below — we value curiosity, strong fundamentals, and excitement for building systems that work in real agricultural environments.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {desiredSkills.map((sk) => (
                <div
                  key={sk.area}
                  className="rounded-xl bg-[#f8fafc] border border-[#dde4f2] p-4"
                >
                  <h3 className="text-sm font-bold text-[#003087] mb-1">
                    {sk.area}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                    {sk.details}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How to Apply */}
      <section className="py-16 bg-gradient-to-b from-[#0c2340] to-[#003087] border-t-4 border-[#ffd100]">
        <div className="container mx-auto px-6 max-w-4xl">
          <div className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-2xl p-6 md:p-10 text-white">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ffd100] mb-2">
              Application Guide
            </p>
            <h2 className="text-2xl md:text-3xl font-bold mb-3">
              How to Reach Out to Dr. Yadav
            </h2>
            <p className="text-sm md:text-base text-[#e2e8f0] leading-relaxed mb-6">
              Email{" "}
              <a
                href="mailto:pappu.yadav@sdstate.edu?subject=Prospective%20Student%20Inquiry%20-%20MVOS%20Lab"
                className="text-[#ffd100] font-semibold underline hover:text-white"
              >
                pappu.yadav@sdstate.edu
              </a>{" "}
              with the subject line{" "}
              <code className="px-2 py-0.5 rounded bg-black/30 text-[#ffd100] text-xs sm:text-sm">
                [Prospective PhD/MS/BS] Your Name — Research Interest
              </code>{" "}
              and include:
            </p>

            <ul className="space-y-3 mb-8">
              {checklist.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm md:text-base text-[#e2e8f0]"
                >
                  <CheckCircleIcon className="w-5 h-5 text-[#ffd100] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap gap-3">
              <a
                href="mailto:pappu.yadav@sdstate.edu?subject=Prospective%20Student%20Inquiry%20-%20MVOS%20Lab"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#ffd100] text-[#0c2340] text-sm font-bold hover:bg-[#f1c400] transition-colors shadow"
              >
                <EnvelopeIcon className="w-4 h-4" />
                Email Dr. Yadav
              </a>
              <Link
                href="/contact"
                className="inline-flex items-center px-5 py-2.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-sm font-semibold ring-1 ring-white/25 transition-colors"
              >
                Use Contact Form &rarr;
              </Link>
              <Link
                href="/research"
                className="inline-flex items-center px-5 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-[#e2e8f0] text-sm font-semibold ring-1 ring-white/20 transition-colors"
              >
                Browse Active Projects &rarr;
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
