// Work experience, newest first. Copied by hand from LinkedIn (a static site
// cannot read LinkedIn: it needs a sign-in and blocks other sites).
//

export type Experience = {
  role: string;
  /** shorter role for phones, e.g. "PC Coordinator" (else the full role) */
  roleShort?: string;
  org: string;
  /** shorter company name for phones, e.g. "IIIT Guwahati" (else the full name) */
  orgShort?: string;
  /** link for the company name */
  orgUrl?: string;
  /** company logo, e.g. "/images/logos/acme.png" (square works best);
   *  without one the card shows the company's initials */
  logo?: string;
  /** e.g. "Internship", "Part-time", "Full-time" */
  kind?: string;
  location?: string;
  /** "YYYY-MM" */
  start: string;
  /** "YYYY-MM", or leave out for "Present" */
  end?: string;
  points: string[];
};

export const experience: Experience[] = [
  {
    role: "Founding Engineer",
    org: "s1d-labs",
    logo: "/images/logos/s1d-labs.png",
    kind: "Full-time",
    location: "Remote",
    start: "2026-10",
    points: ["Best Fortnite player on the team"],
  },
  {
    role: "Programming Club Coordinator",
    roleShort: "PC Coordinator",
    org: "Indian Institute of Information Technology Guwahati",
    orgShort: "IIIT Guwahati",
    logo: "/images/logos/iiitg.svg",
    kind: "Full-time",
    location: "On-site",
    start: "2026-08",
    points: [],
  },
];
