"use client";
import React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Navbar({ config }) {
  const navLinks = config.navigation || [];
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 w-full shadow-lg">
      {/* Top SDSU Gold Hairline */}
      <div className="w-full h-1.5 bg-[#ffd100]" />
      {/* Top Brand Bar */}
      <div className="bg-gradient-to-r from-[#0c2340] via-[#003087] to-[#0033a0] w-full">
        <div className="container mx-auto flex items-center justify-between px-4 py-2.5">
          <Link href="/" className="flex flex-col justify-center group">
            <span className="font-bold text-lg md:text-xl text-white leading-tight tracking-tight group-hover:text-[#ffd100] transition-colors">
              {config.siteName}
            </span>
            <span className="text-xs md:text-sm text-[#cbd3eb] font-medium">
              {config.university}
            </span>
          </Link>
          {config.logo && (
            <div className="flex items-center">
              <Image
                src={config.logo}
                alt="Department Logo"
                width={200}
                height={60}
                className="object-contain h-14 md:h-16 w-auto"
                priority
              />
            </div>
          )}
        </div>
      </div>
      {/* Navigation Bar */}
      <nav className="bg-[#0c2340]/95 backdrop-blur-md border-t border-white/15 w-full">
        <div className="container mx-auto px-4">
          <ul className="flex flex-wrap justify-center md:justify-start gap-1 md:gap-2 py-2">
            {navLinks.map((link) => {
              const isActive =
                pathname === link.href ||
                (link.href !== "/" && pathname.startsWith(link.href));
              return (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className={`inline-block font-semibold text-sm tracking-wide transition-colors px-3 py-1.5 rounded-md ${
                      isActive
                        ? "bg-[#ffd100] text-[#0c2340]"
                        : "text-white/90 hover:text-[#ffd100] hover:bg-white/10"
                    }`}
                  >
                    {link.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>
    </header>
  );
}
