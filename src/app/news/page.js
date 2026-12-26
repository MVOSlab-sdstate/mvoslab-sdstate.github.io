"use client";
import newsContent from "../../data/news-content.json";
import Image from "next/image";
import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  MagnifyingGlassIcon,
  ClipboardDocumentIcon,
  CheckIcon,
  ArrowTopRightOnSquareIcon,
} from "@heroicons/react/24/outline";

function inferPubType(pub, category) {
  const cat = (category || "").toLowerCase();
  const authors = (pub.authors || "").toLowerCase();
  const url = (pub.url || "").toLowerCase();
  if (cat.includes("conference") || authors.includes("spie")) return "Conference";
  if (authors.includes("book chapter") || authors.includes("frontiers research topics")) {
    return "Book / Editorial";
  }
  if (url.includes("arxiv.org") || authors.includes("arxiv")) return "Preprint";
  return "Journal";
}

function buildBibtex(pub, year, pubType) {
  const rawAuthors = (pub.authors || "MVOS Lab").split("—")[0].trim();
  const venue = (pub.authors || "").includes("—")
    ? pub.authors.split("—").slice(1).join("—").trim()
    : "";
  const firstWord = (pub.title || "paper")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .split(/\s+/)
    .find((w) => w.length > 3) || "paper";
  const firstAuthorLast = (rawAuthors.split(",")[0] || "mvos")
    .replace(/edited by\s+/i, "")
    .trim()
    .split(/\s+/)
    .pop()
    .toLowerCase()
    .replace(/[^a-z]/g, "") || "mvos";
  const key = `${firstAuthorLast}${year}${firstWord}`;
  const bibAuthors = rawAuthors
    .replace(/^Edited by\s+/i, "")
    .replace(/,\s*et al\.?/i, " and others")
    .split(/\s*,\s*/)
    .filter(Boolean)
    .join(" and ");
  const entryType =
    pubType === "Conference"
      ? "inproceedings"
      : pubType === "Book / Editorial"
        ? "incollection"
        : "article";
  const venueField =
    entryType === "inproceedings"
      ? `  booktitle={${venue || "Proceedings of SPIE"}},\n`
      : entryType === "incollection"
        ? `  booktitle={${venue || "Precision Agriculture Basics"}},\n`
        : venue
          ? `  journal={${venue}},\n`
          : "";
  return `@${entryType}{${key},\n  title={${pub.title}},\n  author={${bibAuthors}},\n${venueField}  year={${year}},\n  url={${pub.url}}\n}`;
}

function groupByYear(items) {
  const years = {};
  items.forEach((item) => {
    if (!years[item.year]) years[item.year] = [];
    years[item.year].push(item);
  });
  return Object.entries(years).sort((a, b) => b[0] - a[0]);
}

