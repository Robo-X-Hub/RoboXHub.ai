import EditorialHomeHero from './EditorialHomeHero.jsx';
import { ReviewPartners } from './ReviewHome.jsx';
import { articles, productResultsHref } from '../lib/site-paths.js';
import './editorial-home.css';

const forum = 'https://forum.roboxhub.ai';
const quickstart = articles.find(({ href }) => href === '/wiki/orbbec-gemini-2-quickstart/index.html');
const [depthMask, instantHmr, voxelCloud] = ['depth-mask', 'gemini-2-instanthmr', 'voxel-cloud']
  .map(slug => articles.find(project => project.kind === 'project' && project.slug === slug));
const stories = [
  { ...quickstart, tile: 'SDK', topic: 'Getting started', kind: 'Wiki' },
  { ...instantHmr, tile: 'POSE', topic: 'Pose estimation', kind: 'Project' },
  { ...voxelCloud, tile: '3D', topic: 'Point clouds', kind: 'Project' },
];
const dateFormat = new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short', timeZone: 'UTC' });

function ArticleDetails({ story }) {
  return <>
    <div className="rx-editorial-tags"><span>{story.topic}</span><span>{story.kind}</span></div>
    <h3><a href={story.href}>{story.title}</a></h3>
    <p>{story.summary}</p>
  </>;
}

export default function EditorialHome() {
  return (
    <div className="rx-editorial-home">
      <EditorialHomeHero />
      <ReviewPartners headingId="editorial-partners" />

      <section id="featured-projects" className="rx-editorial-featured" aria-labelledby="editorial-featured">
        <h2 id="editorial-featured">Featured</h2>
        <div className="rx-editorial-grid">
          <article className="rx-editorial-lead">
            <a className="rx-editorial-cover" href={depthMask.href} aria-label={'Open ' + depthMask.title}>
              {depthMask.image ? <img src={depthMask.image} alt="" /> : <span aria-hidden="true">DEPTH → MASK</span>}
            </a>
            <ArticleDetails story={{ ...depthMask, topic: 'Depth sensing', kind: 'Project' }} />
          </article>
          <div className="rx-editorial-list">
            {stories.map(story => (
              <article className="rx-editorial-story" key={story.href}>
                <div className="rx-editorial-tile" aria-hidden="true">
                  {story.image ? <img src={story.image} alt="" loading="lazy" /> : story.tile}
                </div>
                <div>
                  <ArticleDetails story={story} />
                  {story.published && <time dateTime={story.published}>{dateFormat.format(new Date(story.published))}</time>}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="rx-editorial-join" aria-labelledby="editorial-join">
        <div>
          <h2 id="editorial-join">Join RoboXHub</h2>
          <p>Discuss projects and share what you build with other robotics developers.</p>
        </div>
        <a href={forum + '/signup'}>Create an account <span aria-hidden="true">→</span></a>
      </section>

      <footer className="rx-editorial-footer">
        <section>
          <h2>About RoboXHub</h2>
          <p>Hardware, technical documentation and projects for robotics developers.</p>
        </section>
        <nav aria-label="Explore">
          <h2>Explore</h2>
          <a href="/products/index.html">Hardware</a>
          <a href="/wiki/index.html">Technical documentation</a>
          <a href={forum}>Projects</a>
        </nav>
        <nav aria-label="Hardware categories">
          <h2>Categories</h2>
          <a href={productResultsHref({ category: 'camera' })}>Depth cameras</a>
          <a href={productResultsHref({ category: 'lidar' })}>LiDAR</a>
          <a href="/products/brands/index.html">Brands</a>
        </nav>
        <nav aria-label="Community">
          <h2>Community</h2>
          <a href={forum}>Forum</a>
          <a href={forum + '/c/community-projects/5'}>Community Projects</a>
          <a href={forum + '/signup'}>Sign up</a>
        </nav>
      </footer>
    </div>
  );
}
