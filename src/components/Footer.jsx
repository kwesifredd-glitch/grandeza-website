import { Link } from 'react-router-dom';
import { Linkedin, Facebook, Instagram, Twitter, ArrowUp } from 'lucide-react';
import { useState, useEffect } from 'react';

const Footer = () => {
    const [showTop, setShowTop] = useState(false);
    useEffect(() => {
        const onScroll = () => setShowTop(window.scrollY > 600);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <footer style={{ backgroundColor: '#1a1a1a', color: '#a0a0a0', position: 'relative' }}>
            <div className="container" style={{ paddingTop: '80px', paddingBottom: '50px' }}>
                <div className="footer-grid">
                    {/* Column 1: About */}
                    <div>
                        <Link to="/" className="footer-logo" style={{
                            marginBottom: '25px',
                            display: 'block'
                        }}>
                            <img src="/images/Grandeza-logo-landscape-white.png" alt="Grandeza Logo" style={{ height: '75px', width: 'auto' }} />
                        </Link>
                        <p style={{
                            color: '#a0a0a0',
                            lineHeight: 1.8,
                            fontSize: '0.938rem',
                            marginBottom: '35px',
                            maxWidth: '320px'
                        }}>
                            With over 10 years of experience in construction, we partner with owners and design professionals to build high-quality projects across Ghana.
                        </p>
                        <div className="social-icons" style={{ display: 'flex', gap: '12px' }}>
                            <a href="#" style={{
                                width: '40px',
                                height: '40px',
                                backgroundColor: 'rgba(255,255,255,0.05)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: '#a0a0a0',
                                transition: 'var(--transition)',
                                border: '1px solid transparent'
                            }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.backgroundColor = 'transparent';
                                    e.currentTarget.style.borderColor = 'var(--primary-color)';
                                    e.currentTarget.style.color = 'var(--primary-color)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)';
                                    e.currentTarget.style.borderColor = 'transparent';
                                    e.currentTarget.style.color = '#a0a0a0';
                                }}>
                                <Twitter size={18} />
                            </a>
                            <a href="#" style={{
                                width: '40px',
                                height: '40px',
                                backgroundColor: 'rgba(255,255,255,0.05)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: '#a0a0a0',
                                transition: 'var(--transition)',
                                border: '1px solid transparent'
                            }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.backgroundColor = 'transparent';
                                    e.currentTarget.style.borderColor = 'var(--primary-color)';
                                    e.currentTarget.style.color = 'var(--primary-color)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)';
                                    e.currentTarget.style.borderColor = 'transparent';
                                    e.currentTarget.style.color = '#a0a0a0';
                                }}>
                                <Facebook size={18} />
                            </a>
                            <a href="#" style={{
                                width: '40px',
                                height: '40px',
                                backgroundColor: 'rgba(255,255,255,0.05)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: '#a0a0a0',
                                transition: 'var(--transition)',
                                border: '1px solid transparent'
                            }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.backgroundColor = 'transparent';
                                    e.currentTarget.style.borderColor = 'var(--primary-color)';
                                    e.currentTarget.style.color = 'var(--primary-color)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)';
                                    e.currentTarget.style.borderColor = 'transparent';
                                    e.currentTarget.style.color = '#a0a0a0';
                                }}>
                                <Linkedin size={18} />
                            </a>
                            <a href="#" style={{
                                width: '40px',
                                height: '40px',
                                backgroundColor: 'rgba(255,255,255,0.05)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: '#a0a0a0',
                                transition: 'var(--transition)',
                                border: '1px solid transparent'
                            }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.backgroundColor = 'transparent';
                                    e.currentTarget.style.borderColor = 'var(--primary-color)';
                                    e.currentTarget.style.color = 'var(--primary-color)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)';
                                    e.currentTarget.style.borderColor = 'transparent';
                                    e.currentTarget.style.color = '#a0a0a0';
                                }}>
                                <Instagram size={18} />
                            </a>
                        </div>
                    </div>

                    {/* Column 2: Useful Links */}
                    <div>
                        <h4 style={{
                            color: 'var(--white)',
                            marginBottom: '30px',
                            fontSize: '1.125rem',
                            fontWeight: 700
                        }}>Useful Links</h4>
                        <ul className="footer-links" style={{ listStyle: 'none', padding: 0 }}>
                            <li style={{ marginBottom: '15px' }}>
                                <Link to="/about" style={{
                                    color: '#a0a0a0',
                                    fontSize: '0.938rem',
                                    transition: 'var(--transition)'
                                }}
                                    onMouseEnter={(e) => {
                                        e.target.style.color = 'var(--primary-color)';
                                        e.target.style.paddingLeft = '5px';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.target.style.color = '#a0a0a0';
                                        e.target.style.paddingLeft = '0';
                                    }}>About Us</Link>
                            </li>
                            <li style={{ marginBottom: '15px' }}>
                                <Link to="/services" style={{
                                    color: '#a0a0a0',
                                    fontSize: '0.938rem',
                                    transition: 'var(--transition)'
                                }}
                                    onMouseEnter={(e) => {
                                        e.target.style.color = 'var(--primary-color)';
                                        e.target.style.paddingLeft = '5px';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.target.style.color = '#a0a0a0';
                                        e.target.style.paddingLeft = '0';
                                    }}>Services</Link>
                            </li>
                            <li style={{ marginBottom: '15px' }}>
                                <Link to="/projects" style={{
                                    color: '#a0a0a0',
                                    fontSize: '0.938rem',
                                    transition: 'var(--transition)'
                                }}
                                    onMouseEnter={(e) => {
                                        e.target.style.color = 'var(--primary-color)';
                                        e.target.style.paddingLeft = '5px';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.target.style.color = '#a0a0a0';
                                        e.target.style.paddingLeft = '0';
                                    }}>Projects</Link>
                            </li>
                            <li style={{ marginBottom: '15px' }}>
                                <Link to="/blog" style={{
                                    color: '#a0a0a0',
                                    fontSize: '0.938rem',
                                    transition: 'var(--transition)'
                                }}
                                    onMouseEnter={(e) => {
                                        e.target.style.color = 'var(--primary-color)';
                                        e.target.style.paddingLeft = '5px';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.target.style.color = '#a0a0a0';
                                        e.target.style.paddingLeft = '0';
                                    }}>News</Link>
                            </li>
                            <li style={{ marginBottom: '15px' }}>
                                <Link to="/careers" style={{
                                    color: '#a0a0a0',
                                    fontSize: '0.938rem',
                                    transition: 'var(--transition)'
                                }}
                                    onMouseEnter={(e) => {
                                        e.target.style.color = 'var(--primary-color)';
                                        e.target.style.paddingLeft = '5px';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.target.style.color = '#a0a0a0';
                                        e.target.style.paddingLeft = '0';
                                    }}>Careers</Link>
                            </li>
                            <li style={{ marginBottom: '15px' }}>
                                <Link to="/contact" style={{
                                    color: '#a0a0a0',
                                    fontSize: '0.938rem',
                                    transition: 'var(--transition)'
                                }}
                                    onMouseEnter={(e) => {
                                        e.target.style.color = 'var(--primary-color)';
                                        e.target.style.paddingLeft = '5px';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.target.style.color = '#a0a0a0';
                                        e.target.style.paddingLeft = '0';
                                    }}>Contact</Link>
                            </li>
                        </ul>
                    </div>

                    {/* Column 3: Contact */}
                    <div>
                        <h4 style={{
                            color: 'var(--white)',
                            marginBottom: '30px',
                            fontSize: '1.125rem',
                            fontWeight: 700
                        }}>Contact</h4>
                        <ul style={{ listStyle: 'none', padding: 0 }}>
                            <li style={{ marginBottom: '20px', display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                                <i className="fas fa-clock" style={{ color: 'var(--primary-color)', fontSize: '1rem', marginTop: '3px' }}></i>
                                <span style={{ fontSize: '0.938rem', lineHeight: 1.6 }}>Mon - Fri: 8:00am - 5:00pm</span>
                            </li>
                            <li style={{ marginBottom: '20px', display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                                <i className="fas fa-map-marker-alt" style={{ color: 'var(--primary-color)', fontSize: '1rem', marginTop: '3px' }}></i>
                                <span style={{ fontSize: '0.938rem', lineHeight: 1.6 }}>AZ 317 Nuumo Larweh St,<br />Spintex, Accra, Ghana</span>
                            </li>
                            <li style={{ marginBottom: '20px', display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                                <i className="fas fa-phone-alt" style={{ color: 'var(--primary-color)', fontSize: '1rem', marginTop: '3px' }}></i>
                                <a href="tel:+233249723920" style={{
                                    fontSize: '0.938rem',
                                    color: '#a0a0a0',
                                    transition: 'var(--transition)'
                                }}
                                    onMouseEnter={(e) => e.target.style.color = 'var(--primary-color)'}
                                    onMouseLeave={(e) => e.target.style.color = '#a0a0a0'}>
                                    +233 24 972 3920
                                </a>
                            </li>
                            <li style={{ marginBottom: '20px', display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                                <i className="fas fa-envelope" style={{ color: 'var(--primary-color)', fontSize: '1rem', marginTop: '3px' }}></i>
                                <a href="mailto:info@grandezaconstr.com" style={{
                                    fontSize: '0.938rem',
                                    color: '#a0a0a0',
                                    transition: 'var(--transition)',
                                    wordBreak: 'break-all'
                                }}
                                    onMouseEnter={(e) => e.target.style.color = 'var(--primary-color)'}
                                    onMouseLeave={(e) => e.target.style.color = '#a0a0a0'}>
                                    info@grandezaconstr.com
                                </a>
                            </li>
                        </ul>
                    </div>

                </div>

                {/* Bottom Bar */}
                <div style={{
                    paddingTop: '30px',
                    borderTop: '1px solid rgba(255,255,255,0.05)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '20px'
                }}>
                    <p style={{
                        fontSize: '0.875rem',
                        color: '#6a6a6a',
                        margin: 0
                    }}>
                        © {new Date().getFullYear()} Grandeza Construction. All rights reserved. <span style={{ color: '#4a4a4a', margin: '0 8px' }}>|</span> Designed and built by{' '}
                        <a href="https://www.100impressions.com/" target="_blank" rel="noopener" style={{
                            color: '#9a9a9a',
                            transition: 'var(--transition)'
                        }}
                            onMouseEnter={(e) => e.target.style.color = 'var(--primary-color)'}
                            onMouseLeave={(e) => e.target.style.color = '#9a9a9a'}>
                            100 Impressions
                        </a>
                    </p>
                    <div style={{ display: 'flex', gap: '30px' }}>
                        <Link to="/terms" style={{
                            fontSize: '0.875rem',
                            color: '#6a6a6a',
                            transition: 'var(--transition)'
                        }}
                            onMouseEnter={(e) => e.target.style.color = 'var(--primary-color)'}
                            onMouseLeave={(e) => e.target.style.color = '#6a6a6a'}>
                            Terms of Use
                        </Link>
                        <Link to="/privacy" style={{
                            fontSize: '0.875rem',
                            color: '#6a6a6a',
                            transition: 'var(--transition)'
                        }}
                            onMouseEnter={(e) => e.target.style.color = 'var(--primary-color)'}
                            onMouseLeave={(e) => e.target.style.color = '#6a6a6a'}>
                            Privacy Policy
                        </Link>
                    </div>
                </div>
            </div>

            {/* Scroll to Top Button */}
            <button
                type="button"
                onClick={scrollToTop}
                className={`back-to-top${showTop ? ' is-shown' : ''}`}
                aria-label="Back to top"
                tabIndex={showTop ? 0 : -1}
            >
                <ArrowUp size={24} />
            </button>
        </footer>
    );
};

export default Footer;