function StoryCard({ story, accent = "blue", onOpenLightbox }) {
  const images = story.images || [];
  const accentBorder =
    accent === "gold" ? "border-[#ffd100]" : "border-[#0033a0]";

  const renderGallery = () => {
    if (images.length === 0) return null;

    if (images.length === 1) {
      return (
        <button
          type="button"
          onClick={() => onOpenLightbox(story, 0)}
          className="group relative w-full h-[280px] sm:h-[320px] rounded-xl overflow-hidden bg-[#0c2340]/5 ring-1 ring-[#0033a0]/15 focus:outline-none focus:ring-2 focus:ring-[#0033a0]"
          aria-label={`View photo: ${images[0].caption}`}
        >
          <Image
            src={images[0].src}
            alt={images[0].caption}
            fill
            className="object-contain bg-[#0c2340]/95 group-hover:scale-[1.02] transition-transform duration-300"
          />
          <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-[#0c2340]/85 text-white text-xs font-semibold backdrop-blur-sm">
            Click to expand
          </span>
        </button>
      );
    }

    if (images.length === 2) {
      return (
        <div className="grid grid-cols-2 gap-2.5">
          {images.map((img, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onOpenLightbox(story, idx)}
              className="group relative h-[220px] sm:h-[260px] rounded-xl overflow-hidden bg-[#0c2340] ring-1 ring-[#0033a0]/15 focus:outline-none focus:ring-2 focus:ring-[#0033a0]"
              aria-label={`View photo ${idx + 1}: ${img.caption}`}
            >
              <Image
                src={img.src}
                alt={img.caption}
                fill
                className="object-cover object-center group-hover:scale-105 transition-transform duration-300"
              />
            </button>
          ))}
        </div>
      );
    }

    const thumbs = images.slice(1, 5);
    const remaining = images.length - 5;

    return (
      <div className="flex flex-col gap-2.5">
        <button
          type="button"
          onClick={() => onOpenLightbox(story, 0)}
          className="group relative w-full h-[240px] sm:h-[280px] rounded-xl overflow-hidden bg-[#0c2340] ring-1 ring-[#0033a0]/15 focus:outline-none focus:ring-2 focus:ring-[#0033a0]"
          aria-label={`View featured photo: ${images[0].caption}`}
        >
          <Image
            src={images[0].src}
            alt={images[0].caption}
            fill
            className="object-cover object-center group-hover:scale-[1.03] transition-transform duration-300"
          />
          <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-[#0c2340]/85 text-white text-xs font-semibold backdrop-blur-sm">
            {images.length} Photos &bull; Click to browse
          </span>
        </button>

        <div
          className={`grid gap-2.5 ${
            thumbs.length === 2
              ? "grid-cols-2"
              : thumbs.length === 3
                ? "grid-cols-3"
                : "grid-cols-4"
          }`}
        >
          {thumbs.map((img, i) => {
            const actualIndex = i + 1;
            const showOverflow = i === thumbs.length - 1 && remaining > 0;
            return (
              <button
                key={actualIndex}
                type="button"
                onClick={() => onOpenLightbox(story, actualIndex)}
                className="group relative h-20 sm:h-24 rounded-lg overflow-hidden bg-[#0c2340] ring-1 ring-[#0033a0]/15 focus:outline-none focus:ring-2 focus:ring-[#0033a0]"
                aria-label={`View photo ${actualIndex + 1}: ${img.caption}`}
              >
                <Image
                  src={img.src}
                  alt={img.caption}
                  fill
                  className="object-cover object-center group-hover:scale-105 transition-transform duration-300"
                />
                {showOverflow && (
                  <div className="absolute inset-0 bg-[#0c2340]/75 flex items-center justify-center">
                    <span className="text-white font-bold text-base sm:text-lg">
                      +{remaining}
                    </span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <article
      className={`bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow border-t-4 ${accentBorder} ring-1 ring-[#0033a0]/10 p-6 md:p-8`}
    >
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <span className="px-3 py-1 rounded-full bg-[#0c2340] text-[#ffd100] text-xs font-bold uppercase tracking-wider">
          {story.badge}
        </span>
        <span className="px-3 py-1 rounded-full bg-[#dde4f2] text-[#003087] text-xs font-bold">
          {story.date}
        </span>
        {story.location && (
          <span className="text-xs font-medium text-[#64748b]">
            {story.location}
          </span>
        )}
      </div>

      <h3 className="text-xl md:text-2xl font-bold text-[#0c2340] leading-snug mb-5">
        {story.title}
      </h3>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 flex flex-col gap-4">
          <p className="text-[#334155] text-sm md:text-base leading-relaxed">
            {story.summary}
          </p>
          {story.highlights && story.highlights.length > 0 && (
            <ul className="space-y-2 border-t border-[#e2e8f0] pt-4">
              {story.highlights.map((point, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-sm text-[#475569] leading-relaxed"
                >
                  <span className="mt-1.5 h-2 w-2 rounded-full bg-[#ffd100] ring-2 ring-[#0033a0]/20 shrink-0" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="lg:col-span-7">{renderGallery()}</div>
      </div>
    </article>
  );
}

export default function News() {
  const { hero, newsItems, mediaCoverage } = newsContent;
  const achievements = newsContent.achievements || [];
  const outreachActivities = newsContent.outreachActivities || [];

  const [tab, setTab] = useState("publications");
  const [videoStart, setVideoStart] = useState({});

  useEffect(() => {
    if (tab !== "media") {
      setVideoStart({});
    }
  }, [tab]);

  const publications = [];
  const conferences = [];
  const legacyAwards = [];
  newsItems.forEach((item) => {
    if (item.category.toLowerCase().includes("publication")) {
      publications.push(item);
    } else if (item.category.toLowerCase().includes("conference")) {
      conferences.push(item);
    } else if (
      item.category.toLowerCase().includes("award") ||
      item.category.toLowerCase().includes("achievement")
    ) {
      legacyAwards.push(item);
    }
  });

  const groupedPublications = groupByYear(publications);
  const groupedConferences = groupByYear(conferences);
  const groupedLegacyAwards = groupByYear(legacyAwards);

  const pubYears = Array.from(
    new Set([
      ...groupedPublications.map(([y]) => y),
      ...groupedConferences.map(([y]) => y),
    ])
  ).sort((a, b) => b - a);
  const [pubYearTab, setPubYearTab] = useState(pubYears[0] || "all");
  const [pubSearch, setPubSearch] = useState("");
  const [pubTypeFilter, setPubTypeFilter] = useState("All");
  const [copiedBibKey, setCopiedBibKey] = useState(null);

  const allPubsFlat = useMemo(() => {
    const rows = [];
    newsItems.forEach((group) => {
      const cat = group.category.toLowerCase();
      if (!cat.includes("publication") && !cat.includes("conference")) return;
      (group.publications || []).forEach((pub, idx) => {
        const pubType = inferPubType(pub, group.category);
        rows.push({
          ...pub,
          year: group.year,
          category: group.category,
          pubType,
          _key: `${group.year}-${group.category}-${idx}`,
        });
      });
    });
    return rows.sort((a, b) => Number(b.year) - Number(a.year));
  }, [newsItems]);

  const filteredPubs = useMemo(() => {
    const q = pubSearch.trim().toLowerCase();
    return allPubsFlat.filter((p) => {
      if (pubYearTab !== "all" && p.year !== pubYearTab) return false;
      if (pubTypeFilter !== "All" && p.pubType !== pubTypeFilter) return false;
      if (
        q &&
        !`${p.title} ${p.authors} ${p.year} ${p.pubType}`.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [allPubsFlat, pubYearTab, pubTypeFilter, pubSearch]);

  const filteredResearchPubs = filteredPubs.filter((p) =>
    p.category.toLowerCase().includes("publication")
  );
  const filteredConfPubs = filteredPubs.filter((p) =>
    p.category.toLowerCase().includes("conference")
  );

  const handleCopyBibtex = (pub) => {
    const bib = buildBibtex(pub, pub.year, pub.pubType);
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(bib);
      setCopiedBibKey(pub._key);
      setTimeout(
        () => setCopiedBibKey((prev) => (prev === pub._key ? null : prev)),
        2000
      );
    }
  };

  const awardYears = Array.from(
    new Set([
      ...achievements.map((a) => a.year),
      ...legacyAwards.map((a) => a.year),
    ])
  ).sort((a, b) => b - a);
  const [awardYearTab, setAwardYearTab] = useState("all");

  const outreachYears = Array.from(
    new Set(outreachActivities.map((o) => o.year))
  ).sort((a, b) => b - a);
  const [outreachYearTab, setOutreachYearTab] = useState("all");

  // Photo lightbox state
  const [lightbox, setLightbox] = useState(null);

  const openLightbox = useCallback((story, index) => {
    setLightbox({ story, index });
  }, []);

  const closeLightbox = useCallback(() => {
    setLightbox(null);
  }, []);

  const stepLightbox = useCallback((delta) => {
    setLightbox((prev) => {
      if (!prev) return null;
      const total = prev.story.images.length;
      return {
        ...prev,
        index: (prev.index + delta + total) % total,
      };
    });
  }, []);

  useEffect(() => {
    if (!lightbox) return;
    const handleKey = (e) => {
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowRight") stepLightbox(1);
      else if (e.key === "ArrowLeft") stepLightbox(-1);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [lightbox, closeLightbox, stepLightbox]);

  const filteredAchievements =
    awardYearTab === "all"
      ? achievements
      : achievements.filter((a) => a.year === awardYearTab);

  const filteredLegacyAwards =
    awardYearTab === "all"
      ? groupedLegacyAwards
      : groupedLegacyAwards.filter(([y]) => y === awardYearTab);

  const filteredOutreach =
    outreachYearTab === "all"
      ? outreachActivities
      : outreachActivities.filter((o) => o.year === outreachYearTab);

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
            Publications, Press &amp; Outreach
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

      {/* Content Band */}
      <section className="py-14 bg-gradient-to-b from-[#dde4f2] to-[#edf1f8] min-h-[55vh]">
        <div className="container mx-auto px-6 max-w-6xl">
          {/* Primary Category Tabs */}
          <div className="flex flex-wrap gap-3 mb-8 pb-4 border-b border-[#cbd3eb]">
            {[
              { id: "publications", label: "Publications" },
              { id: "awards", label: "Awards & Achievements" },
              { id: "media", label: "Media Coverage" },
              { id: "outreach", label: "Outreach Activities" },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                className={`px-5 py-2.5 rounded-lg font-semibold text-sm md:text-base transition-colors ${
                  tab === item.id
                    ? "bg-[#0033a0] text-white shadow"
                    : "bg-white text-[#0c2340] hover:bg-[#0c2340] hover:text-white ring-1 ring-[#0033a0]/15"
                }`}
                onClick={() => setTab(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Publications Tab */}
          {tab === "publications" && (
            <div>
              {/* Search & Filter Bar */}
              <div className="bg-white rounded-2xl shadow-sm ring-1 ring-[#0033a0]/10 p-4 md:p-5 mb-8 space-y-4">
                <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
                  <div className="relative flex-1 max-w-xl">
                    <MagnifyingGlassIcon className="w-5 h-5 text-[#64748b] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="search"
                      value={pubSearch}
                      onChange={(e) => {
                        setPubSearch(e.target.value);
                        if (e.target.value.trim() && pubYearTab !== "all") {
                          setPubYearTab("all");
                        }
                      }}
                      placeholder="Search papers by title, author, journal, or topic (e.g. hyperspectral, YOLO, robot)..."
                      aria-label="Search publications"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#f8fafc] border border-[#cbd3eb] text-sm text-[#0c2340] placeholder:text-[#64748b] focus:outline-none focus:ring-2 focus:ring-[#0033a0]"
                    />
                  </div>
                  <div className="text-xs sm:text-sm font-semibold text-[#475569]">
                    Showing{" "}
                    <span className="text-[#0033a0] font-bold">
                      {filteredPubs.length}
                    </span>{" "}
                    of {allPubsFlat.length} publications
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#e2e8f0]">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#64748b] mr-1">
                      Year:
                    </span>
                    <button
                      type="button"
                      className={`px-3.5 py-1 rounded-full font-bold text-xs sm:text-sm transition-colors cursor-pointer ${
                        pubYearTab === "all"
                          ? "bg-[#ffd100] text-[#0c2340] shadow-sm"
                          : "bg-[#f1f5f9] text-[#475569] hover:text-[#0c2340]"
                      }`}
                      onClick={() => setPubYearTab("all")}
                    >
                      All Years
                    </button>
                    {pubYears.map((y) => (
                      <button
                        key={y}
                        type="button"
                        className={`px-3.5 py-1 rounded-full font-bold text-xs sm:text-sm transition-colors cursor-pointer ${
                          pubYearTab === y
                            ? "bg-[#ffd100] text-[#0c2340] shadow-sm"
                            : "bg-[#f1f5f9] text-[#475569] hover:text-[#0c2340]"
                        }`}
                        onClick={() => setPubYearTab(y)}
                      >
                        {y}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#64748b] mr-1">
                      Type:
                    </span>
                    {["All", "Journal", "Conference", "Preprint", "Book / Editorial"].map(
                      (t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setPubTypeFilter(t)}
                          className={`px-3 py-1 rounded-full font-semibold text-xs transition-colors cursor-pointer ${
                            pubTypeFilter === t
                              ? "bg-[#0033a0] text-white shadow-sm"
                              : "bg-[#f1f5f9] text-[#475569] hover:text-[#0c2340]"
                          }`}
                        >
                          {t}
                        </button>
                      )
                    )}
                  </div>
                </div>
              </div>

              {filteredPubs.length === 0 && (
                <div className="bg-white rounded-2xl p-10 text-center ring-1 ring-[#0033a0]/10">
                  <p className="text-[#475569] font-medium">
                    No publications matched your current search or filter.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setPubSearch("");
                      setPubTypeFilter("All");
                      setPubYearTab("all");
                    }}
                    className="mt-3 px-4 py-2 rounded-lg bg-[#0033a0] text-white text-sm font-semibold hover:bg-[#003087] cursor-pointer"
                  >
                    Reset Filters
                  </button>
                </div>
              )}

              {filteredResearchPubs.length > 0 && (
                <div className="mb-10">
                  <h2 className="text-2xl font-bold text-[#0c2340] mb-4">
                    Research Publications ({filteredResearchPubs.length})
                  </h2>
                  <div className="flex flex-col gap-4">
                    {filteredResearchPubs.map((pub) => (
                      <article
                        key={pub._key}
                        className="bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow p-4 flex gap-4 items-center border-l-4 border-[#0033a0] ring-1 ring-[#0033a0]/10"
                      >
                        <Image
                          src={pub.image}
                          alt={pub.title}
                          width={60}
                          height={80}
                          className="rounded object-contain bg-white border border-gray-200 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className="px-2 py-0.5 rounded-full bg-[#dde4f2] text-[#003087] text-[11px] font-bold">
                              {pub.year}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-[#0c2340]/8 text-[#0c2340] text-[11px] font-semibold">
                              {pub.pubType}
                            </span>
                          </div>
                          <a
                            href={pub.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-bold text-[#0c2340] hover:text-[#0033a0] text-base mb-1 line-clamp-2 block transition-colors"
                          >
                            {pub.title}
                          </a>
                          <div className="text-xs text-[#64748b] mb-2.5 line-clamp-2">
                            {pub.authors}
                          </div>
                          <div className="flex flex-wrap items-center gap-2.5">
                            <a
                              href={pub.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-3 py-1 rounded-md bg-[#0033a0] text-white text-xs font-semibold hover:bg-[#003087] transition-colors"
                            >
                              View Paper
                              <ArrowTopRightOnSquareIcon className="w-3.5 h-3.5" />
                            </a>
                            <button
                              type="button"
                              onClick={() => handleCopyBibtex(pub)}
                              className="inline-flex items-center gap-1 px-3 py-1 rounded-md bg-[#edf1f8] text-[#0c2340] text-xs font-semibold hover:bg-[#ffd100]/40 ring-1 ring-[#0033a0]/15 transition-colors cursor-pointer"
                            >
                              {copiedBibKey === pub._key ? (
                                <>
                                  <CheckIcon className="w-3.5 h-3.5 text-[#0033a0]" />
                                  BibTeX Copied
                                </>
                              ) : (
                                <>
                                  <ClipboardDocumentIcon className="w-3.5 h-3.5" />
                                  Copy BibTeX
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              )}

              {filteredConfPubs.length > 0 && (
                <div className="mb-8">
                  <h2 className="text-2xl font-bold text-[#0c2340] mb-4 mt-8">
                    Conference Presentations ({filteredConfPubs.length})
                  </h2>
                  <div className="flex flex-col gap-4">
                    {filteredConfPubs.map((pub) => (
                      <article
                        key={pub._key}
                        className="bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow p-4 flex gap-4 items-center border-l-4 border-[#ffd100] ring-1 ring-[#0033a0]/10"
                      >
                        <Image
                          src={pub.image}
                          alt={pub.title}
                          width={60}
                          height={80}
                          className="rounded object-contain bg-white border border-gray-200 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className="px-2 py-0.5 rounded-full bg-[#ffd100]/30 text-[#0c2340] text-[11px] font-bold">
                              {pub.year}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-[#0c2340]/8 text-[#0c2340] text-[11px] font-semibold">
                              {pub.pubType}
                            </span>
                          </div>
                          <a
                            href={pub.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-bold text-[#0c2340] hover:text-[#0033a0] text-base mb-1 line-clamp-2 block transition-colors"
                          >
                            {pub.title}
                          </a>
                          <div className="text-xs text-[#64748b] mb-2.5 line-clamp-2">
                            {pub.authors}
                          </div>
                          <div className="flex flex-wrap items-center gap-2.5">
                            <a
                              href={pub.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-3 py-1 rounded-md bg-[#0033a0] text-white text-xs font-semibold hover:bg-[#003087] transition-colors"
                            >
                              View Paper
                              <ArrowTopRightOnSquareIcon className="w-3.5 h-3.5" />
                            </a>
                            <button
                              type="button"
                              onClick={() => handleCopyBibtex(pub)}
                              className="inline-flex items-center gap-1 px-3 py-1 rounded-md bg-[#edf1f8] text-[#0c2340] text-xs font-semibold hover:bg-[#ffd100]/40 ring-1 ring-[#0033a0]/15 transition-colors cursor-pointer"
                            >
                              {copiedBibKey === pub._key ? (
                                <>
                                  <CheckIcon className="w-3.5 h-3.5 text-[#0033a0]" />
                                  BibTeX Copied
                                </>
                              ) : (
                                <>
                                  <ClipboardDocumentIcon className="w-3.5 h-3.5" />
                                  Copy BibTeX
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Awards & Achievements Tab */}
          {tab === "awards" && (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-[#0c2340]">
                    Awards, Presentations &amp; Achievements
                  </h2>
                  <p className="text-sm text-[#475569] mt-1">
                    Student oral &amp; poster presentations, doctoral
                    milestones, fellowships, and global honors.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {["all", ...awardYears].map((y) => (
                    <button
                      key={y}
                      type="button"
                      className={`px-4 py-1.5 rounded-full font-bold text-sm transition-colors ${
                        awardYearTab === y
                          ? "bg-[#ffd100] text-[#0c2340] shadow-sm"
                          : "bg-white text-[#475569] hover:text-[#0c2340] ring-1 ring-[#0033a0]/10"
                      }`}
                      onClick={() => setAwardYearTab(y)}
                    >
                      {y === "all" ? "All Years" : y}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-8">
                {filteredAchievements.map((story) => (
                  <StoryCard
                    key={story.id}
                    story={story}
                    accent="gold"
                    onOpenLightbox={openLightbox}
                  />
                ))}

                {filteredLegacyAwards.map(([year, items]) => (
                  <div
                    key={year}
                    className="bg-white rounded-2xl shadow-lg p-6 md:p-8 border-t-4 border-[#0033a0] ring-1 ring-[#0033a0]/10"
                  >
                    <div className="flex items-center gap-2 mb-4">
                      <span className="px-3 py-1 rounded-full bg-[#dde4f2] text-[#003087] text-xs font-bold">
                        {year}
                      </span>
                      <h3 className="text-lg font-bold text-[#0c2340]">
                        Fellowships &amp; Recognition
                      </h3>
                    </div>
                    <ul className="space-y-3 text-[#334155]">
                      {items.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span className="mt-2 h-2 w-2 rounded-full bg-[#ffd100] shrink-0" />
                          <span>
                            {item.description}
                            {item.url && (
                              <a
                                href={item.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#0033a0] font-semibold underline ml-2"
                              >
                                Read more &rarr;
                              </a>
                            )}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}

                {filteredAchievements.length === 0 &&
                  filteredLegacyAwards.length === 0 && (
                    <div className="bg-white rounded-xl p-6 text-[#64748b]">
                      No awards or achievements for this year.
                    </div>
                  )}
              </div>
            </div>
          )}

          {/* Media Coverage Tab */}
          {tab === "media" && (
            <div className="space-y-10">
              <div>
                <h2 className="text-2xl font-bold text-[#0c2340] mb-3">
                  Media Coverage
                </h2>
                <p className="text-[#475569] max-w-3xl">
                  {mediaCoverage.description}
                </p>
              </div>

              {mediaCoverage.videos && mediaCoverage.videos.length > 0 && (
                <div className="space-y-6">
                  <h3 className="text-xs font-bold text-[#003087] uppercase tracking-wider">
                    Featured Video Spotlights
                  </h3>
                  {mediaCoverage.videos.map((video, idx) => {
                    const activeStart = videoStart[video.youtubeId];
                    const embedSrc = activeStart
                      ? `https://www.youtube.com/embed/${video.youtubeId}?start=${activeStart.seconds}&autoplay=1&rel=0`
                      : `https://www.youtube.com/embed/${video.youtubeId}?rel=0`;
                    return (
                      <article
                        key={video.youtubeId || idx}
                        className="bg-white rounded-2xl shadow-lg border-t-4 border-[#0033a0] ring-1 ring-[#0033a0]/10 overflow-hidden"
                      >
                        <div className="grid grid-cols-1 lg:grid-cols-12">
                          <div className="lg:col-span-6 bg-black">
                            <div className="relative w-full aspect-video lg:aspect-auto lg:h-full min-h-[260px]">
                              <iframe
                                key={
                                  activeStart
                                    ? `${video.youtubeId}-${activeStart.seconds}-${activeStart.tick}`
                                    : video.youtubeId
                                }
                                src={embedSrc}
                                title={video.title}
                                className="absolute inset-0 w-full h-full"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                              />
                            </div>
                          </div>
                          <div className="lg:col-span-6 p-6 md:p-7 flex flex-col justify-between">
                            <div>
                              <div className="flex flex-wrap items-center gap-2 mb-3">
                                <span className="px-3 py-1 rounded-full bg-[#0c2340] text-[#ffd100] text-xs font-bold uppercase tracking-wider">
                                  {video.source}
                                </span>
                                {video.date && (
                                  <span className="text-xs font-semibold text-[#64748b]">
                                    {video.date}
                                  </span>
                                )}
                              </div>
                              <h4 className="text-xl font-bold text-[#0c2340] leading-snug mb-3">
                                {video.title}
                              </h4>
                              <p className="text-sm text-[#475569] leading-relaxed mb-4">
                                {video.summary}
                              </p>
                              {video.highlights && video.highlights.length > 0 && (
                                <div className="space-y-2 mb-5">
                                  <p className="text-xs font-bold uppercase tracking-wider text-[#003087]">
                                    Key Moments (click to jump)
                                  </p>
                                  <div className="flex flex-col gap-2">
                                    {video.highlights.map((hl, hIdx) => {
                                      const isSelected =
                                        activeStart?.seconds === hl.seconds;
                                      return (
                                        <button
                                          key={hIdx}
                                          type="button"
                                          onClick={() =>
                                            setVideoStart((prev) => ({
                                              ...prev,
                                              [video.youtubeId]: {
                                                seconds: hl.seconds,
                                                label: hl.label,
                                                tick: Date.now(),
                                              },
                                            }))
                                          }
                                          className={`text-left flex items-center gap-2.5 px-3 py-2 rounded-lg border transition-colors text-xs sm:text-sm text-[#0c2340] ${
                                            isSelected
                                              ? "bg-[#dde4f2] border-[#0033a0] font-medium"
                                              : "bg-[#f8fafc] hover:bg-[#dde4f2] border-[#dde4f2]"
                                          }`}
                                        >
                                          <span className="px-2 py-0.5 rounded bg-[#0033a0] text-white font-mono text-xs font-semibold shrink-0">
                                            {hl.label}
                                          </span>
                                          <span>{hl.description}</span>
                                        </button>
                                      );
                                    })}
                                  </div>
                                  {activeStart && (
                                    <p className="text-xs text-[#003087] font-medium pt-1">
                                      Jumped to {activeStart.label} — press Play in the player if your browser pauses autoplay.
                                    </p>
                                  )}
                                </div>
                              )}
                            </div>
                            <div className="pt-3 border-t border-[#e2e8f0]">
                              <a
                                href={video.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center px-4 py-2 rounded-lg bg-[#0033a0] text-white text-xs sm:text-sm font-semibold hover:bg-[#003087] transition-colors"
                              >
                                Watch on YouTube &rarr;
                              </a>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}

              <div>
                <h3 className="text-xs font-bold text-[#003087] uppercase tracking-wider mb-4">
                  Press &amp; Articles
                </h3>
                <ul className="flex flex-col gap-4 max-w-3xl">
                  {mediaCoverage.articles.map((article, idx) => (
                    <li
                      key={idx}
                      className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow p-5 flex flex-col md:flex-row md:items-center justify-between gap-2 border-l-4 border-[#0033a0] ring-1 ring-[#0033a0]/10"
                    >
                      <a
                        href={article.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#0c2340] hover:text-[#0033a0] font-semibold text-base"
                      >
                        {article.title}
                      </a>
                      <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#dde4f2] text-[#003087] shrink-0 w-fit">
                        {article.source}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* Outreach Activities Tab */}
          {tab === "outreach" && (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-[#0c2340]">
                    Outreach Activities
                  </h2>
                  <p className="text-sm text-[#475569] mt-1">
                    Community STEM showcases, K-12 field robotics
                    demonstrations, and national ag-tech leadership.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {["all", ...outreachYears].map((y) => (
                    <button
                      key={y}
                      type="button"
                      className={`px-4 py-1.5 rounded-full font-bold text-sm transition-colors ${
                        outreachYearTab === y
                          ? "bg-[#ffd100] text-[#0c2340] shadow-sm"
                          : "bg-white text-[#475569] hover:text-[#0c2340] ring-1 ring-[#0033a0]/10"
                      }`}
                      onClick={() => setOutreachYearTab(y)}
                    >
                      {y === "all" ? "All Years" : y}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-8">
                {filteredOutreach.map((story) => (
                  <StoryCard
                    key={story.id}
                    story={story}
                    accent="blue"
                    onOpenLightbox={openLightbox}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Full-Resolution Photo Gallery Lightbox */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-[#0c2340]/92 backdrop-blur-sm flex flex-col items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.story.title}
          onClick={closeLightbox}
        >
          <div
            className="w-full max-w-5xl flex flex-col gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 text-white px-1">
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-wider text-[#ffd100]">
                  {lightbox.index + 1} / {lightbox.story.images.length} &bull;{" "}
                  {lightbox.story.date}
                </p>
                <p className="text-sm sm:text-base font-semibold truncate">
                  {lightbox.story.title}
                </p>
              </div>
              <button
                type="button"
                onClick={closeLightbox}
                aria-label="Close gallery"
                className="shrink-0 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white text-2xl leading-none flex items-center justify-center transition-colors"
              >
                &times;
              </button>
            </div>

            <div className="relative w-full h-[65vh] sm:h-[72vh] rounded-2xl overflow-hidden bg-black/50 ring-1 ring-white/15">
              <Image
                src={lightbox.story.images[lightbox.index].src}
                alt={lightbox.story.images[lightbox.index].caption}
                fill
                className="object-contain"
              />
              {lightbox.story.images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => stepLightbox(-1)}
                    aria-label="Previous photo"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#0c2340]/80 hover:bg-[#0033a0] text-white text-2xl flex items-center justify-center transition-colors shadow-lg"
                  >
                    &#8249;
                  </button>
                  <button
                    type="button"
                    onClick={() => stepLightbox(1)}
                    aria-label="Next photo"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#0c2340]/80 hover:bg-[#0033a0] text-white text-2xl flex items-center justify-center transition-colors shadow-lg"
                  >
                    &#8250;
                  </button>
                </>
              )}
            </div>

            <p className="text-center text-sm text-[#e2e8f0] px-2">
              {lightbox.story.images[lightbox.index].caption}
            </p>
          </div>
        </div>
      )}
    </main>
  );
}
