import { Space_Grotesk, IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import siteConfig from "../data/site-config.json";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const ibmPlexSans = IBM_Plex_Sans({
  variable: "--font-ibm-plex-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-ibm-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata = {
  metadataBase: new URL("https://mvoslab.com"),
  title: {
    default: "Machine Vision and Optical Sensor (MVOS) Lab — South Dakota State University",
    template: "%s | MVOS Lab — SDSU",
  },
  description:
    "The Machine Vision and Optical Sensor (MVOS) Lab at South Dakota State University advances precision agriculture, autonomous field robotics, hyperspectral imaging, and AI.",
  keywords: [
    "MVOS Lab",
    "South Dakota State University",
    "Precision Agriculture",
    "Hyperspectral Imaging",
    "Agricultural Robotics",
    "Computer Vision",
    "Pappu Kumar Yadav",
    "MVOS_HSI",
  ],
  openGraph: {
    type: "website",
    url: "https://mvoslab.com",
    siteName: "MVOS Lab — South Dakota State University",
    title: "Machine Vision and Optical Sensor (MVOS) Lab — SDSU",
    description:
      "Advancing precision agriculture through hyperspectral imaging, autonomous field robotics, and artificial intelligence at South Dakota State University.",
    images: [
      {
        url: "/images/banner/banner-10.jpg",
        width: 1200,
        height: 630,
        alt: "MVOS Lab students and autonomous agricultural robot at SDSU",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Machine Vision and Optical Sensor (MVOS) Lab — SDSU",
    description:
      "Precision agriculture, hyperspectral imaging, autonomous robotics, and AI research at South Dakota State University.",
    images: ["/images/banner/banner-10.jpg"],
  },
  alternates: {
    canonical: "https://mvoslab.com",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ResearchOrganization",
  name: "Machine Vision and Optical Sensor (MVOS) Lab",
  url: "https://mvoslab.com",
  parentOrganization: {
    "@type": "CollegeOrUniversity",
    name: "South Dakota State University",
    url: "https://www.sdstate.edu",
  },
  department: "Department of Agricultural & Biosystems Engineering",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Brookings",
    addressRegion: "SD",
    addressCountry: "US",
  },
  sameAs: ["https://github.com/MVOSlab-sdstate"],
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${ibmPlexSans.variable} ${ibmPlexMono.variable}`}
    >
      <body className="font-sans antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <Navbar config={siteConfig} />
        {children}
        <Footer config={siteConfig} />
      </body>
    </html>
  );
}
