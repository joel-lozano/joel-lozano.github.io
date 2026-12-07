import ProjectCard from '../components/ProjectCard';
import { projects, sortProjects } from '../data/projects';

export default function Projects() {
    const sorted = sortProjects(projects);
    const featured = sorted.find((p) => p.featured);
    const rest = sorted.filter((p) => p !== featured);

    return (
        <section className='slide projects-page' aria-labelledby='projects-title'>
            <div className='slide-inner'>
                <div className='projects-head'>
                    <h1 id='projects-title'>Projects</h1>
                </div>

                {featured && <ProjectCard project={featured} wide />}

                <div className='card-grid'>
                    {rest.map((p) => <ProjectCard key={p.slug} project={p} />)}
                </div>
            </div>
        </section>
    );
}
