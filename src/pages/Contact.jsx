import AntigravityShapes from '../components/AntigravityShapes';
import { Linkedin, Facebook, Instagram, CheckCircle } from 'lucide-react';
import useSEO from '../hooks/useSEO';
import { useState } from 'react';
import { sendForm, FORM_INBOX } from '../utils/sendForm';

const Contact = () => {
    useSEO({
        title: 'Contact Us',
        description: 'Get in touch with Grandeza Construction Limited. Reach out to discuss your next building or civil engineering project in Ghana. We’re ready to bring your vision to life.',
        canonicalPath: '/contact',
        keywords: 'contact Grandeza Construction, construction company contact Ghana, hire contractor Ghana, construction quote Ghana',
        image: 'https://www.grandezaconstr.com/images/grandeza-engineers-team.jpg',
    });

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        company: '',
        projectType: '',
        details: ''
    });
    // idle | sending | sent | error
    const [status, setStatus] = useState('idle');
    const [honey, setHoney] = useState('');

    const projectTypes = {
        building: 'Building Construction',
        civil: 'Civil Engineering',
        consultancy: 'Consultancy',
        other: 'Other',
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.name.trim() || !formData.email.trim() || !formData.details.trim()) {
            return;
        }
        if (honey) return; // spam bots fill the hidden field
        setStatus('sending');
        try {
            await sendForm(
                `New website enquiry from ${formData.name.trim()}`,
                {
                    Name: formData.name.trim(),
                    Email: formData.email.trim(),
                    Phone: formData.phone.trim() || '-',
                    Company: formData.company.trim() || '-',
                    'Project type': projectTypes[formData.projectType] || '-',
                    'Project details': formData.details.trim(),
                },
                formData.email.trim()
            );
            setStatus('sent');
            setFormData({ name: '', email: '', phone: '', company: '', projectType: '', details: '' });
        } catch {
            setStatus('error');
        }
    };

    return (
        <>
            {/* Page Header */}
            <section className="hero hero-page" style={{
                background: 'linear-gradient(rgba(19, 36, 66, 0.85), rgba(19, 36, 66, 0.85)), url(/images/construction-worker-hardhat-blueprints-and-const-2021-12-09-12-50-53-utc.jpg)',
                backgroundSize: 'cover',
                backgroundPosition: 'center'
            }}>
                <AntigravityShapes />
                <div className="container text-center">
                    <div className="hero-content" style={{ margin: '0 auto' }}>
                        <h1 className="heading-xl">Get In <span style={{ color: 'var(--primary-color)' }}>Touch</span></h1>
                        <p className="text-lead" style={{ color: 'rgba(255,255,255,0.8)' }}>We'd love to hear about your project.</p>
                    </div>
                </div>
            </section>

            {/* Contact Section */}
            <section id="contact" className="section-padding">
                <div className="container">
                    <div className="contact-wrapper">
                        <div className="contact-info">
                            <h3 className="heading-md" style={{ marginBottom: '30px' }}>Contact Information</h3>

                            <div className="contact-info-item">
                                <div className="icon-box"><i className="fas fa-map-marker-alt"></i></div>
                                <div>
                                    <h4>Visit Us</h4>
                                    <p>AZ 317 Nuumo Larweh Street<br />Spintex, Accra, Ghana</p>
                                </div>
                            </div>

                            <div className="contact-info-item">
                                <div className="icon-box"><i className="fas fa-phone-alt"></i></div>
                                <div>
                                    <h4>Call Us</h4>
                                    <p><a href="tel:+233249723920" className="contact-link">+233 24 972 3920</a></p>
                                </div>
                            </div>

                            <div className="contact-info-item">
                                <div className="icon-box"><i className="fas fa-envelope"></i></div>
                                <div>
                                    <h4>Email Us</h4>
                                    <p><a href="mailto:admin@grandezaconstr.com" className="contact-link">admin@grandezaconstr.com</a></p>
                                </div>
                            </div>

                            <div className="social-icons" style={{ marginTop: '50px' }}>
                                <a href="#"><Linkedin size={20} /></a>
                                <a href="#"><Facebook size={20} /></a>
                                <a href="#"><Instagram size={20} /></a>
                            </div>
                        </div>

                        <div className="contact-form">
                            <h3 className="heading-md" style={{ marginBottom: '30px' }}>Send a Message</h3>
                            {status === 'sent' && (
                                <div className="form-notice form-notice--ok" role="status">
                                    <CheckCircle size={24} aria-hidden="true" />
                                    <span>Thank you, your message has been sent. We will get back to you shortly.</span>
                                </div>
                            )}
                            {status === 'error' && (
                                <div className="form-notice form-notice--error" role="alert">
                                    <span>Your message could not be sent. Please try again, or email <a href={`mailto:${FORM_INBOX}`}>{FORM_INBOX}</a> or call <a href="tel:+233249723920">+233 24 972 3920</a>.</span>
                                </div>
                            )}
                            <form onSubmit={handleSubmit}>
                                <input type="text" name="_honey" className="form-honey" tabIndex={-1} autoComplete="off" aria-hidden="true" value={honey} onChange={(e) => setHoney(e.target.value)} />
                                <div className="form-group">
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="Your Name"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <input
                                        type="email"
                                        className="form-control"
                                        placeholder="Your Email"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <input
                                        type="tel"
                                        className="form-control"
                                        placeholder="Phone Number"
                                        value={formData.phone}
                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    />
                                </div>
                                <div className="form-group">
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="Company Name (Optional)"
                                        value={formData.company}
                                        onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                                    />
                                </div>
                                <div className="form-group">
                                    <select
                                        className="form-control"
                                        value={formData.projectType}
                                        onChange={(e) => setFormData({ ...formData, projectType: e.target.value })}
                                    >
                                        <option value="" disabled>Project Type</option>
                                        <option value="building">Building Construction</option>
                                        <option value="civil">Civil Engineering</option>
                                        <option value="consultancy">Consultancy</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <textarea
                                        className="form-control"
                                        placeholder="Project Details"
                                        value={formData.details}
                                        onChange={(e) => setFormData({ ...formData, details: e.target.value })}
                                        required
                                    ></textarea>
                                </div>
                                <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={status === 'sending'}>
                                    {status === 'sending' ? 'Sending…' : 'Send Message'}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </section>

            {/* Map */}
            <section>
                <iframe
                    className="contact-map"
                    title="Map showing the Grandeza Construction office in Spintex, Accra"
                    src="https://www.google.com/maps?q=Nuumo%20Larweh%20Street%2C%20Spintex%2C%20Accra%2C%20Ghana&output=embed"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                />
            </section>
        </>
    );
};

export default Contact;
