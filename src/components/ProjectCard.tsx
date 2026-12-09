import type { Project } from '../data/projects';
import { GitHubIcon } from './Icons';

// The whole card links to the project's main destination: the live demo, else the code, else the write-up.
function primaryLink(links: Project['links']): string | undefined {
    return links.demo ?? links.code ?? links.writeup;
}

export default function ProjectCard({ project, wide = false }: { project: Project; wide?: boolean }) {
    const href = primaryLink(project.links);
    // Links within this site (a #tab or a page like /highwire/), and Joel's own game site, stay in the same window.
    const internal = !!href && (href.startsWith('#') || href.startsWith('/') || href.startsWith('https://playhighwire.com'));
    // "owner/repo" when the card's only destination is a GitHub repository.
    const repo = !project.links.demo && href?.startsWith('https://github.com/')
        ? href.replace('https://github.com/', '').replace(/\/$/, '')
        : undefined;
    const className = 'card' + (wide ? ' card-wide' : '') + (href ? ' card-link' : '');

    const content = (
        <>
            <div className='card-cover'>
                {project.cover ? (
                    <img src={project.cover} alt='' loading='lazy' />
                ) : repo ? (
                    // Code-only project: a GitHub-style cover so it's clear the card opens the repo.
                    <div className='cover-code' aria-hidden='true'>
                        <GitHubIcon />
                        <span className='cover-repo'>{repo}</span>
                        <span className='cover-code-label'>View code on GitHub</span>
                    </div>
                ) : (
                    <div className='cover-type' aria-hidden='true'>
                        <span>{project.title}</span>
                    </div>
                )}
            </div>
            <div className='card-body'>
                <div className='card-top'>
                    <span className='card-cat'>{project.category}</span>
                    {project.inProgress && <span className='badge'>In progress</span>}
                    {project.year && <span className='card-year'>{project.year}</span>}
                </div>
                <h3>{project.title}</h3>
                <p className='card-tagline'>{project.tagline}</p>
                <ul className='chips chips-sm' aria-label='Built with'>
                    {project.stack.map((s) => <li key={s} className='chip'>{s}</li>)}
                </ul>
            </div>
        </>
    );

    if (!href) {
        return <article className={className} data-category={project.category}>{content}</article>;
    }
    return (
        <a
            className={className}
            data-category={project.category}
            href={href}
            {...(internal ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
        >
            {content}
        </a>
    );
}
