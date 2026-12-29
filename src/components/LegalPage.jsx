import AntigravityShapes from './AntigravityShapes';

// Shared layout for the Privacy Policy and Terms of Use pages.
const LegalPage = ({ title, updated, children }) => (
    <>
        <section className="hero hero-page" style={{
            background: 'linear-gradient(rgba(19, 36, 66, 0.9), rgba(19, 36, 66, 0.9)), url(/images/grandeza-team-site.jpg)',
            backgroundSize: 'cover',
            backgroundPosition: 'center'
        }}>
            <AntigravityShapes />
            <div className="container text-center">
                <div className="hero-content" style={{ margin: '0 auto' }}>
                    <h1 className="heading-xl">{title}</h1>
                    <p className="text-lead" style={{ color: 'rgba(255,255,255,0.8)' }}>Last updated: {updated}</p>
                </div>
            </div>
        </section>

        <section className="section-padding">
            <div className="container">
                <article className="legal-content">
                    {children}
                </article>
            </div>
        </section>
    </>
);

export default LegalPage;
