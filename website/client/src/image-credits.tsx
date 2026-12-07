const CREDITS: Array<{
  role: string;
  subject: string;
  author: string;
  license: string;
  source: string;
}> = [
  {
    role: "Site Open Graph Visual",
    subject: "IBM Quantum System One cryogenic installation in Ehningen",
    author: "IBM Research",
    license: "CC BY 2.0",
    source: "https://commons.wikimedia.org/wiki/File:IBM_Q_System_One_(Fraunhofer)_installation.jpg",
  },
  {
    role: "Q-Safe Research Portal",
    subject: "IBM Quantum System One dilution refrigerator chandelier",
    author: "OJB Quantum (Onri Jay Benally)",
    license: "CC BY 4.0",
    source: "https://commons.wikimedia.org/wiki/File:IBM_Quantum_System_One.jpg",
  },
  {
    role: "AI Automation & AI Agents",
    subject: "KUKA articulated industrial automation robots",
    author: "Mixabest",
    license: "CC BY-SA 3.0",
    source: "https://commons.wikimedia.org/wiki/File:KUKA_Industrial_Robots_IR.jpg",
  },
  {
    role: "AI Chatbots & Support Assistants",
    subject: "Dual-laptop workspace with active keyboard input",
    author: "Freestocks",
    license: "Unsplash License",
    source: "https://images.unsplash.com/photo-1517430816045-df4b7de11d1d",
  },
  {
    role: "Web Development",
    subject: "Software engineer writing web code on a laptop",
    author: "Tirza van Dijk",
    license: "CC0 1.0 (Public Domain)",
    source: "https://commons.wikimedia.org/wiki/File:Laptop_coding_programs_(Unsplash).jpg",
  },
  {
    role: "Custom Software & Dashboards",
    subject: "Laptop screen displaying software source code",
    author: "Negative Space (via Wikimedia Commons)",
    license: "CC0 1.0 (Public Domain)",
    source: "https://commons.wikimedia.org/wiki/File:Laptop_Programmcode.jpg",
  },
  {
    role: "Mobile App Development",
    subject: "Smartphone application interface held in hand",
    author: "oceanosydados",
    license: "CC0 1.0 (Public Domain)",
    source: "https://commons.wikimedia.org/wiki/File:Smartphone_Use.jpg",
  },
  {
    role: "E-commerce & Online Stores",
    subject: "Online checkout workflow with laptop and payment card",
    author: "Bogdan Hoyaux / European Commission",
    license: "CC BY 4.0",
    source: "https://commons.wikimedia.org/wiki/File:Shopping_online_with_bank_card.jpg",
  },
  {
    role: "WordPress Development & Revamps",
    subject: "Desktop coding workstation with monitor setup",
    author: "Upen Singh",
    license: "CC0 1.0 (Public Domain)",
    source: "https://wordpress.org/photos/photo/53635/",
  },
  {
    role: "APIs, Cloud & Databases",
    subject: "Structured fiber and patch cabling in a server rack",
    author: "Taylor Vick",
    license: "Unsplash License",
    source: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31",
  },
  {
    role: "Digital Marketing & Social Growth",
    subject: "Marketing strategy notebook and campaign desk",
    author: "Unsplash contributor",
    license: "Unsplash License",
    source: "https://images.unsplash.com/photo-1533750349088-cd871a92f312",
  },
  {
    role: "Content Writing & Copywriting",
    subject: "Low-profile mechanical keyboard switches and keycaps",
    author: "Shusei Toda",
    license: "CC0 1.0 (Public Domain)",
    source: "https://wordpress.org/photos/photo/164503/",
  },
  {
    role: "Graphic Designing",
    subject: "Designer illustrating with a stylus on a digital tablet",
    author: "Kelly Sikkema",
    license: "Unsplash License",
    source: "https://images.unsplash.com/photo-1611241893603-3c359704e0ee",
  },
  {
    role: "UI/UX Design",
    subject: "Interface wireframe sketches and sticky notes on a desk",
    author: "Unsplash contributor",
    license: "Unsplash License",
    source: "https://images.unsplash.com/photo-1587355760421-b9de3226a046",
  },
  {
    role: "Brand Identity & Logo Design",
    subject: "Physical metal and wood letterpress typography blocks",
    author: "Kyle Van Horn",
    license: "CC BY 2.0",
    source: "https://commons.wikimedia.org/wiki/File:Letterpress_typefaces.jpg",
  },
  {
    role: "Video Editing & Short-Form Content",
    subject: "Arriflex 16mm cinema camera mounted on a studio tripod",
    author: "Nefirious",
    license: "CC BY 3.0",
    source: "https://commons.wikimedia.org/wiki/File:16_mm_Film_camera.JPG",
  },
  {
    role: "Cybersecurity & Website Security",
    subject: "Managed rackmount Ethernet switches and patch panels",
    author: "Dsimic",
    license: "CC BY-SA 4.0",
    source: "https://commons.wikimedia.org/wiki/File:19-inch_rackmount_Ethernet_switches_and_patch_panels.jpg",
  },
  {
    role: "Data, Analytics & Reporting",
    subject: "Performance analytics charts and reports on a laptop",
    author: "Lukas Blazek",
    license: "Unsplash License",
    source: "https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3",
  },
  {
    role: "Website Care, Speed & Maintenance",
    subject: "Rackmount server cabinet hardware infrastructure",
    author: "Tony Webster",
    license: "CC BY 2.0",
    source: "https://commons.wikimedia.org/wiki/File:Server_Rack_(54126210834).jpg",
  },
  {
    role: "Tech Consulting & Product Strategy",
    subject: "Planning notebook, pen, and laptop at a desk",
    author: "Unsplash contributor",
    license: "Unsplash License",
    source: "https://images.unsplash.com/photo-1777559542646-c8fde16fd319",
  },
];

export default function ImageCredits() {
  return (
    <section
      aria-labelledby="image-credits-heading"
      className="glass reveal-section rounded-3xl p-7 sm:p-8"
    >
      <p className="u-kicker text-[#00d9ff]">Transparency &amp; Licensing</p>
      <h2 id="image-credits-heading" className="u-h2 mt-2 text-white">
        Photography &amp; Visual Credits
      </h2>
      <p className="body-copy mt-2.5 max-w-3xl">
        UniEraX uses authentic product build screenshots (Business OS, Creator Engine, OneCity, and AURA SAFE), code-built schematic diagrams, the founder&apos;s portrait, and verified freely-licensed photographs from Wikimedia Commons, WordPress Photo Directory (CC0), and Unsplash.
      </p>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-white/15 text-xs tracking-wider text-[#94A3B8] uppercase">
              <th className="py-2 pr-4 font-semibold">Placement</th>
              <th className="py-2 pr-4 font-semibold">Subject</th>
              <th className="py-2 pr-4 font-semibold">Author</th>
              <th className="py-2 font-semibold">License &amp; Source</th>
            </tr>
          </thead>
          <tbody className="text-[#CBD5E1]">
            {CREDITS.map((c) => (
              <tr key={c.role} className="border-t border-white/10">
                <td className="py-2.5 pr-4 font-medium text-white">{c.role}</td>
                <td className="py-2.5 pr-4">{c.subject}</td>
                <td className="py-2.5 pr-4">{c.author}</td>
                <td className="py-2.5">
                  <a
                    href={c.source}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#00d9ff] underline hover:text-[#7eeeff]"
                  >
                    {c.license}
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
