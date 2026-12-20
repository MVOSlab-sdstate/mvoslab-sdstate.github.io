"use client";
import newsContent from "../../data/news-content.json";
import Image from "next/image";
import React, { useState } from "react";

function groupByYear(items) {
  const years = {};
  items.forEach((item) => {
    if (!years[item.year]) years[item.year] = [];
    years[item.year].push(item);
  });
  return Object.entries(years).sort((a, b) => b[0] - a[0]);
}

export default function News() {
  const { hero, newsItems, mediaCoverage } = newsContent;
  const [tab, setTab] = useState("publications");

  const publications = [];
  const conferences = [];
  const awards = [];
  newsItems.forEach((item) => {
    if (item.category.toLowerCase().includes("publication")) publications.push(item);
    else if (item.category.toLowerCase().includes("conference")) conferences.push(item);
    else if (
      item.category.toLowerCase().includes("award") ||
      item.category.toLowerCase().includes("achievement")
    ) {
      awards.push(item);
    }
  });
  const groupedPublications = groupByYear(publications);
  const groupedConferences = groupByYear(conferences);
  const groupedAwards = groupByYear(awards);

  const allYears = Array.from(
    new Set([
      ...groupedPublications.map(([y]) => y),
      ...groupedConferences.map(([y]) => y),
      ...groupedAwards.map(([y]) => y),
    ])
  ).sort((a, b) => b - a);
  const [yearTab, setYearTab] = useState(allYears[0] || "");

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
            Publications &amp; Press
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
            ].map((item) => (
              <button
                key={item.id}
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
              <div className="flex flex-wrap gap-2 mb-8">
                {allYears.map((y) => (
                  <button
                    key={y}
                    className={`px-4 py-1.5 rounded-full font-bold text-sm transition-colors ${
                      yearTab === y
                        ? "bg-[#ffd100] text-[#0c2340] shadow-sm"
                        : "bg-white text-[#475569] hover:text-[#0c2340] ring-1 ring-[#0033a0]/10"
                    }`}
                    onClick={() => setYearTab(y)}
                  >
                    {y}
                  </button>
                ))}
              </div>

              <h2 className="text-2xl font-bold text-[#0c2340] mb-4">
                Research Publications
              </h2>
              {groupedPublications
                .filter(([y]) => y === yearTab)
                .map(([year, items]) => (
                  <div key={year} className="mb-10">
                    <div className="flex flex-col gap-4">
                      {items.map((item) =>
                        item.publications?.map((pub, i) => (
                          <a
                            key={i}
                            href={pub.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow p-4 flex gap-4 items-center border-l-4 border-[#0033a0] ring-1 ring-[#0033a0]/10"
                          >
                            <Image
                              src={pub.image}
                              alt={pub.title}
                              width={60}
                              height={80}
                              className="rounded object-contain bg-white border border-gray-200 shrink-0"
                            />
                            <div className="flex-1">
                              <div className="font-bold text-[#0c2340] text-base mb-1 line-clamp-2">
                                {pub.title}
                              </div>
                              <div className="text-xs text-[#64748b] mb-1.5 line-clamp-2">
                                {pub.authors}
                              </div>
                              <div className="text-xs font-semibold text-[#0033a0] underline">
                                View Paper &rarr;
                              </div>
                            </div>
                          </a>
                        ))
                      )}
                    </div>
                  </div>
                ))}

              <h2 className="text-2xl font-bold text-[#0c2340] mb-4 mt-10">
                Conference Presentations
              </h2>
              {groupedConferences
                .filter(([y]) => y === yearTab)
                .map(([year, items]) => (
                  <div key={year} className="mb-8">
                    <div className="flex flex-col gap-4">
                      {items.map((item) =>
                        item.publications?.map((pub, i) => (
                          <a
                            key={i}
                            href={pub.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow p-4 flex gap-4 items-center border-l-4 border-[#ffd100] ring-1 ring-[#0033a0]/10"
                          >
                            <Image
                              src={pub.image}
                              alt={pub.title}
                              width={60}
                              height={80}
                              className="rounded object-contain bg-white border border-gray-200 shrink-0"
                            />
                            <div className="flex-1">
                              <div className="font-bold text-[#0c2340] text-base mb-1 line-clamp-2">
                                {pub.title}
                              </div>
                              <div className="text-xs text-[#64748b] mb-1.5 line-clamp-2">
                                {pub.authors}
                              </div>
                              <div className="text-xs font-semibold text-[#0033a0] underline">
                                View Paper &rarr;
                              </div>
                            </div>
                          </a>
                        ))
                      )}
                    </div>
                  </div>
                ))}
            </div>
          )}

          {/* Awards Tab */}
          {tab === "awards" && (
            <div>
              <div className="flex flex-wrap gap-2 mb-8">
                {allYears.map((y) => (
                  <button
                    key={y}
                    className={`px-4 py-1.5 rounded-full font-bold text-sm transition-colors ${
                      yearTab === y
                        ? "bg-[#ffd100] text-[#0c2340] shadow-sm"
                        : "bg-white text-[#475569] hover:text-[#0c2340] ring-1 ring-[#0033a0]/10"
                    }`}
                    onClick={() => setYearTab(y)}
                  >
                    {y}
                  </button>
                ))}
              </div>
              <h2 className="text-2xl font-bold text-[#0c2340] mb-4">
                Awards &amp; Achievements
              </h2>
              {groupedAwards.filter(([y]) => y === yearTab).length > 0 ? (
                groupedAwards
                  .filter(([y]) => y === yearTab)
                  .map(([year, items]) => (
                    <div
                      key={year}
                      className="bg-white rounded-2xl shadow-lg p-6 md:p-8 border-t-4 border-[#0033a0] ring-1 ring-[#0033a0]/10"
                    >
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
                                  Read more
                                </a>
                              )}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))
              ) : (
                <div className="bg-white rounded-xl p-6 text-[#64748b]">
                  No awards for this year.
                </div>
              )}
            </div>
          )}

          {/* Media Coverage Tab */}
          {tab === "media" && (
            <div>
              <h2 className="text-2xl font-bold text-[#0c2340] mb-3">
                Media Coverage
              </h2>
              <p className="text-[#475569] mb-6 max-w-3xl">
                {mediaCoverage.description}
              </p>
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
          )}
        </div>
      </section>
    </main>
  );
}
