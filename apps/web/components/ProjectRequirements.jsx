import officialProjects from '../data/official-projects.json';
import './project-requirements.css';

const models = __ROBOXHUB_CATALOG__;

export function ProjectRequirements({ slug }) {
  const project = officialProjects.find(item => item.slug === slug);
  const modelLinks = project.products.filter(sku => models[sku]).map((sku, index) =>
    <span key={sku}>{index > 0 && ', '}<a href={'/products/' + sku + '.html'}>{models[sku].name}</a></span>);
  return (
    <section className="rx-project-requirements" aria-labelledby="project-requirements">
      <h2 id="project-requirements">Before you start</h2>
      <dl>
        <div><dt>Hardware</dt><dd>{project.offline ? 'No device needed for the downloaded example' : <>{modelLinks} · {project.equipment}</>}</dd></div>
        <div><dt>Software</dt><dd>{project.software}</dd></div>
        {project.offline && modelLinks.length > 0 && <div><dt>Related device</dt><dd>{modelLinks}</dd></div>}
      </dl>
      <a href={project.start}>Start the tutorial <span aria-hidden="true">↓</span></a>
    </section>
  );
}
