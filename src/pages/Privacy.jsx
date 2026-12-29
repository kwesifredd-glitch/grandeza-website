import { Link } from 'react-router-dom';
import LegalPage from '../components/LegalPage';
import useSEO from '../hooks/useSEO';

const Privacy = () => {
    useSEO({
        title: 'Privacy Policy',
        description: 'How Grandeza Construction Limited collects, uses and protects the personal information you share through our website.',
        canonicalPath: '/privacy',
    });

    return (
        <LegalPage title="Privacy Policy" updated="29 December 2026">
            <p>
                Grandeza Construction Limited ("Grandeza", "we", "us") respects your privacy. This policy explains what
                personal information we collect through www.grandezaconstr.com, how we use it, and the choices you have.
                We handle personal information in line with Ghana's Data Protection Act, 2012 (Act 843).
            </p>

            <h2>Information we collect</h2>
            <p>We only collect information you choose to give us:</p>
            <ul>
                <li><strong>Contact form:</strong> your name, email address, phone number, company, project type and the project details you write.</li>
                <li><strong>Job applications:</strong> the details and CV you send us by email or WhatsApp when applying for a role.</li>
                <li><strong>Messages:</strong> anything you send us by email, phone or WhatsApp.</li>
            </ul>
            <p>
                We do not use advertising trackers, and we do not ask for payment details on this website.
            </p>

            <h2>How we use your information</h2>
            <ul>
                <li>To reply to your enquiry and prepare quotes or proposals.</li>
                <li>To plan and deliver projects you engage us for.</li>
                <li>To review job applications and contact candidates.</li>
                <li>To keep records required by law or for our legitimate business needs.</li>
            </ul>
            <p>We do not sell, rent or trade your personal information.</p>

            <h2>Services that help run this website</h2>
            <p>We use a small number of trusted providers. They only receive what they need to do their job:</p>
            <ul>
                <li><strong>Vercel</strong> hosts the website.</li>
                <li><strong>FormSubmit</strong> delivers contact form messages to our inbox.</li>
                <li><strong>Google Fonts</strong> and <strong>Cloudflare (cdnjs)</strong> supply the fonts and icons the pages display.</li>
                <li><strong>WhatsApp</strong> handles any messages you choose to send us there, under WhatsApp's own privacy policy.</li>
            </ul>
            <p>
                Some of these providers may process information outside Ghana. Like most websites, they may also
                record basic technical details such as your IP address and browser type to keep the site secure and working.
            </p>

            <h2>How long we keep it</h2>
            <p>
                We keep enquiries and applications only as long as we need them for the purposes above, or as long as
                the law requires. After that we delete them or store them securely.
            </p>

            <h2>Keeping it safe</h2>
            <p>
                We take reasonable steps to protect your information from loss, misuse and unauthorised access.
                No method of sending information over the internet is completely secure, so please avoid sending
                highly sensitive details through the contact form.
            </p>

            <h2>Your rights</h2>
            <p>You can ask us to:</p>
            <ul>
                <li>tell you what personal information we hold about you;</li>
                <li>correct information that is wrong or out of date;</li>
                <li>delete your information, where we are not required to keep it;</li>
                <li>stop contacting you.</li>
            </ul>
            <p>
                Email <a href="mailto:info@grandezaconstr.com">info@grandezaconstr.com</a> and we will respond within a
                reasonable time. If you are not satisfied with our response, you can contact Ghana's Data Protection Commission.
            </p>

            <h2>Links to other websites</h2>
            <p>
                Our website links to other sites, such as our social media pages. We are not responsible for how those
                sites handle your information.
            </p>

            <h2>Changes to this policy</h2>
            <p>
                We may update this policy from time to time. The date at the top of this page shows when it last changed.
            </p>

            <h2>Contact us</h2>
            <p>
                Grandeza Construction Limited<br />
                AZ 317 Nuumo Larweh St, Spintex, Accra, Ghana<br />
                Email: <a href="mailto:info@grandezaconstr.com">info@grandezaconstr.com</a><br />
                Phone: <a href="tel:+233249723920">+233 24 972 3920</a>
            </p>
            <p>See also our <Link to="/terms">Terms of Use</Link>.</p>
        </LegalPage>
    );
};

export default Privacy;
