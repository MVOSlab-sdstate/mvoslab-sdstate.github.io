import piContent from "../../data/pi-content.json";
import Image from "next/image";

export default function PI() {
  const { hero, profile } = piContent;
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
            Lab Leadership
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

      {/* Profile Card */}
      <section className="py-14 bg-gradient-to-b from-[#dde4f2] to-[#edf1f8]">
        <div className="container mx-auto px-6 max-w-5xl">
          <div className="bg-white rounded-2xl shadow-xl border-t-4 border-[#0033a0] ring-1 ring-[#0033a0]/10 p-8 md:p-10 flex flex-col md:flex-row items-center md:items-start gap-8">
            <div className="flex-shrink-0">
              <Image
                src={profile.image}
                alt={profile.name}
                width={200}
                height={200}
                className="rounded-2xl shadow-xl object-cover ring-4 ring-[#ffd100]"
              />
            </div>
            <div className="flex-1 text-center md:text-left">
              <h2 className="text-3xl font-bold text-[#0c2340] mb-1">
                {profile.name}
              </h2>
              <div className="text-lg font-semibold text-[#0033a0] mb-1">
                {profile.title}
              </div>
              <div className="text-sm font-medium text-[#64748b] mb-4">
                {profile.department}
              </div>
              <p className="text-[#334155] leading-relaxed mb-5">
                {profile.description}
              </p>
              <div className="flex flex-wrap justify-center md:justify-start gap-3">
                {profile.socialLinks.map((link, idx) => (
                  <a
                    key={idx}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={link.name}
                    className="p-2 rounded-lg bg-[#edf1f8] hover:bg-[#ffd100] transition-colors ring-1 ring-[#0033a0]/10"
                  >
                    <Image
                      src={link.icon}
                      alt={link.name}
                      width={24}
                      height={24}
                      className="block"
                    />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Experience, Education, Research Interests, Contact */}
          <div className="grid md:grid-cols-2 gap-8 mt-10">
            <div className="bg-white rounded-2xl shadow-lg p-7 border-t-4 border-[#0033a0] ring-1 ring-[#0033a0]/10">
              <h3 className="text-xl font-bold text-[#0c2340] mb-4">Experience</h3>
              <ul className="space-y-3 text-[#334155] mb-7">
                {profile.experience.map((exp, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="mt-2 h-2 w-2 rounded-full bg-[#0033a0] shrink-0" />
                    <span>
                      <strong className="text-[#0c2340]">{exp.position}</strong>,{" "}
                      {exp.institution}{" "}
                      <span className="text-[#64748b] text-sm">({exp.period})</span>
                    </span>
                  </li>
                ))}
              </ul>
              <h3 className="text-xl font-bold text-[#0c2340] mb-4 pt-5 border-t border-[#dde4f2]">
                Education
              </h3>
              <ul className="space-y-3 text-[#334155]">
                {profile.education.map((edu, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="mt-2 h-2 w-2 rounded-full bg-[#ffd100] shrink-0" />
                    <span>
                      <strong className="text-[#0c2340]">{edu.degree}</strong>,{" "}
                      {edu.institution}{" "}
                      <span className="text-[#64748b] text-sm">({edu.year})</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col gap-8">
              <div className="bg-white rounded-2xl shadow-lg p-7 border-t-4 border-[#0033a0] ring-1 ring-[#0033a0]/10">
                <h3 className="text-xl font-bold text-[#0c2340] mb-4">
                  Research Interests
                </h3>
                <div className="flex flex-wrap gap-2">
                  {profile.researchInterests.map((interest, idx) => (
                    <span
                      key={idx}
                      className="px-3.5 py-1.5 rounded-full bg-[#dde4f2] text-[#0c2340] text-sm font-medium"
                    >
                      {interest}
                    </span>
                  ))}
                </div>
              </div>

              <div className="bg-gradient-to-b from-[#0c2340] to-[#003087] text-white rounded-2xl shadow-xl p-7 border-t-4 border-[#ffd100] flex-1">
                <h3 className="text-xl font-bold text-white mb-4">Contact</h3>
                <div className="space-y-2.5 text-[#e2e8f0] text-sm md:text-base">
                  <div>
                    <strong className="text-[#ffd100]">Email:</strong>{" "}
                    {profile.contact.email}
                  </div>
                  <div>
                    <strong className="text-[#ffd100]">Office:</strong>{" "}
                    {profile.contact.office}
                  </div>
                  <div>
                    <strong className="text-[#ffd100]">Address:</strong>{" "}
                    {profile.contact.address}
                  </div>
                  <div>
                    <strong className="text-[#ffd100]">Phone:</strong>{" "}
                    {profile.contact.phone}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
