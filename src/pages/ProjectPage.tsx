import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ComponentProps, CSSProperties } from "react";
import { Link, NavLink, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { FaArrowUpRightFromSquare, FaGithub } from "react-icons/fa6";
import { animate, motion, useMotionValue, useMotionValueEvent, useScroll } from "motion/react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";

import { BRANDS, artOf, bannerOf, projects } from "../data/projects";
import { getProjectDocs, type DocPage } from "../data/projectDocs";
import ProjectCard from "../components/ProjectCard";
import rehypeSections from "../utils/rehypeSections";
import rehypeGithubPeople from "../utils/rehypeGithubPeople";
import { takeCardOrigin, WIDE_QUERY } from "../utils/cardOrigin";

import "./ProjectPage.css";

/** How far (px) the cartridge reaches up into the banner before you scroll. */
const OVERLAP = 200;

// Opening a project. Wide: the cartridge drops into the pocket at INSERT_AT
// (for INSERT_MS). Small: the card grows into the banner (GROW_S), waits, slides
// out (SLIDE_S). In both, the banner's screen switches on only once the banner
// has loaded AND the animation got there, so the loading is never seen.
const INSERT_AT = 480; // just after the slide in (--open-ms in index.css)
const INSERT_MS = 140;
const GROW_S = 0.66;
const SLIDE_S = 0.45;
/** Clicking the cartridge takes you back to the Projects grid (the cartridge
 *  flies back into its slot) instead of opening the full view, while the project
 *  pages are still WIP. The banner still opens the full view. Set to false to
 *  make the cartridge open the full view again. */
const CARTRIDGE_TO_GRID = true;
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
  // corners pointing in / out
  contract: [".#...#.", "##...##", ".......", ".......", ".......", "##...##", ".#...#."],
  expand: ["##...##", "#.....#", ".......", ".......", ".......", "#.....#", "##...##"],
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
  const navigate = useNavigate();
  const [search, setSearch] = useSearchParams();
  const project = projects.find((p) => p.slug === slug);
  const docs = getProjectDocs(slug);
  // No pages for this project (or the pages are not live yet: DOCS_LIVE in
  // projectDocs.ts): show a WIP notice, through the same markdown as a page, so
  // the title, its buttons and the contents map work as on any page.
  // The same notice stands in for a missing Overview (pages but no index.md).
  const hasOverview = docs.some((d) => d.slug === "");
  const doc: DocPage | undefined =
    docs.find((d) => d.slug === page.toLowerCase()) ??
    (project && (docs.length === 0 || (page === "" && !hasOverview))
      ? {
          slug: "",
          label: "Overview",
          content: `# ${project.title}\n\n**WIP.** This page is still being written.\n\n${project.description}`,
        }
      : undefined);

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

  // ---- full view: the screen grows to fill the window, pushing the page down ----
  // Click the banner: the art, uncropped. Push the cartridge: the demo if the
  // project has one, else the art. Esc, ✕ or the cartridge again closes it.
  const [full, setFull] = useState<"art" | "demo" | null>(null);
  const [artIndex, setArtIndex] = useState(0);
  const [demoStarted, setDemoStarted] = useState(false);
  // FIT: show the whole art (black bars) instead of filling the screen (cropped)
  const [fit, setFit] = useState(false);
  const art = project ? artOf(project) : [];

  const openFull = (mode: "art" | "demo", started = false) => {
    setFull(mode);
    setArtIndex(0);
    setDemoStarted(started);
    if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const closeFull = () => setFull(null);
  // Clicking the cartridge: "in" = lift, hold, jam down hard, and on impact the
  // full view opens; "out" = it pops up and the full view closes.
  const JAM_IMPACT = 290; // ms into the jam (ProjectPage.css: cart-jam, 70% of 420ms)
  const [jam, setJam] = useState<"in" | "out" | null>(null);
  const [glow, setGlow] = useState(false); // light from the slot, longer than the jam
  const jamTimers = useRef<number[]>([]);
  useEffect(() => () => jamTimers.current.forEach(clearTimeout), []);

  // push the cartridge in; the full view opens on impact
  const insertCartridge = (mode: "art" | "demo", started = false) => {
    setJam("in");
    setGlow(true);
    later(JAM_IMPACT, () => openFull(mode, started));
    later(440, () => setJam(null));
    later(JAM_IMPACT + 1400 + 50, () => setGlow(false)); // after the light from the slot fades (ProjectPage.css: slot-light)
  };
  const later = (ms: number, fn: () => void) => jamTimers.current.push(window.setTimeout(fn, ms));

  const pushCartridge = () => {
    if (jam) return;
    if (full) {
      setJam("out");
      closeFull();
      later(260, () => setJam(null));
    } else {
      if (CARTRIDGE_TO_GRID) {
        navigate("/projects", { viewTransition: true });
        return;
      }
      insertCartridge(project?.play ? "demo" : "art");
    }
  };

  // TRY NOW: straight into the demo. Already in the full view: just switch to it.
  const tryNow = () => {
    if (jam) return;
    // (small windows have no cartridge on screen to push)
    if (full || !window.matchMedia(WIDE_QUERY).matches) openFull("demo", true);
    else insertCartridge("demo", true);
  };

  // ?try (the card's demo link): press TRY NOW once the cartridge has slid in,
  // then drop ?try, so that the same link works again.
  const wantsTry = search.has("try") && !!project?.play?.tryNow;
  useEffect(() => {
    if (!wantsTry) return;
    const t = window.setTimeout(() => {
      setSearch({}, { replace: true });
      tryNow();
    }, INSERT_AT + INSERT_MS + 100);
    return () => clearTimeout(t);
  }, [slug, wantsTry]);

  // Opening the full view (or switching ART / DEMO) moves keyboard focus into it,
  // onto PRESS START or the viewer, so Enter presses START instead of the cartridge.
  const viewerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!full) return;
    const v = viewerRef.current;
    (v?.querySelector<HTMLElement>(".pp-demo-title") ?? v)?.focus({ preventScroll: true });
  }, [full]);

  // keys in the full view: Esc closes, ← → change art (Enter: the focused button)
  useEffect(() => {
    if (!full) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeFull();
      else if (full === "art" && (e.key === "f" || e.key === "F")) setFit((v) => !v);
      else if (full === "art" && art.length > 1 && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
        const step = e.key === "ArrowRight" ? 1 : -1;
        setArtIndex((i) => (i + step + art.length) % art.length);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [full, art.length]);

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

  // In the full view the cartridge does not reach up into the screen (it would
  // cover the art): it sits below it, its top peeking out under the screen.
  const fullRef = useRef(false);
  useLayoutEffect(() => {
    fullRef.current = !!full;
  }, [full]);
  const asideTarget = () => {
    const wide = window.matchMedia(WIDE_QUERY).matches;
    const progress = Math.min(window.scrollY / bannerTravel(), 1);
    return wide && !fullRef.current ? -OVERLAP * (1 - progress) : 0;
  };
  useEffect(() => {
    animate(asideY, asideTarget(), { duration: 0.65, ease: [0.16, 1, 0.3, 1] });
  }, [full]);

  const updateAsideY = () => {
    const wide = window.matchMedia(WIDE_QUERY).matches;
    const progress = Math.min(window.scrollY / bannerTravel(), 1);
    asideY.set(wide && !fullRef.current ? -OVERLAP * (1 - progress) : 0);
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

    setFull(null); // a new project starts with the normal banner
    setFit(false);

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
  }, [doc?.content]);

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
  }, [doc?.content]);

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

  const pageLinks = [
    // pages but no index.md: the Overview (the WIP notice) still gets a link
    ...(docs.length && !hasOverview ? [{ to: base, label: "Overview" }] : []),
    ...docs.map((d) => ({ to: d.slug ? `${base}/${d.slug}` : base, label: d.label })),
  ];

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
              {project.demo?.startsWith("/") ? (
                <Link to={project.demo} onClick={() => setPopup(null)}>
                  <FaArrowUpRightFromSquare /> Live demo
                </Link>
              ) : project.demo && (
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
      className={`project-page${grow ? " is-growing" : ""}${screenOn ? " screen-on" : ""}${full ? " is-full" : ""}${full === "art" && fit ? " is-fit" : ""}`}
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
            // every value in both steps: motion animates a value left out back to
            // its starting value (here the card's size), which made it shrink
            growPhase === "slide"
              ? { x: grow.to.left, y: grow.to.top - grow.to.height - 40, width: grow.to.width, height: grow.to.height }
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

      <div
        className="pp-banner"
        ref={bannerRef}
        style={{ "--accent": BRANDS[project.brand].color } as CSSProperties}
        {...(!full && {
          role: "button",
          tabIndex: 0,
          "aria-label": "Open the full view",
          onClick: () => openFull("art"),
          onKeyDown: (e: { key: string }) => e.key === "Enter" && openFull("art"),
        })}
      >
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

        {full && (
          <div className="pp-viewer" ref={viewerRef} tabIndex={-1}>
            {/* art 1 is the banner itself: the live screen behind just grows, nothing
                new loads. Only the other art is drawn here, over it. */}
            {full === "art" ? (
              artIndex > 0 && (
              <div className="pp-art" key={art[artIndex]}>
                {isVideo(art[artIndex]) ? (
                  <video autoPlay muted loop playsInline src={art[artIndex]} />
                ) : (
                  <img src={art[artIndex]} alt={`${project.title} art ${artIndex + 1}`} />
                )}
              </div>
              )
            ) : (
              <div className="pp-demo">
                {!demoStarted ? (
                  // title screen: the live banner behind, dimmed, as menu art
                  <button type="button" className="pp-demo-title" onClick={() => setDemoStarted(true)}>
                    <span className="pp-demo-name">{project.title}</span>
                    <span className="pp-demo-start">PRESS START</span>
                    <span className="pp-demo-mobile">BEST ON DESKTOP</span>
                  </button>
                ) : project.play?.src ? (
                  <iframe className="pp-demo-frame" src={project.play.src} title={`${project.title} demo`} allow="fullscreen" />
                ) : (
                  <div className="pp-demo-empty">
                    <span className="pp-demo-name">NO WEB BUILD YET</span>
                    <p>The browser version of {project.title} is on its way.</p>
                    <button type="button" onClick={() => setDemoStarted(false)}>
                      ◄ BACK TO TITLE
                    </button>
                  </div>
                )}
                {project.play?.controls && <div className="pp-demo-controls">{project.play.controls}</div>}
              </div>
            )}

            <div className="pp-viewer-bar">
              {project.play && (
                <div className="pp-viewer-modes" role="group" aria-label="Show">
                  <button
                    type="button"
                    className={full === "art" ? "active" : ""}
                    onClick={() => setFull("art")}
                  >
                    ART
                  </button>
                  <button
                    type="button"
                    className={full === "demo" ? "active" : ""}
                    onClick={() => {
                      setFull("demo");
                      setDemoStarted(false);
                    }}
                  >
                    DEMO
                  </button>
                </div>
              )}
              {full === "art" && (
                <button
                  type="button"
                  className="pp-viewer-fit"
                  aria-pressed={fit}
                  aria-label={fit ? "Fill the screen (F)" : "Show the whole image (F)"}
                  title={fit ? "Fill the screen (F)" : "Show the whole image (F)"}
                  onClick={() => setFit((v) => !v)}
                >
                  {/* filling: contract to fit / fitted: expand to fill */}
                  <PixelIcon name={fit ? "expand" : "contract"} />
                </button>
              )}
              <button type="button" className="pp-viewer-close" aria-label="Close" onClick={closeFull}>
                ✕
              </button>
            </div>

            {full === "art" && art.length > 1 && (
              <div className="pp-art-nav">
                <button
                  type="button"
                  aria-label="Previous"
                  onClick={() => setArtIndex((i) => (i - 1 + art.length) % art.length)}
                >
                  ◄
                </button>
                <span>
                  {artIndex + 1} / {art.length}
                </span>
                <button
                  type="button"
                  aria-label="Next"
                  onClick={() => setArtIndex((i) => (i + 1) % art.length)}
                >
                  ►
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <div className={`pp-layout${leftHidden ? " left-hidden" : ""}`}>
        <motion.aside className="pp-left" style={{ y: asideY }}>
          {/* key: the insert animation plays again for each new project */}
          {/* --accent: the pocket's light glows in the cartridge's colour */}
          {/* click: push the cartridge in (full view) / eject it (close) */}
          <div
            className="pp-cartridge"
            key={project.slug}
            style={{ "--accent": BRANDS[project.brand].color } as CSSProperties}
            role="button"
            tabIndex={0}
            aria-pressed={!!full}
            aria-label={
              full
                ? "Eject the cartridge (close the full view)"
                : CARTRIDGE_TO_GRID
                  ? "Back to all projects"
                  : "Push the cartridge in (full view)"
            }
            onClick={pushCartridge}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), pushCartridge())}
          >
            {/* .pp-jam: the click animations (thud), .pp-jam-card: the cartridge's lift / jam */}
            <div className={`pp-jam${jam ? ` is-jam-${jam}` : ""}${glow ? " is-glowing" : ""}`}>
              <div className="pp-jam-card">
                <ProjectCard project={project} link={false} />
              </div>
              {/* light rising out of the slot on impact */}
              <div className="pp-glow" aria-hidden>
                <div className="pp-glow-beam" />
              </div>
              <div className="pp-pocket" aria-hidden />
            </div>
          </div>

          <h1 className="pp-title">{project.title}</h1>

          {project.play?.tryNow && full !== "demo" && (
            <button type="button" className="pp-try" onClick={tryNow}>
              TRY NOW
            </button>
          )}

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
          {project.play?.tryNow && full !== "demo" && (
            <button type="button" className="pp-try pp-try-narrow" onClick={tryNow}>
              TRY NOW
            </button>
          )}
          {doc ? (
            <Markdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeSlug, rehypeMarkTitle, rehypeGithubPeople, rehypeSections]}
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
