"use client";
import Image from "next/image";
import Link from "next/link";
import homeContent from "../data/home-content.json";
import React, { useRef, useEffect } from "react";
import { CpuChipIcon, EyeIcon, SparklesIcon } from "@heroicons/react/24/outline";

const researchPillars = [
  {
    title: "Hyperspectral & Optical Sensing",
    description:
      "Multi- and hyperspectral imaging pipelines for early crop stress, disease detection, and high-throughput phenotyping.",
    icon: EyeIcon,
  },
  {
    title: "Autonomous Field Robotics",
    description:
      "Custom ground robots and UAV platforms engineered to navigate corn and soybean rows for real-time field scouting.",
    icon: CpuChipIcon,
  },
  {
    title: "AI & Precision Crop Analytics",
    description:
      "Deep learning and computer vision models that turn raw optical data into targeted, sustainable agronomic decisions.",
    icon: SparklesIcon,
  },
];

export default function Home() {
  const { hero, welcome, carousel } = homeContent;
  const carouselRef = useRef(null);

  // Smooth, continuous auto-scroll for carousel
  useEffect(() => {
    const container = carouselRef.current;
    if (!container) return;
    let frame;
    let speed = 0.5; // px per frame
    let isHovered = false;

    setTimeout(() => {
      const startPos = container.scrollWidth / 2 - container.clientWidth;
      container.scrollLeft = startPos;
      scroll = startPos;
    }, 50);

    let scroll = 0;

    const onMouseEnter = () => { isHovered = true; };
    const onMouseLeave = () => { isHovered = false; };
    container.addEventListener("mouseenter", onMouseEnter);
    container.addEventListener("mouseleave", onMouseLeave);

    function animate() {
      if (!isHovered && container.scrollWidth > 0) {
        scroll += speed;
        if (scroll >= container.scrollWidth - container.clientWidth) {
          scroll = container.scrollWidth / 2 - container.clientWidth;
        }
        container.scrollLeft = scroll;
      } else {
        scroll = container.scrollLeft;
      }
      frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(frame);
      container.removeEventListener("mouseenter", onMouseEnter);
      container.removeEventListener("mouseleave", onMouseLeave);
    };
  }, []);

  return (
    <main className="min-h-screen bg-[#0c2340]">
      {/* Hero Section */}
      <section className="mvos-banner">
        <Image
          src={hero.backgroundImage}
          alt={hero.subtitle}
          fill
          className="object-cover object-[50%_30%]"
          priority
        />
        <div className="mvos-banner__overlay" aria-hidden="true" />
        <div className="mvos-banner__track">
          <p className="mvos-banner__text">{hero.bannerText}</p>
        </div>
      </section>

      {/* Gold accent rule separating banner and content */}
      <div className="w-full h-1 bg-[#ffd100]" aria-hidden="true" />

      {/* Welcome Section - Soft Frosted Field Backdrop */}
      <section className="relative py-16 overflow-hidden bg-[#dde4f2]">
        <Image
          src="/images/home-field-bg.jpg"
          alt=""
          fill
          className="object-cover object-[50%_45%]"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#edf1f8]/60 via-[#dde4f2]/65 to-[#dde4f2]/75"
          aria-hidden="true"
        />
        <div className="relative z-10 container mx-auto px-6">
          <div className="text-center mb-10">
            <p className="text-xs md:text-sm font-semibold uppercase tracking-[0.18em] text-[#003087] mb-2 drop-shadow-[0_1px_8px_rgba(255,255,255,0.95)]">
              Machine Vision &bull; Optical Sensing &bull; Autonomous Robotics
            </p>
            <h2 className="text-3xl md:text-4xl font-bold text-[#0c2340] drop-shadow-[0_1px_10px_rgba(255,255,255,0.95)]">
              {welcome.title}
            </h2>
            <div className="w-16 h-1 bg-[#ffd100] mx-auto mt-4 rounded-full" aria-hidden="true" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 max-w-7xl mx-auto items-stretch">
            {/* Left Image - Matched to Center Card Height, Uncropped Robot */}
            <div className="flex items-stretch lg:col-span-1">
              <div className="relative w-full min-h-[380px] rounded-2xl overflow-hidden shadow-xl ring-1 ring-[#0033a0]/15 bg-gradient-to-b from-[#0c2340] to-[#003087]">
                <Image
                  src={welcome.leftImage}
                  alt={welcome.leftImageAlt}
                  fill
                  className="object-contain object-center"
                />
              </div>
            </div>
            {/* Center Card */}
            <div className="flex items-stretch lg:col-span-2">
              <div className="bg-white rounded-2xl shadow-xl border-t-4 border-[#0033a0] ring-1 ring-[#0033a0]/10 px-8 py-8 text-[#1e293b] text-lg leading-relaxed flex flex-col justify-center w-full">
                <p className="text-center md:text-left">{welcome.content}</p>
                <div className="mt-6 pt-4 border-t border-[#cbd3eb] flex flex-wrap justify-center md:justify-start gap-3">
                  <Link
                    href="/research"
                    className="inline-flex items-center px-5 py-2.5 rounded-lg bg-[#0033a0] text-white text-sm font-semibold tracking-wide hover:bg-[#003087] transition-colors shadow-sm"
                  >
                    Explore Research
                  </Link>
                  <Link
                    href="/people"
                    className="inline-flex items-center px-5 py-2.5 rounded-lg bg-[#ffd100] text-[#0c2340] text-sm font-semibold tracking-wide hover:bg-[#f1c400] transition-colors shadow-sm"
                  >
                    Meet the Team
                  </Link>
                </div>
              </div>
            </div>
            {/* Right Image - Matched to Center Card Height */}
            <div className="flex items-stretch lg:col-span-1">
              <div className="relative w-full min-h-[380px] rounded-2xl overflow-hidden shadow-xl ring-1 ring-[#0033a0]/15 bg-[#0c2340]">
                <Image
                  src={welcome.rightImage}
                  alt={welcome.rightImageAlt}
                  fill
                  className="object-cover object-center"
                />
              </div>
            </div>
          </div>

          {/* Core Research Pillars */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-7xl mx-auto mt-10">
            {researchPillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <Link
                  key={pillar.title}
                  href="/research"
                  className="group bg-white/90 hover:bg-white rounded-2xl p-6 shadow-md hover:shadow-xl ring-1 ring-[#0033a0]/10 border-l-4 border-[#0033a0] hover:border-[#ffd100] transition-all flex items-start gap-4"
                >
                  <div className="p-2.5 rounded-xl bg-[#0033a0]/10 text-[#0033a0] group-hover:bg-[#0c2340] group-hover:text-[#ffd100] transition-colors shrink-0">
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#0c2340] group-hover:text-[#0033a0] transition-colors">
                      {pillar.title}
                    </h3>
                    <p className="text-sm text-[#475569] mt-1 leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Carousel Section - Deep SDSU Navy Gallery Band */}
      <section className="py-12 bg-gradient-to-b from-[#0c2340] to-[#003087] border-t-4 border-[#ffd100]">
        <div className="container mx-auto px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ffd100]">
                Field &amp; Lab Highlights
              </p>
              <h3 className="text-xl md:text-2xl font-bold text-white mt-1">
                Precision Agriculture in Action
              </h3>
            </div>
            <Link
              href="/news"
              className="text-sm font-semibold text-[#ffd100] hover:text-white transition-colors"
            >
              View Publications &amp; News &rarr;
            </Link>
          </div>
          <div
            ref={carouselRef}
            className="flex overflow-x-auto gap-6 pb-2 hide-scrollbar"
            style={{ scrollBehavior: "auto" }}
          >
            {/* Duplicate images for seamless infinite scroll */}
            {[...carousel.images, ...carousel.images].map((img, idx) => (
              <div
                key={idx}
                className="min-w-[160px] md:min-w-[200px] h-32 md:h-36 rounded-xl overflow-hidden shadow-lg ring-1 ring-white/20 hover:ring-[#ffd100] transition-all bg-[#0c2340] flex items-center justify-center"
              >
                <Image
                  src={img.src}
                  alt={img.alt}
                  width={192}
                  height={144}
                  className="object-cover w-full h-full"
                />
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
