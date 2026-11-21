import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ComponentProps, CSSProperties } from "react";
import { Link, NavLink, useParams } from "react-router-dom";
import { FaArrowUpRightFromSquare, FaGithub } from "react-icons/fa6";
import { motion, useMotionValue, useMotionValueEvent, useScroll } from "motion/react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";

import { BRANDS, bannerOf, projects } from "../data/projects";
import { getProjectDocs } from "../data/projectDocs";
import ProjectCard from "../components/ProjectCard";
import rehypeSections from "../utils/rehypeSections";
import { takeCardOrigin, WIDE_QUERY } from "../utils/cardOrigin";

import "./ProjectPage.css";

/** How far (px) the cartridge reaches up into the banner before you scroll. */
const OVERLAP = 200;

// Opening a project. Wide: the cartridge drops into the pocket at INSERT_AT
// (for INSERT_MS). Small: the card grows into the banner (GROW_S), waits, slides
// out (SLIDE_S). In both, the banner's screen switches on only once the banner
// has loaded AND the animation got there, so the loading is never seen.
const INSERT_AT = 750;
const INSERT_MS = 140;
const GROW_S = 0.66;
const SLIDE_S = 0.45;
/** Switch the screen on anyway after this long (a broken or very slow banner). */
const BOOT_TIMEOUT = 4000;

type Heading = { id: string; text: string; level: number };

const isVideo = (src: string) => /\.(mp4|webm)$/i.test(src);

// Pixel icons for the title buttons, drawn on a 7×7 grid so they sit exactly
// in the middle of the button (font glyphs like "<" sit off-center).
const PIXELS = {
  left: ["....##.", "...##..", "..##...", ".##....", "..##...", "...##..", "....##."],
  right: [".##....", "..##...", "...##..", "....##.", "...##..", "..##...", ".##...."],
  hash: ["..#.#..", "..#.#..", "#######", "..#.#..", "#######", "..#.#..", "..#.#.."],
  menu: [".......", "#######", ".......", "#######", ".......", "#######", "......."],
};

