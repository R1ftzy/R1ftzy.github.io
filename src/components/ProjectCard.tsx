import type { CSSProperties, MouseEvent } from "react";
import type { Project } from "../data/projects";
import { BRANDS, bannerOf } from "../data/projects";
import { FaGithub, FaArrowUpRightFromSquare } from "react-icons/fa6";
import { Link, useNavigate } from "react-router-dom";
import { preloadBanner, setCardOrigin, WIDE_QUERY } from "../utils/cardOrigin";

import "./ProjectCard.css";

type ProjectCardProps = {
  project: Project;
  /** false on the project page itself, where the card is not a link */
  link?: boolean;
};

function ProjectCard({ project, link = true }: ProjectCardProps) {
  const brand = BRANDS[project.brand];
  const BrandIcon = brand.icon;
  const navigate = useNavigate();
  const to = `/projects/${project.slug}`;

  // Small windows: no view transition (it would stretch a picture of the card).
  // Remember where the card is; the project page grows a real card from there.
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (window.matchMedia(WIDE_QUERY).matches) return; // wide: Link's own view transition
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    setCardOrigin(e.currentTarget.querySelector(".cartridge")!.getBoundingClientRect());
    navigate(to);
  };
  const card = (
      <article
        className="cartridge"
        style={
          {
            "--accent": brand.color,
            viewTransitionName: `project-${project.id}`,
            viewTransitionClass: "cartridge",
          } as CSSProperties
        }
      >
        <div className="cartridge-grips" />
        <div className="cartridge-notch" />
        <div className="cartridge-arrow" />

        <div className="cartridge-label">
          <div className="cartridge-cover">
            {project.video ? (
              <video autoPlay muted loop playsInline>
                <source src={project.video} type="video/mp4" />
              </video>
            ) : (
              project.image && <img src={project.image} alt={project.title} />
            )}

            <div className="cartridge-overlay">
              <header className="cartridge-header">
                <div className="cartridge-brand">
                  <BrandIcon
                    className={`brand-icon ${project.brand === "Go" ? "go-icon" : ""}`}
                  />
                  <div className="brand-line" />
                </div>

                <div className="cartridge-links">
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <FaGithub />
                  </a>

                  {/* a demo on this site: same tab, through the router */}
                  {project.demo?.startsWith("/") ? (
                    <Link to={project.demo} aria-label="Live Demo" onClick={(e) => e.stopPropagation()}>
                      <FaArrowUpRightFromSquare />
                    </Link>
                  ) : project.demo && (
                    <a
                      href={project.demo}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Live Demo"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <FaArrowUpRightFromSquare />
                    </a>
                  )}
                </div>
              </header>

              <div className="cartridge-info">
                <h2>{project.title}</h2>
                <p>{project.description}</p>
              </div>

              <footer className="cartridge-footer">
                <div className="accent-bar">
                  <div className="accent-stripes" />
                </div>

                <div className="cartridge-tech">
                  {project.tech.map((tech) => (
                    <span key={tech}>{tech}</span>
                  ))}
                </div>
              </footer>
            </div>
          </div>
        </div>
      </article>
  );

  if (!link) return card;

  return (
    <Link
      to={to}
      className="cartridge-link"
      viewTransition
      onClick={onClick}
      onPointerEnter={() => preloadBanner(bannerOf(project))}
      onPointerDown={() => preloadBanner(bannerOf(project))}
      onFocus={() => preloadBanner(bannerOf(project))}
    >
      {card}
    </Link>
  );
}

export default ProjectCard;
