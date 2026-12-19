import { useLayoutEffect, useRef, useState } from "react";
import { projects } from "../data/projects";
import ProjectCard from "../components/ProjectCard";

function Projects() {
  const ref = useRef<HTMLElement>(null);
  const [columns, setColumns] = useState(1);

  // How many columns fit (index.css: .projects). Layout effect, so the first
  // paint and the page transition already have the right number of slots.
  useLayoutEffect(() => {
    const el = ref.current!;
    const measure = () => setColumns(getComputedStyle(el).gridTemplateColumns.split(" ").length);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // empty slots fill the last row
  const emptyCards = (columns - (projects.length % columns)) % columns;

  return (
    <section id="projects" className="projects" ref={ref}>
      <h1>projects.</h1>

      <div className="projects-grid">
        {projects.map((project) => (
          <ProjectCard key={project.title} project={project} />
        ))}
        {Array.from({ length: emptyCards }).map((_, i) => (
          <div key={`empty-${i}`} className="project-card--empty" />
        ))}
      </div>
    </section>
  );
}

export default Projects;
