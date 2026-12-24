"use client";
import Image from "next/image";
import Link from "next/link";
import homeContent from "../data/home-content.json";
import React, { useRef, useEffect, useState, useCallback } from "react";
import {
  CpuChipIcon,
  EyeIcon,
  SparklesIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "@heroicons/react/24/outline";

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
  const slides =
    hero.slides && hero.slides.length > 0
      ? hero.slides
      : [{ src: hero.backgroundImage, alt: hero.subtitle, objectPosition: "50% 30%" }];
  const slidesWithClone = slides.length > 1 ? [...slides, slides[0]] : slides;
  const [slideIndex, setSlideIndex] = useState(0);
  const [enableTransition, setEnableTransition] = useState(true);
  const [bannerPaused, setBannerPaused] = useState(false);

  const goToNextSlide = useCallback(() => {
    if (slides.length <= 1) return;
    setEnableTransition(true);
    setSlideIndex((prev) => (prev >= slides.length ? 1 : prev + 1));
  }, [slides.length]);

  const goToPrevSlide = useCallback(() => {
    if (slides.length <= 1) return;
    setEnableTransition(true);
    setSlideIndex((prev) => (prev <= 0 ? slides.length - 1 : prev - 1));
  }, [slides.length]);

  const goToSlide = useCallback((idx) => {
    setEnableTransition(true);
    setSlideIndex(idx);
  }, []);

  // Auto-advance hero banner slides smoothly from right to left
  useEffect(() => {
    if (slides.length <= 1 || bannerPaused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const timer = setInterval(goToNextSlide, 4500);
    return () => clearInterval(timer);
  }, [slides.length, bannerPaused, goToNextSlide]);

  // Re-enable CSS transition right after an instant wrap-around reset
  useEffect(() => {
    if (enableTransition) return;
    const raf = requestAnimationFrame(() => setEnableTransition(true));
    return () => cancelAnimationFrame(raf);
  }, [enableTransition]);

  const activeDot = slideIndex % slides.length;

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
      {/* Hero Section - Right-to-Left Sliding Banner */}
      <section
        className="mvos-banner group"
        onMouseEnter={() => setBannerPaused(true)}
        onMouseLeave={() => setBannerPaused(false)}
        aria-roledescription="carousel"
        aria-label="MVOS Lab Highlights"
      >
        <div
          className="flex h-full w-full"
          style={{
            transform: `translate3d(-${slideIndex * 100}%, 0, 0)`,
            transition: enableTransition
              ? "transform 850ms cubic-bezier(0.22, 1, 0.36, 1)"
              : "none",
          }}
          onTransitionEnd={() => {
            if (slideIndex === slides.length) {
              setEnableTransition(false);
              setSlideIndex(0);
            }
          }}
        >
          {slidesWithClone.map((slide, idx) => (
            <div key={`${slide.src}-${idx}`} className="relative flex-none w-full h-full">
              <Image
                src={slide.src}
                alt={slide.alt}
                fill
                className="object-cover"
                style={{ objectPosition: slide.objectPosition || "50% 50%" }}
                priority={idx === 0}
              />
            </div>
          ))}
        </div>
        <div className="mvos-banner__overlay" aria-hidden="true" />
        <div className="mvos-banner__track">
          <p className="mvos-banner__text">{hero.bannerText}</p>
        </div>

        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={goToPrevSlide}
              aria-label="Previous banner slide"
              className="absolute left-3 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-[#0c2340]/55 hover:bg-[#0c2340]/85 text-white ring-1 ring-white/25 opacity-80 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
            >
              <ChevronLeftIcon className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={goToNextSlide}
              aria-label="Next banner slide"
              className="absolute right-3 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-[#0c2340]/55 hover:bg-[#0c2340]/85 text-white ring-1 ring-white/25 opacity-80 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
            >
              <ChevronRightIcon className="w-5 h-5" />
            </button>
            <div
              className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0c2340]/45 backdrop-blur-xs"
              role="tablist"
              aria-label="Banner slide selector"
            >
              {slides.map((slide, idx) => (
                <button
                  key={slide.src}
                  type="button"
                  role="tab"
                  aria-selected={activeDot === idx}
                  aria-label={`Show banner slide ${idx + 1} of ${slides.length}`}
                  onClick={() => goToSlide(idx)}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    activeDot === idx
                      ? "w-6 bg-[#ffd100]"
                      : "w-2 bg-white/60 hover:bg-white"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </section>

      {/* Gold accent rule separating banner and content */}
      <div className="w-full h-1 bg-[#ffd100]" aria-hidden="true" />

      {/* Welcome Section - Animated Neural Network Background */}
      <section className="relative py-16 bg-[#07142b] overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-85"
          style={{ backgroundImage: "url('/images/ai-neural-network-bg.gif')" }}
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#07142b]/40 via-[#0c2340]/20 to-[#07142b]/50"
          aria-hidden="true"
        />
        <div className="relative z-10 container mx-auto px-6">
          <div className="text-center mb-10">
            <p className="text-xs md:text-sm font-semibold uppercase tracking-[0.18em] text-[#ffd100] mb-2 drop-shadow-sm">
              Machine Vision &bull; Optical Sensing &bull; Autonomous Robotics
            </p>
            <h2 className="text-3xl md:text-4xl font-bold text-white drop-shadow-sm">
              {welcome.title}
            </h2>
            <div className="w-16 h-1 bg-[#ffd100] mx-auto mt-4 rounded-full" aria-hidden="true" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 max-w-7xl mx-auto items-stretch">
            {/* Left Image - Matched to Center Card Height, Uncropped Robot */}
            <div className="flex items-stretch lg:col-span-1">
              <div className="relative w-full min-h-[380px] rounded-2xl overflow-hidden shadow-xl ring-1 ring-white/20 bg-gradient-to-b from-[#0c2340] to-[#003087]">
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
              <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-xl border-t-4 border-[#ffd100] ring-1 ring-white/20 px-8 py-8 text-[#1e293b] text-lg leading-relaxed flex flex-col justify-center w-full">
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
              <div className="relative w-full min-h-[380px] rounded-2xl overflow-hidden shadow-xl ring-1 ring-white/20 bg-[#0c2340]">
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
                  className="group bg-white/95 hover:bg-white backdrop-blur-sm rounded-2xl p-6 shadow-lg hover:shadow-xl ring-1 ring-white/20 border-l-4 border-[#0033a0] hover:border-[#ffd100] transition-all flex items-start gap-4"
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
