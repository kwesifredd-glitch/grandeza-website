import { Link } from 'react-router-dom';
import LegalPage from '../components/LegalPage';
import useSEO from '../hooks/useSEO';

const Terms = () => {
    useSEO({
        title: 'Terms of Use',
        description: 'The terms that apply when you use the Grandeza Construction Limited website.',
        canonicalPath: '/terms',
    });

    return (
        <LegalPage title="Terms of Use" updated="29 December 2026">
            <p>
                These terms apply to your use of www.grandezaconstr.com, the website of Grandeza Construction Limited
                ("Grandeza", "we", "us"). By using the website you agree to them. If you do not agree, please do not use the site.
            </p>

            <h2>About the information on this website</h2>
            <p>
                The website gives general information about Grandeza, our services and our projects. We work to keep it
                accurate and up to date, but project details, timelines, photos and job openings can change, and the site
                may not always reflect the latest position.
            </p>
            <p>
                Nothing on the website is a quote, offer or binding commitment. Any construction work is governed only by
                a written agreement signed between you and Grandeza.
            </p>

            <h2>Our content</h2>
            <p>
                The text, photographs, videos, logos, designs and other material on this website belong to Grandeza or
                are used with permission. You may view and share pages for personal or business reference. You may not
                copy, edit, republish or use our content or brand for commercial purposes without our written permission.
            </p>

            <h2>Using the website</h2>
            <p>When you use the website, you agree not to:</p>
            <ul>
                <li>break any law or use the site for fraud;</li>
                <li>send false, misleading or harmful information through our forms;</li>
                <li>send spam, viruses or anything that could damage the site or its users;</li>
                <li>try to gain unauthorised access to the site or the systems behind it.</li>
            </ul>

            <h2>Enquiries and job applications</h2>
            <p>
                When you contact us or apply for a role, please make sure the information you send is accurate.
                Sending an enquiry or application does not guarantee a reply, a quote or a job offer. Job listings are
                for guidance only and may change or close at any time. How we handle the information you send is
                explained in our <Link to="/privacy">Privacy Policy</Link>.
            </p>

            <h2>Links to other websites</h2>
            <p>
                The website may link to other sites, such as social media pages or WhatsApp. We do not control those
                sites and are not responsible for their content or practices.
            </p>

            <h2>Limitation of liability</h2>
            <p>
                The website is provided "as is". To the extent the law allows, Grandeza is not liable for any loss or
                damage arising from your use of the website or from relying on its content. This does not limit any
                rights you have under Ghanaian law that cannot be excluded.
            </p>

            <h2>Changes</h2>
            <p>
                We may update these terms or change the website at any time. The date at the top of this page shows when
                these terms last changed. Continuing to use the website means you accept the updated terms.
            </p>

            <h2>Governing law</h2>
            <p>These terms are governed by the laws of the Republic of Ghana, and the courts of Ghana have jurisdiction over any dispute.</p>

            <h2>Contact us</h2>
            <p>
                Grandeza Construction Limited<br />
                AZ 317 Nuumo Larweh St, Spintex, Accra, Ghana<br />
                Email: <a href="mailto:info@grandezaconstr.com">info@grandezaconstr.com</a><br />
                Phone: <a href="tel:+233249723920">+233 24 972 3920</a>
            </p>
        </LegalPage>
    );
};

export default Terms;