function PixelIcon({ name, className }: { name: keyof typeof PIXELS; className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 7 7"
      width="14"
      height="14"
      shapeRendering="crispEdges"
      fill="currentColor"
      aria-hidden
    >
      {PIXELS[name].flatMap((row, y) =>
        [...row].map((c, x) => (c === "#" ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" /> : null)),
      )}
    </svg>
  );
}

type HastNode = { type: string; tagName?: string; properties?: Record<string, unknown>; children?: HastNode[] };

// rehype plugin: marks the page's first top-level # heading as its main title
// (it gets the menu button). Runs before rehypeSections nests the headings.
const rehypeMarkTitle = () => (tree: HastNode) => {
  const h1 = tree.children?.find((n) => n.type === "element" && n.tagName === "h1");
  if (h1) h1.properties = { ...h1.properties, dataMainTitle: "" };
};

function ProjectPage() {
  const { slug = "", page = "" } = useParams();
  const project = projects.find((p) => p.slug === slug);
  const docs = getProjectDocs(slug);
  const doc = docs.find((d) => d.slug === page.toLowerCase());

  const bannerRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLElement>(null);

  // Small windows: a real card grows from where it was clicked into the banner.
  const [grow, setGrow] = useState<{ from: DOMRect; to: DOMRect } | null>(null);
  const [growPhase, setGrowPhase] = useState<"expand" | "wait" | "slide">("expand");

  // The screen switches on when the banner is ready AND the animation reached
  // that point (gate): the cartridge landed (wide) or the card filled the banner (small).
  const [mediaReady, setMediaReady] = useState(false);
  const [gate, setGate] = useState(false);
  const screenOn = mediaReady && gate;

  const [headings, setHeadings] = useState<Heading[]>([]);
  const [activeId, setActiveId] = useState("");

  // Buttons on the main title.
  // Left button: on a wide window ( < / > ) it hides / shows the left column,
  // on a small one ( ☰ ) it opens the pages popup.
  // Right button ( # , small windows only): opens the contents popup.
  const [leftHidden, setLeftHidden] = useState(false);
  const [popup, setPopup] = useState<"pages" | "contents" | null>(null);

  const toggleLeft = () => {
    if (window.matchMedia(WIDE_QUERY).matches) setLeftHidden((v) => !v);
    else setPopup((v) => (v === "pages" ? null : "pages"));
  };
  const toggleContents = () => setPopup((v) => (v === "contents" ? null : "contents"));

  // Any page change (link, back button) closes the popup.
  useEffect(() => setPopup(null), [slug, page]);

  // Close the popup on a click outside the title buttons / popups, or on Escape.
  useEffect(() => {
    if (!popup) return;
    const onDown = (e: PointerEvent) => {
      if (!(e.target as Element).closest?.(".pp-menu")) setPopup(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPopup(null);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [popup]);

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

    const from = takeCardOrigin();
    const banner = bannerRef.current;
    const wide = window.matchMedia(WIDE_QUERY).matches;
    const timers: number[] = [];

    // banner: not ready until it loads (or is already in the cache)
    setMediaReady(false);
    const img = banner?.querySelector("img");
    if (!banner?.querySelector("img, video") || (img?.complete && img.naturalWidth)) {
      setMediaReady(true);
    }
    timers.push(window.setTimeout(() => setMediaReady(true), BOOT_TIMEOUT));

    // gate: when the animation is ready for the screen
    setGate(false);
    if (from && banner && !wide) {
      setGrow({ from, to: banner.getBoundingClientRect() });
      setGrowPhase("expand"); // opens the gate when the card fills the banner
    } else if (wide) {
      timers.push(window.setTimeout(() => setGate(true), INSERT_AT + INSERT_MS));
    } else {
      setGate(true);
    }
    return () => timers.forEach(clearTimeout);
  }, [slug]);

  // Small windows: the grown card waits over the banner until the screen is on.
  useEffect(() => {
    if (grow && growPhase === "wait" && screenOn) setGrowPhase("slide");
  }, [grow, growPhase, screenOn]);

  const onBannerLoaded = (e: { currentTarget: HTMLImageElement | HTMLVideoElement }) => {
    const el = e.currentTarget;
    if (el instanceof HTMLImageElement) {
      el.decode().catch(() => {}).finally(() => setMediaReady(true)); // decoded, not just downloaded
    } else {
      setMediaReady(true);
    }
  };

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
    // Heading text without the menu button / popup inside the main title.
    const textOf = (el: HTMLElement) => {
      const copy = el.cloneNode(true) as HTMLElement;
      copy.querySelectorAll(".pp-menu").forEach((m) => m.remove());
      return copy.textContent ?? "";
    };
    const found = [...body.querySelectorAll<HTMLElement>("h1[id], h2[id], h3[id]")].map(
      (el) => ({ id: el.id, text: textOf(el), level: Number(el.tagName[1]) }),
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

  const banner = bannerOf(project);
  const base = `/projects/${project.slug}`;

  // Relative links in markdown ("changelog", "01-changelog.md", "index.md#setup")
  // go to pages of this project; everything else is a normal link.
  // (node: react-markdown's syntax tree node, kept off the DOM element)
  const MdLink = ({ href = "", children, node: _node, ...rest }: ComponentProps<"a"> & { node?: unknown }) => {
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

  const pageLinks = docs.map((d) => ({ to: d.slug ? `${base}/${d.slug}` : base, label: d.label }));

  // The page's main title gets the buttons (and, on small windows, their popups).
  const MdH1 = ({ children, node, ...rest }: ComponentProps<"h1"> & { node?: HastNode }) => {
    if (!node?.properties || !("dataMainTitle" in node.properties)) {
      return <h1 {...rest}>{children}</h1>;
    }
    return (
      <h1 {...rest} className="md-main-title">
        <span className="pp-menu">
          <button
            type="button"
            className="pp-menu-btn"
            aria-label={leftHidden ? "Show sidebar" : "Hide sidebar"}
            aria-expanded={popup === "pages"}
            onClick={toggleLeft}
          >
            {/* wide: < / > (CSS shows one set), small: hamburger */}
            <PixelIcon name={leftHidden ? "right" : "left"} className="icon-wide" />
            <PixelIcon name="menu" className="icon-small" />
          </button>

          {popup === "pages" && (
            <nav className="pp-menu-pop" aria-label="Pages">
              <span className="pp-menu-label">Pages</span>
              {pageLinks.map((l) => (
                <NavLink key={l.to} to={l.to} end onClick={() => setPopup(null)}>
                  {l.label}
                </NavLink>
              ))}
              <hr />
              <a href={project.github} target="_blank" rel="noopener noreferrer">
                <FaGithub /> GitHub
              </a>
              {project.demo && (
                <a href={project.demo} target="_blank" rel="noopener noreferrer">
                  <FaArrowUpRightFromSquare /> Live demo
                </a>
              )}
            </nav>
          )}
        </span>

        <span className="md-main-title-text">{children}</span>

        {headings.length > 0 && (
          <span className="pp-menu pp-menu-contents">
            <button
              type="button"
              className="pp-menu-btn"
              aria-label="Contents"
              aria-expanded={popup === "contents"}
              onClick={toggleContents}
            >
              <PixelIcon name="hash" />
            </button>

            {popup === "contents" && (
              <nav className="pp-menu-pop pp-contents-pop" aria-label="Contents">
                <span className="pp-menu-label">Contents</span>
                {headings.map((h) => (
                  <a
                    key={h.id}
                    href={`#${h.id}`}
                    className={`lvl-${h.level}${h.id === activeId ? " active" : ""}`}
                    onClick={() => setPopup(null)}
                  >
                    {h.text}
                  </a>
                ))}
              </nav>
            )}
          </span>
        )}
      </h1>
    );
  };

  return (
    <div
      className={`project-page${grow ? " is-growing" : ""}${screenOn ? " screen-on" : ""}`}
      style={{ "--insert-at": `${INSERT_AT}ms`, "--insert-ms": `${INSERT_MS}ms` } as CSSProperties}
    >
      {grow && (
        <motion.div
          className="pp-grow"
          // 1) grow to fit the banner, 2) slide up out of view (behind the navbar)
          initial={{
            x: grow.from.left,
            y: grow.from.top,
            width: grow.from.width,
            height: grow.from.height,
          }}
          animate={
            growPhase === "slide"
              ? { y: grow.to.top - grow.to.height - 40 }
              : { x: grow.to.left, y: grow.to.top, width: grow.to.width, height: grow.to.height }
          }
          transition={
            growPhase === "slide"
              ? { duration: SLIDE_S, ease: [0.55, 0, 1, 0.45] } // starts slow, leaves fast
              : { duration: GROW_S, ease: [0.16, 1, 0.3, 1] } // same curve as the wide slide
          }
          onAnimationComplete={() => {
            if (growPhase === "expand") {
              setGrowPhase("wait");
              setGate(true);
            } else if (growPhase === "slide") {
              setGrow(null);
            }
          }}
        >
          <ProjectCard project={project} link={false} />
        </motion.div>
      )}

      <div className="pp-banner" ref={bannerRef}>
        {/* The "screen": black until .screen-on, then it boots (CRT on wide windows).
            key: a new project remounts it, so it boots again, but not when you change
            page inside a project. */}
        <div className="pp-screen" key={project.slug}>
          {banner &&
            (isVideo(banner) ? (
              <video
                autoPlay
                muted
                loop
                playsInline
                src={banner}
                onLoadedData={onBannerLoaded}
                onError={() => setMediaReady(true)}
              />
            ) : (
              <img
                src={banner}
                alt=""
                onLoad={onBannerLoaded}
                onError={() => setMediaReady(true)}
              />
            ))}
        </div>
      </div>

      <div className={`pp-layout${leftHidden ? " left-hidden" : ""}`}>
        <motion.aside className="pp-left" style={{ y: asideY }}>
          {/* key: the insert animation plays again for each new project */}
          {/* --accent: the pocket's light glows in the cartridge's colour */}
          <div
            className="pp-cartridge"
            key={project.slug}
            style={{ "--accent": BRANDS[project.brand].color } as CSSProperties}
          >
            <ProjectCard project={project} link={false} />
            <div className="pp-pocket" aria-hidden />
          </div>

          <h1 className="pp-title">{project.title}</h1>

          {docs.length > 0 && (
            <nav className="pp-pages" aria-label="Pages">
              <h2>Pages</h2>
              <ul>
                {pageLinks.map((l) => (
                  <li key={l.to}>
                    <NavLink to={l.to} end>
                      {l.label}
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
              rehypePlugins={[rehypeSlug, rehypeMarkTitle, rehypeSections]}
              components={{ a: MdLink, h1: MdH1 }}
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
