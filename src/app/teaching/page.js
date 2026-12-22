"use client";
import teachingContent from "../../data/teaching-content.json";
import Image from "next/image";
import Link from "next/link";
import NeuralNetworkPlayground from "../../components/NeuralNetworkPlayground";
import YoloModelTester from "../../components/YoloModelTester";
import {
  BookOpenIcon,
  LightBulbIcon,
  AcademicCapIcon,
  Cog6ToothIcon,
} from "@heroicons/react/24/outline";

const icons = [BookOpenIcon, LightBulbIcon, AcademicCapIcon, Cog6ToothIcon];

export default function Teaching() {
  const { hero, courses, philosophy } = teachingContent;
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
            Education &amp; Mentorship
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

      {/* Courses Section */}
      <section className="py-16 bg-gradient-to-b from-[#dde4f2] to-[#edf1f8]">
        <div className="container mx-auto px-6 max-w-5xl">
          <div className="text-center mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#003087] mb-2">
              Curriculum
            </p>
            <h2 className="text-3xl font-bold text-[#0c2340]">Courses</h2>
            <div className="w-14 h-1 bg-[#ffd100] mx-auto mt-4 rounded-full" aria-hidden="true" />
          </div>
          <div className="grid md:grid-cols-2 gap-8">
            {courses.map((course, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow p-7 flex flex-col gap-2 border-t-4 border-[#0033a0] ring-1 ring-[#0033a0]/10"
              >
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-[#0033a0] font-bold text-lg tracking-tight">
                    {course.code}
                  </span>
                  <span className="bg-[#ffd100] text-[#0c2340] text-xs font-bold px-3 py-1 rounded-full ml-auto">
                    {course.semester}
                  </span>
                </div>
                <div className="font-bold text-[#0c2340] text-lg mb-1">
                  {course.title}
                </div>
                <p className="text-[#475569] text-base leading-relaxed">
                  {course.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Neural Network Playground */}
      <section className="py-16 bg-gradient-to-b from-[#edf1f8] to-[#dde4f2] border-t border-[#cbd3eb]">
        <div className="container mx-auto px-6 max-w-7xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#003087] mb-2">
                Interactive Learning Lab
              </p>
              <h2 className="text-3xl font-bold text-[#0c2340]">
                Neural Network Playground
              </h2>
              <p className="text-[#475569] text-sm md:text-base mt-2 max-w-2xl">
                Explore how neural networks classify data in real time — adjust
                datasets, input features, hidden layers, activations, and
                learning rates, then press <strong>Play</strong> or{" "}
                <strong>Step</strong>.
              </p>
            </div>
            <Link
              href="/playground"
              className="inline-flex items-center px-4 py-2.5 rounded-lg bg-[#0033a0] text-white text-sm font-semibold hover:bg-[#003087] transition-colors shadow-sm shrink-0 self-start md:self-auto"
            >
              Open Full Page &rarr;
            </Link>
          </div>
          <NeuralNetworkPlayground />
        </div>
      </section>

      {/* Interactive YOLO Model Tester */}
      <section className="py-16 bg-gradient-to-b from-[#dde4f2] to-[#edf1f8] border-t border-[#cbd3eb]">
        <div className="container mx-auto px-6 max-w-7xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#003087] mb-2">
                In-Browser Computer Vision Lab
              </p>
              <h2 className="text-3xl font-bold text-[#0c2340]">
                YOLO Model Tester
              </h2>
              <p className="text-[#475569] text-sm md:text-base mt-2 max-w-2xl">
                Upload any exported Ultralytics YOLO <code>.onnx</code> model and
                test object detection, segmentation, pose estimation, or
                classification on your own images — runs 100% locally in your
                browser.
              </p>
            </div>
            <Link
              href="/yolo-tester"
              className="inline-flex items-center px-4 py-2.5 rounded-lg bg-[#0033a0] text-white text-sm font-semibold hover:bg-[#003087] transition-colors shadow-sm shrink-0 self-start md:self-auto"
            >
              Open Full Page &rarr;
            </Link>
          </div>
          <YoloModelTester />
        </div>
      </section>

      {/* Teaching Philosophy */}
      <section className="py-16 bg-gradient-to-b from-[#0c2340] to-[#003087] border-t-4 border-[#ffd100]">
        <div className="container mx-auto px-6 max-w-5xl">
          <div className="text-center mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ffd100] mb-2">
              Approach
            </p>
            <h2 className="text-3xl font-bold text-white">{philosophy.title}</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-8">
            {philosophy.principles.map((p, idx) => {
              const Icon = icons[idx % icons.length];
              return (
                <div
                  key={idx}
                  className="bg-white rounded-2xl shadow-xl p-6 flex gap-4 items-start border-l-4 border-[#ffd100]"
                >
                  <div className="p-2.5 rounded-xl bg-[#0c2340] text-[#ffd100] shrink-0">
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-[#0c2340] mb-1 text-lg">
                      {p.title}
                    </h4>
                    <p className="text-[#475569] text-base leading-relaxed">
                      {p.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
