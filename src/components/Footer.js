import React from "react";
import Link from "next/link";

export default function Footer({ config }) {
  const navLinks = config.navigation || [];

  return (
    <footer className="bg-[#0c2340] text-white border-t-4 border-[#ffd100]">
      <div className="container mx-auto px-6 py-10 max-w-6xl">
        <div className="flex flex-col md:flex-row justify-between items-center md:items-start gap-6 pb-6 border-b border-white/15">
          <div className="text-center md:text-left">
            <p className="text-lg font-bold tracking-tight text-white">
              {config.siteName}
            </p>
            <p className="text-sm text-[#cbd3eb] mt-1">{config.university}</p>
            <p className="text-xs text-white/70 mt-2">{config.copyright}</p>
          </div>
          <nav aria-label="Footer navigation" className="flex flex-wrap justify-center md:justify-end gap-x-5 gap-y-2">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="text-sm text-[#cbd3eb] hover:text-[#ffd100] transition-colors font-medium"
              >
                {link.name}
              </Link>
            ))}
            <Link
              href="/contact"
              className="text-sm text-[#ffd100] hover:text-white transition-colors font-semibold"
            >
              Contact
            </Link>
          </nav>
        </div>
        <div className="text-center text-xs text-white/70 mt-6 max-w-4xl mx-auto leading-relaxed">
          <p>
            This website is not an official website of South Dakota State
            University. The views and opinions expressed on this site are solely
            those of the author(s) and do not represent the official positions,
            policies, or views of South Dakota State University.
          </p>
        </div>
      </div>
    </footer>
  );
}
