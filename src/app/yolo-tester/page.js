"use client";
import Link from "next/link";
import YoloModelTester from "../../components/YoloModelTester";

export default function YoloTesterPage() {
  return (
    <main className="min-h-screen bg-[#0c2340]">
      <section className="py-10 bg-gradient-to-r from-[#0c2340] via-[#003087] to-[#0c2340] border-b-4 border-[#ffd100]">
        <div className="container mx-auto px-6 max-w-7xl flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#ffd100] mb-2">
              In-Browser Computer Vision Lab
            </p>
            <h1 className="text-3xl md:text-4xl font-bold text-white">
              YOLO Model Tester
            </h1>
            <p className="text-sm md:text-base text-[#e2e8f0] mt-2 max-w-2xl">
              Load any exported Ultralytics YOLO <code>.onnx</code> model and test
              object detection, segmentation, pose estimation, or classification
              directly in your browser — no uploads to a server required.
            </p>
          </div>
          <Link
            href="/teaching"
            className="inline-flex items-center px-4 py-2 rounded-lg bg-[#ffd100] text-[#0c2340] text-sm font-bold hover:bg-[#f1c400] transition-colors shrink-0 self-start sm:self-auto"
          >
            &larr; Back to Teaching
          </Link>
        </div>
      </section>

      <section className="py-10 bg-gradient-to-b from-[#dde4f2] to-[#edf1f8]">
        <div className="container mx-auto px-6 max-w-7xl">
          <YoloModelTester />
        </div>
      </section>
    </main>
  );
}
