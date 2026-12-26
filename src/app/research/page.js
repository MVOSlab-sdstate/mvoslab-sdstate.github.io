"use client";
import researchContent from "../../data/research-content.json";
import Image from "next/image";

export default function Research() {
  const { hero, featuredVisual, researchAreas, currentProjects, sponsors } = researchContent;
  const platforms = researchContent.platforms || [];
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
            Innovation &amp; Discovery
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

      {/* Research Areas */}
      <section className="py-16 bg-gradient-to-b from-[#dde4f2] to-[#edf1f8]">
        <div className="container mx-auto px-6 max-w-7xl">
          <div className="text-center mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#003087] mb-2">
              Focus Areas
            </p>
            <h2 className="text-3xl font-bold text-[#0c2340]">Our Research Areas</h2>
            <div className="w-14 h-1 bg-[#ffd100] mx-auto mt-4 rounded-full" aria-hidden="true" />
          </div>

          {featuredVisual && (
            <div className="mb-12 bg-white rounded-2xl shadow-lg border-t-4 border-[#ffd100] ring-1 ring-[#0033a0]/10 overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
                <div className="lg:col-span-5 bg-white p-5 sm:p-6 flex items-center justify-center lg:border-r border-b lg:border-b-0 border-[#dde4f2]">
                  <Image
                    src={featuredVisual.image}
                    alt={featuredVisual.imageAlt}
                    width={760}
                    height={780}
                    unoptimized
                    className="w-full max-w-[400px] h-auto rounded-xl"
                  />
                </div>
                <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#0033a0] mb-2">
                    {featuredVisual.eyebrow}
                  </p>
                  <h3 className="text-2xl font-bold text-[#0c2340] mb-3">
                    {featuredVisual.title}
                  </h3>
                  <p className="text-[#475569] text-sm md:text-base leading-relaxed mb-5">
                    {featuredVisual.description}
                  </p>
                  {featuredVisual.highlights && featuredVisual.highlights.length > 0 && (
                    <ul className="space-y-2 text-[#334155] text-sm pt-4 border-t border-[#dde4f2]">
                      {featuredVisual.highlights.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span className="mt-1.5 h-2 w-2 rounded-full bg-[#ffd100] ring-1 ring-[#0033a0]/30 shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {researchAreas.map((area, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow flex flex-col border-t-4 border-[#0033a0] ring-1 ring-[#0033a0]/10 overflow-hidden"
              >
                {area.images && area.images.length > 0 && (
                  <div className="flex gap-2 overflow-x-auto p-4 pb-2 hide-scrollbar bg-[#f8fafc]">
                    {area.images.map((img, i) => (
                      <Image
                        key={i}
                        src={img.src}
                        alt={img.alt}
                        width={200}
                        height={120}
                        className="object-cover rounded-xl flex-1 min-w-0 h-[128px]"
                      />
                    ))}
                  </div>
                )}
                <div className="flex-1 flex flex-col p-6">
                  <h3 className="text-xl font-bold text-[#0c2340] mb-2 text-center">
                    {area.title}
                  </h3>
                  <p className="text-[#475569] text-sm md:text-base mb-4 text-center leading-relaxed">
                    {area.description}
                  </p>
                  <ul className="space-y-1.5 text-[#334155] text-sm mt-auto pt-3 border-t border-[#dde4f2]">
                    {area.features.map((feature, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#0033a0] shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Current Projects */}
      <section className="py-16 bg-gradient-to-b from-[#0c2340] to-[#003087] border-t-4 border-[#ffd100]">
        <div className="container mx-auto px-6 max-w-7xl">
          <div className="text-center mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ffd100] mb-2">
              Active Work
            </p>
            <h2 className="text-3xl font-bold text-white">Current Projects</h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {currentProjects.map((proj, idx) => (
              <div
                key={idx}
                className="bg-white/10 backdrop-blur-sm border border-white/15 border-t-4 border-t-[#ffd100] rounded-2xl shadow-lg p-6 flex flex-col hover:bg-white/15 transition-colors"
              >
                <h3 className="text-lg font-bold text-[#ffd100] mb-3">
                  {proj.title}
                </h3>
                <p className="text-[#e2e8f0] text-sm md:text-base leading-relaxed">
                  {proj.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Lab Hardware & Platforms */}
      {platforms.length > 0 && (
        <section className="py-16 bg-gradient-to-b from-[#edf1f8] to-[#dde4f2] border-t-4 border-[#0033a0]">
          <div className="container mx-auto px-6 max-w-7xl">
            <div className="text-center mb-10">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#003087] mb-2">
                Infrastructure &amp; Facilities
              </p>
              <h2 className="text-3xl font-bold text-[#0c2340]">
                Lab Hardware &amp; Research Platforms
              </h2>
              <p className="text-sm md:text-base text-[#475569] max-w-2xl mx-auto mt-2">
                Real-world robotic, aerial, optical, and edge-AI platforms deployed across SDSU research farms and greenhouse facilities.
              </p>
              <div className="w-14 h-1 bg-[#ffd100] mx-auto mt-4 rounded-full" aria-hidden="true" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {platforms.map((plat) => (
                <article
                  key={plat.name}
                  className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow overflow-hidden border-t-4 border-[#0033a0] ring-1 ring-[#0033a0]/10 flex flex-col"
                >
                  <div className="relative h-48 w-full bg-[#0c2340] overflow-hidden">
                    <Image
                      src={plat.image}
                      alt={plat.name}
                      fill
                      unoptimized={plat.image.endsWith(".gif")}
                      className={
                        plat.image.endsWith(".gif")
                          ? "object-contain bg-white p-2"
                          : "object-cover object-center"
                      }
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#0c2340]/85 text-[#ffd100] text-[11px] font-bold uppercase tracking-wider backdrop-blur-xs">
                      {plat.category}
                    </span>
                  </div>
                  <div className="p-6 flex-1 flex flex-col">
                    <h3 className="text-lg font-bold text-[#0c2340] leading-snug mb-2">
                      {plat.name}
                    </h3>
                    <p className="text-xs font-semibold text-[#0033a0] mb-3">
                      {plat.specs}
                    </p>
                    <p className="text-sm text-[#475569] leading-relaxed mt-auto">
                      {plat.description}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Sponsors */}
      <section className="py-16 bg-gradient-to-b from-[#dde4f2] to-[#edf1f8]">
        <div className="container mx-auto px-6 max-w-6xl">
          <div className="text-center mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#003087] mb-2">
              Partnerships
            </p>
            <h2 className="text-3xl font-bold text-[#0c2340]">
              Sponsors, Collaborators &amp; Supporters
            </h2>
            <div className="w-14 h-1 bg-[#ffd100] mx-auto mt-4 rounded-full" aria-hidden="true" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {sponsors.map((s, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-shadow flex flex-col items-center justify-center p-6 border-t-4 border-[#0033a0] ring-1 ring-[#0033a0]/10"
              >
                {s.logo ? (
                  <Image
                    src={s.logo}
                    alt={s.name}
                    width={120}
                    height={120}
                    className="object-contain h-24 mb-3 mx-auto transition-transform duration-200 hover:scale-105"
                  />
                ) : (
                  <div className="h-24 mb-3 flex items-center justify-center">
                    <div className="px-5 py-3 rounded-xl bg-gradient-to-br from-[#0c2340] to-[#0033a0] text-white border-b-2 border-[#ffd100] shadow-sm text-center">
                      <span className="block text-xl font-bold tracking-wider">
                        {s.monogram || s.name.slice(0, 2).toUpperCase()}
                      </span>
                      <span className="block text-[10px] uppercase tracking-[0.18em] text-[#ffd100] font-semibold mt-0.5">
                        Partner
                      </span>
                    </div>
                  </div>
                )}
                <span className="text-sm text-[#0c2340] text-center font-semibold">
                  {s.name}
                </span>
                {s.subtitle && (
                  <span className="text-xs text-[#64748b] text-center mt-1">
                    {s.subtitle}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
