import { useId } from 'react';
import { useLang } from '@/hooks/use-lang';
import type { Project } from '@/lib/portfolio-data';

/** A project shown under an object's text. Fields without content are left out. */
export function ProjectCard({ project }: { project: Project }) {
  const { t } = useLang();
  const titleId = useId();
  const { name, status, description, technologies, contribution, image, demoUrl, codeUrl } = project;

  return (
    <section className="project-card" aria-labelledby={titleId}>
      <div className="project-card-header">
        <h4 id={titleId}>{name}</h4>
        <div className="project-statuses">
          {status.map((item) => (
            <span key={item} className="project-status" data-status={item}>
              {t.projectStatus[item]}
            </span>
          ))}
        </div>
      </div>
      {image ? <img src={image.src} alt={image.alt} loading="lazy" /> : null}
      <p>{description}</p>
      {technologies?.length ? (
        <>
          <h5>{t.projectTechnologies}</h5>
          <ul className="tags">
            {technologies.map((tech) => (
              <li key={tech}>{tech}</li>
            ))}
          </ul>
        </>
      ) : null}
      {contribution ? (
        <>
          <h5>{t.projectContribution}</h5>
          <p>{contribution}</p>
        </>
      ) : null}
      {demoUrl || codeUrl ? (
        <div className="book-actions">
          {demoUrl ? (
            <a className="book-link" href={demoUrl} target="_blank" rel="noopener noreferrer">
              {t.projectDemo}
            </a>
          ) : null}
          {codeUrl ? (
            <a className="book-link" href={codeUrl} target="_blank" rel="noopener noreferrer">
              {t.projectCode}
            </a>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
