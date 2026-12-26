"use client";
import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import softwareContent from "../../data/software-content.json";
import {
  CodeBracketIcon,
  CpuChipIcon,
  SparklesIcon,
  CircleStackIcon,
  ClipboardDocumentIcon,
  CheckIcon,
  ArrowTopRightOnSquareIcon,
  ArrowDownTrayIcon,
} from "@heroicons/react/24/outline";

const CATEGORIES = [
  "All",
  "Open-Source Libraries",
  "Pretrained Models",
  "Interactive Web Tools",
];

function getCategoryIcon(category) {
  if (category === "Open-Source Libraries") return CodeBracketIcon;
  if (category === "Pretrained Models") return CpuChipIcon;
  return SparklesIcon;
}

export default function SoftwarePage() {
  const { hero, resources, datasets } = softwareContent;
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [copiedId, setCopiedId] = useState(null);

  const filtered =
    selectedCategory === "All"
      ? resources
      : resources.filter((r) => r.category === selectedCategory);

  const handleCopy = (id, text) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    }
  };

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
        <div className="absolute inset-0 bg-gradient-to-r from-[#0c2340]/90 via-[#003087]/75 to-[#0c2340]/85" />
        <div className="relative z-10 text-center text-white px-4 max-w-4xl mx-auto">
          <p className="text-xs md:text-sm font-semibold uppercase tracking-[0.2em] text-[#ffd100] mb-3">
            {hero.eyebrow}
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

      {/* Software, Models & Live Tools */}
      <section className="py-14 bg-gradient-to-b from-[#dde4f2] to-[#edf1f8]">
        <div className="container mx-auto px-6 max-w-6xl">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-4 border-b border-[#cbd3eb]">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-[#0c2340]">
                Open-Source Code, Models &amp; Live Apps
              </h2>
              <p className="text-sm text-[#475569] mt-1">
                Reproducible research artifacts built for precision agriculture, robotics, and education.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                    selectedCategory === cat
                      ? "bg-[#0033a0] text-white shadow-sm"
                      : "bg-white text-[#0c2340] hover:bg-[#0c2340] hover:text-white ring-1 ring-[#0033a0]/15"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filtered.map((item) => {
              const Icon = getCategoryIcon(item.category);
              return (
                <article
                  key={item.id}
                  className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow border-t-4 border-[#0033a0] ring-1 ring-[#0033a0]/10 p-6 md:p-7 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                      <div className="flex items-center gap-2">
                        <span className="p-2 rounded-lg bg-[#0033a0]/10 text-[#0033a0]">
                          <Icon className="w-5 h-5" />
                        </span>
                        <span className="px-3 py-1 rounded-full bg-[#0c2340] text-[#ffd100] text-xs font-bold uppercase tracking-wider">
                          {item.badge}
                        </span>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#dde4f2] text-[#003087] text-xs font-bold">
                        {item.year}
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-[#0c2340] leading-snug mb-2.5">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#334155] leading-relaxed mb-4">
                      {item.summary}
                    </p>

                    <ul className="space-y-1.5 mb-5">
                      {item.highlights.map((pt, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 text-xs sm:text-sm text-[#475569]"
                        >
                          <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#ffd100] ring-2 ring-[#0033a0]/25 shrink-0" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>

                    {item.snippet && (
                      <div className="mb-5 rounded-xl bg-[#0c2340] text-[#e2e8f0] p-3.5 text-xs font-mono relative">
                        <div className="flex items-center justify-between mb-1.5 text-[11px] uppercase tracking-wider text-[#ffd100] font-sans font-semibold">
                          <span>{item.snippetLabel}</span>
                          <button
                            type="button"
                            onClick={() => handleCopy(`${item.id}-snip`, item.snippet)}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                          >
                            {copiedId === `${item.id}-snip` ? (
                              <>
                                <CheckIcon className="w-3.5 h-3.5 text-[#ffd100]" />
                                Copied
                              </>
                            ) : (
                              <>
                                <ClipboardDocumentIcon className="w-3.5 h-3.5" />
                                Copy
                              </>
                            )}
                          </button>
                        </div>
                        <pre className="overflow-x-auto whitespace-pre-wrap leading-relaxed">
                          {item.snippet}
                        </pre>
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t border-[#e2e8f0] flex flex-wrap items-center gap-2.5">
                    {item.links.map((lnk) => {
                      const cls = lnk.primary
                        ? "inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0033a0] text-white text-xs sm:text-sm font-semibold hover:bg-[#003087] transition-colors shadow-sm"
                        : "inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#edf1f8] text-[#0c2340] text-xs sm:text-sm font-semibold hover:bg-[#dde4f2] ring-1 ring-[#0033a0]/15 transition-colors";

                      if (lnk.external || lnk.download) {
                        return (
                          <a
                            key={lnk.label}
                            href={lnk.href}
                            target={lnk.external ? "_blank" : undefined}
                            rel={lnk.external ? "noopener noreferrer" : undefined}
                            download={lnk.download ? true : undefined}
                            className={cls}
                          >
                            {lnk.download && <ArrowDownTrayIcon className="w-4 h-4" />}
                            {lnk.label}
                            {lnk.external && (
                              <ArrowTopRightOnSquareIcon className="w-3.5 h-3.5" />
                            )}
                          </a>
                        );
                      }

                      return (
                        <Link key={lnk.label} href={lnk.href} className={cls}>
                          {lnk.label} &rarr;
                        </Link>
                      );
                    })}

                    {item.bibtex && (
                      <button
                        type="button"
                        onClick={() => handleCopy(`${item.id}-bib`, item.bibtex)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#ffd100]/25 text-[#0c2340] text-xs sm:text-sm font-semibold hover:bg-[#ffd100]/45 ring-1 ring-[#0c2340]/10 transition-colors cursor-pointer"
                      >
                        {copiedId === `${item.id}-bib` ? (
                          <>
                            <CheckIcon className="w-4 h-4 text-[#0033a0]" />
                            BibTeX Copied
                          </>
                        ) : (
                          <>
                            <ClipboardDocumentIcon className="w-4 h-4" />
                            Copy BibTeX
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          {/* Research Datasets & Benchmarks */}
          <div className="mt-14">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0033a0]">
                  Data &amp; Benchmarks
                </p>
                <h2 className="text-2xl font-bold text-[#0c2340] mt-1">
                  Research Datasets &amp; Sensing Benchmarks
                </h2>
              </div>
              <Link
                href="/contact"
                className="text-sm font-semibold text-[#0033a0] hover:text-[#0c2340] underline"
              >
                Request Academic Data Collaboration &rarr;
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {datasets.map((ds) => (
                <div
                  key={ds.title}
                  className="bg-white rounded-2xl shadow-md hover:shadow-lg transition-shadow p-6 border-l-4 border-[#ffd100] ring-1 ring-[#0033a0]/10 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <CircleStackIcon className="w-5 h-5 text-[#0033a0]" />
                      <span className="text-xs font-bold uppercase tracking-wider text-[#003087]">
                        {ds.modality}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-[#0c2340] mb-2">
                      {ds.title}
                    </h3>
                    <p className="text-sm text-[#475569] leading-relaxed mb-4">
                      {ds.description}
                    </p>
                  </div>
                  <a
                    href={ds.paperUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0033a0] hover:underline"
                  >
                    {ds.paperTitle}
                    <ArrowTopRightOnSquareIcon className="w-3.5 h-3.5 shrink-0" />
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
