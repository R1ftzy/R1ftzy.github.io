import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ComponentProps } from "react";
import { Link, NavLink, useParams } from "react-router-dom";
import { motion, useMotionValue, useMotionValueEvent, useScroll } from "motion/react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";

import { projects } from "../data/projects";
import { getProjectDocs } from "../data/projectDocs";
import ProjectCard from "../components/ProjectCard";
import rehypeSections from "../utils/rehypeSections";

import "./ProjectPage.css";

/** How far (px) the cartridge reaches up into the banner before you scroll. */
const OVERLAP = 200;
/** Below this width the page is one column and nothing is sticky. */
const WIDE_QUERY = "(min-width: 1000px)";

type Heading = { id: string; text: string; level: number };

const isVideo = (src: string) => /\.(mp4|webm)$/i.test(src);

function ProjectPage() {
  const { slug = "", page = "" } = useParams();
  const project = projects.find((p) => p.slug === slug);
  const docs = getProjectDocs(slug);
  const doc = docs.find((d) => d.slug === page.toLowerCase());

  const bannerRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLElement>(null);

  const [headings, setHeadings] = useState<Heading[]>([]);
  const [activeId, setActiveId] = useState("");

  // ---- cartridge slide: from straddling the banner edge to fully in the sidebar ----
  const { scrollY } = useScroll();
  const asideY = useMotionValue(-OVERLAP);

  // How far you scroll before the banner is gone (it reaches up under the
  // navbar, so that part does not count).
  const bannerTravel = () => {
    const banner = bannerRef.current?.offsetHeight ?? 0;
    const nav = document.querySelector<HTMLElement>(".navbar")?.offsetHeight ?? 0;
    return Math.max(banner - nav, 1);
  };

  const updateAsideY = () => {
    const wide = window.matchMedia(WIDE_QUERY).matches;
    const progress = Math.min(window.scrollY / bannerTravel(), 1);
    asideY.set(wide ? -OVERLAP * (1 - progress) : 0);
  };

  useMotionValueEvent(scrollY, "change", updateAsideY);

  useEffect(() => {
    window.addEventListener("resize", updateAsideY);
    return () => window.removeEventListener("resize", updateAsideY);
  });

  // Navbar height -> --nav-h, so sticky columns sit right under it.
  useLayoutEffect(() => {
    const nav = document.querySelector<HTMLElement>(".navbar");
    if (!nav) return;
    const set = () =>
      document.documentElement.style.setProperty("--nav-h", `${nav.offsetHeight}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(nav);
    return () => ro.disconnect();
  }, []);

  // New project: start at the top (layout effect, so the view transition sees it).
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    updateAsideY();
  }, [slug]);

  // New page in the same project: if the banner is already gone, keep it gone
  // and show the top of the new page.
  useLayoutEffect(() => {
    const travel = bannerTravel();
    if (window.scrollY > travel) {
      window.scrollTo({ top: travel, behavior: "instant" });
    }
  }, [page]);

  // ---- contents map: read headings from the rendered markdown ----
  useEffect(() => {
    const body = bodyRef.current;
    if (!body) {
      setHeadings([]);
      return;
    }
    const found = [...body.querySelectorAll<HTMLElement>("h1[id], h2[id], h3[id]")].map(
      (el) => ({ id: el.id, text: el.textContent ?? "", level: Number(el.tagName[1]) }),
    );
    setHeadings(found);
    setActiveId(found[0]?.id ?? "");
  }, [doc]);

  // Sticky headings stack under each other: h2 sticks below the h1, h3 below both.
  // Their heights go into --h1-h / --h2-h on the body.
  useLayoutEffect(() => {
    const body = bodyRef.current;
    if (!body) return;
    const measure = () => {
      for (const tag of ["h1", "h2"]) {
        const el = body.querySelector<HTMLElement>(tag);
        body.style.setProperty(`--${tag}-h`, `${el?.offsetHeight ?? 0}px`);
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(body);
    return () => ro.disconnect();
  }, [doc]);

  // Active heading = last one that has passed the top of the screen.
  useEffect(() => {
    if (headings.length === 0) return;
    const onScroll = () => {
      const navH = parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue("--nav-h") || "0",
      );
      // A heading is current once it reaches its stuck spot under the h1.
      const h1 = bodyRef.current?.querySelector<HTMLElement>("h1");
      const stackTop = h1 ? parseFloat(getComputedStyle(h1).top) + h1.offsetHeight : navH;
      let current = headings[0].id;
      for (const h of headings) {
        const el = document.getElementById(h.id);
        if (el && el.getBoundingClientRect().top <= stackTop + 8) current = h.id;
      }
      setActiveId(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [headings]);

  if (!project) {
    return (
      <main className="project-missing">
        <h1>Project not found</h1>
        <p>
          <Link to="/projects">Back to projects</Link>
        </p>
      </main>
    );
  }

  const banner = project.banner ?? project.video ?? project.image;
  const base = `/projects/${project.slug}`;

  // Relative links in markdown ("changelog", "01-changelog.md", "index.md#setup")
  // go to pages of this project; everything else is a normal link.
  const MdLink = ({ href = "", children, ...rest }: ComponentProps<"a">) => {
    if (/^([a-z]+:|\/\/|#)/i.test(href)) {
      const external = !href.startsWith("#");
      return (
        <a
          href={href}
          {...(external && { target: "_blank", rel: "noopener noreferrer" })}
          {...rest}
        >
          {children}
        </a>
      );
    }
    if (href.startsWith("/")) return <Link to={href}>{children}</Link>;

    const [path, hash] = href.split("#");
    const name = path.replace(/\.md$/i, "").replace(/^\d+-/, "").toLowerCase();
    const to = name === "" || name === "index" ? base : `${base}/${name}`;
    return <Link to={hash ? `${to}#${hash}` : to}>{children}</Link>;
  };

  return (
    <div className="project-page">
      <div className="pp-banner" ref={bannerRef}>
        {banner &&
          (isVideo(banner) ? (
            <video autoPlay muted loop playsInline src={banner} />
          ) : (
            <img src={banner} alt="" />
          ))}
      </div>

      <div className="pp-layout">
        <motion.aside className="pp-left" style={{ y: asideY }}>
          <div className="pp-cartridge">
            <ProjectCard project={project} link={false} />
          </div>

          <h1 className="pp-title">{project.title}</h1>

          {docs.length > 0 && (
            <nav className="pp-pages" aria-label="Pages">
              <h2>Pages</h2>
              <ul>
                {docs.map((d) => (
                  <li key={d.slug}>
                    <NavLink to={d.slug ? `${base}/${d.slug}` : base} end>
                      {d.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </motion.aside>

        <article className="pp-body md-body" ref={bodyRef}>
          {doc ? (
            <Markdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeSlug, rehypeSections]}
              components={{ a: MdLink }}
            >
              {doc.content}
            </Markdown>
          ) : page ? (
            <p>
              No page called “{page}”. <Link to={base}>Back to overview</Link>
            </p>
          ) : (
            <p>{project.description}</p>
          )}
        </article>

        <aside className="pp-right">
          {headings.length > 0 && (
            <nav aria-label="Contents">
              <h2>Contents</h2>
              <ul>
                {headings.map((h) => (
                  <li key={h.id} className={`lvl-${h.level}`}>
                    <a href={`#${h.id}`} className={h.id === activeId ? "active" : ""}>
                      {h.text}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </aside>
      </div>
    </div>
  );
}

export default ProjectPage;
