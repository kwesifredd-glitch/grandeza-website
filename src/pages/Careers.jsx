import AntigravityShapes from '../components/AntigravityShapes';
import useSEO from '../hooks/useSEO';

const WHATSAPP_NUMBER = '233548330807';
const CAREERS_EMAIL = 'info@grandezaconstr.com';

const JOBS = [
    { title: 'Subcontractor', type: 'Contract' },
    { title: 'Engineers', type: 'Full Time' },
    { title: 'Project Managers', type: 'Full Time' },
    { title: 'Foremen', type: 'Full Time' },
];

const whatsappLink = (role) =>
    `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Hello Grandeza Construction, I would like to apply for the ${role} position.`)}`;

const emailLink = (role) =>
    `mailto:${CAREERS_EMAIL}?subject=${encodeURIComponent(`Application: ${role}`)}&body=${encodeURIComponent(`Hello Grandeza Construction,\n\nI would like to apply for the ${role} position. My CV is attached.\n\n`)}`;

const Careers = () => {
    useSEO({
        title: 'Careers',
        description: 'Join Grandeza Construction Limited — Ghana’s premier building and civil engineering firm. Explore career opportunities and build your future with our expert team.',
        canonicalPath: '/careers',
        keywords: 'construction jobs Ghana, civil engineering careers, Grandeza careers, building contractor jobs Accra',
        image: 'https://www.grandezaconstr.com/images/grandeza-team-site.jpg',
    });

    return (
        <>
            {/* Page Header */}
            <section className="hero hero-page careers-hero" style={{
                background: 'linear-gradient(rgba(19, 36, 66, 0.62), rgba(19, 36, 66, 0.62)), url(/images/careers-hero-engineer.jpg)',
                backgroundSize: 'cover',
                backgroundPosition: 'center'
            }}>
                <AntigravityShapes />
                <div className="container text-center">
                    <div className="hero-content" style={{ margin: '0 auto' }}>
                        <h1 className="heading-xl">Join Our <span style={{ color: 'var(--primary-color)' }}>Team</span></h1>
                        <p className="text-lead" style={{ color: 'rgba(255,255,255,0.8)' }}>Build your career with Ghana's leading construction firm</p>
                    </div>
                </div>
            </section>

            {/* Intro & Benefits */}
            <section className="section-padding">
                <div className="container">
                    <div className="about-grid">
                        <div className="about-text">
                            <span className="section-subtitle">WHY WORK WITH US</span>
                            <h2 className="heading-lg">Culture of Excellence</h2>
                            <p>
                                At Grandeza Construction, we believe our people are our greatest asset. We foster a culture of safety, innovation, and professional growth where every team member is valued.
                            </p>
                            <p>
                                Join a team that is passionate about building sustainable infrastructure that empowers communities. We offer competitive benefits, continuous training, and clear paths for career advancement.
                            </p>
                            <div className="careers-perks" style={{ marginTop: '30px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                                <div style={{ padding: '20px', background: 'var(--light-gray)', border: '1px solid var(--border-color)' }}>
                                    <h4 style={{ marginBottom: '10px', color: 'var(--primary-color)' }}><i className="fas fa-graduation-cap"></i> Training</h4>
                                    <p style={{ fontSize: '0.938rem', color: 'var(--text-light)', margin: 0 }}>Professional development programs</p>
                                </div>
                                <div style={{ padding: '20px', background: 'var(--light-gray)', border: '1px solid var(--border-color)' }}>
                                    <h4 style={{ marginBottom: '10px', color: 'var(--primary-color)' }}><i className="fas fa-shield-alt"></i> Safety</h4>
                                    <p style={{ fontSize: '0.938rem', color: 'var(--text-light)', margin: 0 }}>Industry-leading safety standards</p>
                                </div>
                            </div>
                        </div>
                        <div>
                            <img loading="lazy" decoding="async" src="/images/grandeza-engineers-team.jpg" alt="Team Work" style={{ width: '100%', height: '550px', objectFit: 'cover' }} />
                        </div>
                    </div>
                </div>
            </section>

            {/* Current Openings */}
            <section className="section-padding" style={{ backgroundColor: 'var(--light-gray)' }}>
                <div className="container">
                    <div className="section-header">
                        <span className="section-subtitle">OPPORTUNITIES</span>
                        <h2 className="heading-lg">Current Job Openings</h2>
                    </div>

                    <div style={{ marginTop: '50px', display: 'grid', gap: '25px' }}>
                        {JOBS.map((job) => (
                        <div key={job.title} className="job-card" style={{ background: 'white', padding: '40px', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '30px', transition: 'var(--transition)' }}
                            onMouseEnter={(e) => e.currentTarget.style.borderLeft = '5px solid var(--primary-color)'}
                            onMouseLeave={(e) => e.currentTarget.style.borderLeft = '1px solid var(--border-color)'}>
                            <div>
                                <h3 style={{ fontSize: '1.625rem', marginBottom: '12px', fontWeight: 700 }}>{job.title}</h3>
                                <div style={{ display: 'flex', gap: '30px', flexWrap: 'wrap', marginTop: '12px' }}>
                                    <span style={{ color: 'var(--text-light)', fontSize: '0.938rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <i className="fas fa-map-marker-alt" style={{ color: 'var(--primary-color)' }}></i> Accra, Ghana
                                    </span>
                                    <span style={{ color: 'var(--text-light)', fontSize: '0.938rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <i className="fas fa-clock" style={{ color: 'var(--primary-color)' }}></i> {job.type}
                                    </span>
                                </div>
                            </div>
                            <div className="job-apply" style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                                <a href={whatsappLink(job.title)} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                                    <i className="fab fa-whatsapp" aria-hidden="true"></i> Apply on WhatsApp
                                </a>
                                <a href={emailLink(job.title)} className="btn btn-outline-dark">
                                    <i className="fas fa-envelope" aria-hidden="true"></i> Apply by Email
                                </a>
                            </div>
                        </div>
                        ))}
                    </div>
                    <p style={{ textAlign: 'center', marginTop: '35px', color: 'var(--text-light)' }}>
                        Send your CV to <a href="mailto:info@grandezaconstr.com" style={{ color: 'var(--primary-color)', fontWeight: 600 }}>info@grandezaconstr.com</a> or WhatsApp <a href="https://wa.me/233548330807" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary-color)', fontWeight: 600 }}>+233 54 833 0807</a>.
                    </p>
                </div>
            </section>
        </>
    );
};

export default Careers;
