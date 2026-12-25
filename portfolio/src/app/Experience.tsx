import { ArrowUpRight, FileText } from "lucide-react";
export const jobs = [
  {
    name: "Shine Capital",
    role: "Luminary",
    date: "Jun 2026 – Present",
    site: "https://www.shine.vc/",
    about:
      "Shine Capital is an early-stage venture capital firm. I joined its Luminary program in June 2026.",
  },
  {
    name: "Palantir",
    role: "Forward Deployed Engineer",
    date: "Jun – Sep 2026",
    site: "https://www.palantir.com/",
    about: "New York City, NY",
  },
  {
    name: "Robotics",
    role: "Robotics Engineer",
    date: "Apr – Jun 2026",
    about: "San Francisco, CA",
  },
  {
    name: "Netic",
    role: "Engineer",
    date: "May 2025 – Apr 2026",
    site: "https://www.netic.ai/",
    about: "San Francisco, CA",
  },
  {
    name: "Neo",
    role: "Finalist",
    date: "2026",
    site: "https://neo.com/",
    about:
      "I was a Neo finalist in 2026. Neo brings together engineers, founders and mentors through its programs.",
  },
  {
    name: "Root Ventures",
    role: "Fellow",
    date: "2025",
    site: "https://root.vc/",
    about:
      "I was a Root Ventures fellow in San Francisco. Root invests in early-stage deep tech companies.",
  },
  {
    name: "Sage",
    role: "Co-founder",
    date: "Jan – Oct 2024",
    about: "Los Angeles, CA · AI workbench for legal teams",
  },
  {
    name: "USC",
    role: "BS in BUAI",
    date: "2023 – 2027",
    site: "https://www.marshall.usc.edu/programs/undergraduate-programs/undergraduate-degrees/bs-artificial-intelligence-for-business-buai",
    about:
      "I’m studying Artificial Intelligence for Business at the University of Southern California in Los Angeles.",
  },
];
export function Experience() {
  return (
    <div className="directory">
      <div className="cols">
        <span>Name</span>
        <span>Role</span>
        <span>Dates</span>
      </div>
      {jobs.map(({ name, role, date, site, about }) => {
        const row = (
          <>
            <strong>{name}</strong>
            <span>{role}</span>
            <small>{date}</small>
            {site ? <ArrowUpRight /> : <FileText />}
          </>
        );
        return site ? (
          <a
            className="entry"
            key={name}
            href={site}
            target="_blank"
            rel="noopener noreferrer"
          >
            {row}
          </a>
        ) : (
          <details key={name}>
            <summary className="entry">{row}</summary>
            <p>{about}</p>
          </details>
        );
      })}
    </div>
  );
}
