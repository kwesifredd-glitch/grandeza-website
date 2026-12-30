import AntigravityShapes from '../components/AntigravityShapes';
import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MapPin, Calendar, Search, X } from 'lucide-react';
import { projectsData } from '../data/projectsData';
import useSEO from '../hooks/useSEO';

const normalize = (text) => (text || '').toString().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

const searchText = (p) => normalize([p.title, p.shortDescription, p.location, p.client, p.year, p.description].join(' '));

const Projects = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const query = searchParams.get('q') || '';

    const setQuery = (value) => {
        const next = new URLSearchParams(searchParams);
        if (value) next.set('q', value); else next.delete('q');
        setSearchParams(next, { replace: true });
    };

    const results = useMemo(() => {
        const words = normalize(query).split(/\s+/).filter(Boolean);
        if (!words.length) return projectsData;
        return projectsData.filter((p) => {
            const text = searchText(p);
            return words.every((w) => text.includes(w));
        });
    }, [query]);

    useSEO({
        title: 'Our Projects',
        description: 'Browse Grandeza Construction’s portfolio of completed and ongoing projects across Ghana — residential, commercial, government, community, civil, and healthcare infrastructure.',
        canonicalPath: '/projects',
        keywords: 'construction projects Ghana, building portfolio Ghana, civil engineering projects, completed projects Accra',
        image: 'https://www.grandezaconstr.com/images/Home-banner.jpg',
    });

    return (
        <>
            {/* Page Header */}
            <section className="hero hero-page" style={{
                background: 'linear-gradient(rgba(19, 36, 66, 0.85), rgba(19, 36, 66, 0.85)), url(/images/Home-banner.jpg)',
                backgroundSize: 'cover',
                backgroundPosition: 'center'
            }}>
                <AntigravityShapes />
                <div className="container text-center">
                    <div className="hero-content" style={{ margin: '0 auto' }}>
                        <h1 className="heading-xl">Our <span style={{ color: 'var(--primary-color)' }}>Projects</span></h1>
                        <p className="text-lead" style={{ color: 'rgba(255,255,255,0.8)' }}>
                            Explore our portfolio of completed and ongoing construction projects across Ghana
                        </p>
                    </div>
                </div>
            </section>

            {/* Projects Section */}
            <section className="section-padding">
                <div className="container">
                    {/* Search */}
                    <form className="project-search" role="search" onSubmit={(e) => e.preventDefault()}>
                        <label htmlFor="project-search-input" className="sr-only">Search projects</label>
                        <Search size={20} className="project-search-icon" aria-hidden="true" />
                        <input
                            id="project-search-input"
                            type="search"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Search by project name, place or client"
                            autoComplete="off"
                        />
                        {query && (
                            <button type="button" className="project-search-clear" onClick={() => setQuery('')} aria-label="Clear search">
                                <X size={18} aria-hidden="true" />
                            </button>
                        )}
                    </form>
                    <p className="project-search-count" aria-live="polite">
                        {query
                            ? `${results.length} ${results.length === 1 ? 'project' : 'projects'} found for “${query}”`
                            : `${projectsData.length} projects`}
                    </p>

                    {results.length === 0 && (
                        <div className="project-search-empty">
                            <p>No projects match “{query}”. Try another word, such as a town or the type of building.</p>
                            <button type="button" className="btn btn-primary" onClick={() => setQuery('')}>Show all projects</button>
                        </div>
                    )}

                    {/* Projects Grid */}
                    <div className="projects-grid">
                        {results.map((project) => (
                            <Link
                                key={project.id}
                                to={`/projects/${project.id}`}
                                className="project-card"
                            >
                                <img loading="lazy" decoding="async" src={project.mainImage} alt={project.title} />
                                <div className="project-overlay">
                                    <h3 className="project-title">{project.title}</h3>
                                    <div className="project-more">
                                        <div>
                                            <p className="project-desc">{project.shortDescription}</p>
                                            <div className="project-meta">
                                                <span><MapPin size={15} aria-hidden="true" />{project.location}</span>
                                                {project.year && <span><Calendar size={15} aria-hidden="true" />{project.year}</span>}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>

                </div>
            </section>

            {/* CTA Section */}
            <section className="cta-crane" style={{ color: 'var(--white)', textAlign: 'center' }}>
                <img className="cta-crane-img" src="/images/cta-crane.webp" alt="" aria-hidden="true" width="900" height="919" loading="lazy" decoding="async" />
                <div className="container cta-crane-inner">
                    <div className="cta-crane-text">
                        <h2 className="heading-lg" style={{ color: 'var(--white)', marginBottom: '25px' }}>
                            Ready to Start Your Project?
                        </h2>
                        <p style={{ fontSize: '1.125rem', marginBottom: '40px', color: 'rgba(255,255,255,0.95)' }}>
                            Join our list of satisfied clients and let us bring your construction vision to life.
                        </p>
                        <Link to="/contact" className="btn btn-outline" style={{
                            borderColor: 'var(--white)',
                            color: 'var(--white)',
                            padding: '18px 45px'
                        }}>
                            Get a Free Quote
                        </Link>
                    </div>
                </div>
            </section>
        </>
    );
};

export default Projects;
