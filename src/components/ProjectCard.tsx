import type { CSSProperties } from "react";
import type { Project } from "../data/projects";
import { BRANDS } from "../data/projects";
import { FaGithub, FaArrowUpRightFromSquare } from "react-icons/fa6";
import { Link } from "react-router-dom";

import "./ProjectCard.css";

type ProjectCardProps = {
  project: Project;
  /** false on the project page itself, where the card is not a link */
  link?: boolean;
};

function ProjectCard({ project, link = true }: ProjectCardProps) {
  const brand = BRANDS[project.brand];
  const BrandIcon = brand.icon;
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

                  {project.demo && (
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
      to={`/projects/${project.slug}`}
      className="cartridge-link"
      viewTransition
    >
      {card}
    </Link>
  );
}

export default ProjectCard;
