import { Link } from "react-router-dom";

import { experience, type Experience } from "../data/experience";
import { HOME_LIMIT, hasExperiencePage } from "../utils/experienceLayout";

import "./Experience.css";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const monthOf = (ym: string) => {
  const [y, m] = ym.split("-").map(Number);
  return { y, m };
};
const fmt = (ym: string) => {
  const { y, m } = monthOf(ym);
  return `${MONTHS[m - 1]} ${y}`;
};
/** "1 yr 3 mos", counting both the first and the last month, as LinkedIn does */
function duration(start: string, end?: string) {
  const a = monthOf(start);
  const now = new Date();
  const b = end ? monthOf(end) : { y: now.getFullYear(), m: now.getMonth() + 1 };
  const total = (b.y - a.y) * 12 + (b.m - a.m) + 1;
  const y = Math.floor(total / 12);
  const m = total % 12;
  return [y && `${y} yr${y > 1 ? "s" : ""}`, m && `${m} mo${m > 1 ? "s" : ""}`].filter(Boolean).join(" ");
}

/** The full text, plus a short form for phones if there is one
 *  (Experience.css: .xp-long / .xp-short). */
function Both({ full, short }: { full: string; short?: string }) {
  if (!short) return <>{full}</>;
  return (
    <>
      <span className="xp-long">{full}</span>
      <span className="xp-short">{short}</span>
    </>
  );
}

/** Initials for a company without a logo: "Another company" -> "AC". */
const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

function Entry({ e }: { e: Experience }) {
  return (
    <li className="xp-item">
      {/* a pill: logo, then role / org on the left and dates / duration on the right */}
      <div className="xp-card">
        <div className="xp-logo" aria-hidden>
          {e.logo ? <img src={e.logo} alt="" /> : <span>{initials(e.org)}</span>}
        </div>
        {/* two rows, each its own width split, so the org line can run on
            under the dates up to the (short) duration:
              ROLE ................ Aug 2026 – Present
              Org · Part-time ................. 5 mos
            (phones restack these, Experience.css) */}
        <div className="xp-body">
          <div className="xp-row">
            <h3 className="xp-title">
              <Both full={e.role} short={e.roleShort} />
            </h3>
            <span className="xp-dates">
              {fmt(e.start)} – {e.end ? fmt(e.end) : "Present"}
            </span>
          </div>
          <div className="xp-row">
            <p className="xp-sub">
              {e.orgUrl ? (
                <a href={e.orgUrl} target="_blank" rel="noopener noreferrer">
                  <Both full={e.org} short={e.orgShort} />
                </a>
              ) : (
                <Both full={e.org} short={e.orgShort} />
              )}
              {e.kind && <span className="xp-kind"> · {e.kind}</span>}
            </p>
            <span className="xp-dur">{duration(e.start, e.end)}</span>
          </div>
        </div>
      </div>

    </li>
  );
}

/** The list of entries (all, or the newest `limit`). */
export function ExperienceList({ limit }: { limit?: number }) {
  const shown = limit ? experience.slice(0, limit) : experience;
  return (
    <ol className="xp-list">
      {shown.map((e) => (
        <Entry key={`${e.org}-${e.start}`} e={e} />
      ))}
    </ol>
  );
}

/** Under the hero on Home: the newest HOME_LIMIT entries, plus a link to the
 *  full page when there are more. */
export function HomeExperience() {
  return (
    <section className="experience experience-home" id="experience">
      <h1>experience.</h1>
      <ExperienceList limit={HOME_LIMIT} />
      {hasExperiencePage && (
        <Link className="xp-all" to="/experience" viewTransition>
          all experience →
        </Link>
      )}
    </section>
  );
}

/** /experience: every entry (linked once there are more than Home shows). */
export function ExperiencePage() {
  return (
    <main className="experience-page">
      <section className="experience">
        <h1>experience.</h1>
        <ExperienceList />
      </section>
    </main>
  );
}
