// Search and link-preview details for every page.
// Used by the pages themselves (through useSEO) and by scripts/prerender.mjs,
// which writes a real HTML file per page so that WhatsApp, Facebook, LinkedIn
// and search engines see the right title, description and photo without
// running JavaScript. Edit the text here and both stay in step.

export const SITE_URL = 'https://www.grandezaconstr.com';
export const SITE_NAME = 'Grandeza Construction Limited';

const img = (path) => `${SITE_URL}${encodeURI(path)}`;

export const PAGES = {
    '/': {
        title: 'We Build Your Dream',
        description: 'Grandeza Construction Limited is a premier building and civil engineering firm in Ghana, delivering excellence, innovation, and quality infrastructure for national development.',
        image: img('/images/Home-banner.jpg'),
    },
    '/about': {
        title: 'About Us',
        description: 'Learn about Grandeza Construction Limited — our mission, vision, values, leadership team, and our decade of delivering quality construction and civil engineering projects across Ghana.',
        image: img('/images/about-hero-team.jpg'),
    },
    '/services': {
        title: 'Our Services',
        description: 'Explore Grandeza Construction’s full range of services: building construction, civil engineering, project management, road works, and infrastructure development across Ghana.',
        image: img('/images/services-hero-sunset.jpg'),
    },
    '/projects': {
        title: 'Our Projects',
        description: 'Browse Grandeza Construction’s portfolio of completed and ongoing projects across Ghana — residential, commercial, government, community, civil, and healthcare infrastructure.',
        image: img('/images/Home-banner.jpg'),
    },
    '/blog': {
        title: 'Blog & News',
        description: 'Stay updated with the latest news, insights, and industry updates from Grandeza Construction Limited — Ghana’s leading construction and civil engineering firm.',
        image: img('/images/grandeza-site-engineers.jpg'),
    },
    '/careers': {
        title: 'Careers',
        description: 'Join Grandeza Construction Limited — Ghana’s premier building and civil engineering firm. Explore career opportunities and build your future with our expert team.',
        image: img('/images/careers-hero-engineer.jpg'),
    },
    '/contact': {
        title: 'Contact Us',
        description: 'Get in touch with Grandeza Construction Limited. Reach out to discuss your next building or civil engineering project in Ghana. We’re ready to bring your vision to life.',
        image: img('/images/grandeza-engineers-team.jpg'),
    },
    '/privacy': {
        title: 'Privacy Policy',
        description: 'How Grandeza Construction Limited collects, uses and protects the personal information you share through our website.',
        image: img('/images/Home-banner.jpg'),
    },
    '/terms': {
        title: 'Terms of Use',
        description: 'The terms that apply when you use the Grandeza Construction Limited website.',
        image: img('/images/Home-banner.jpg'),
    },
};

export function projectSeo(project) {
    const summary = project.description
        ? project.description.slice(0, 130)
        : 'A quality construction project by Grandeza Construction Limited in Ghana.';
    return {
        title: project.title,
        description: `${project.title}${project.location ? ` — ${project.location}` : ''}. ${summary}`,
        image: project.mainImage ? img(project.mainImage) : PAGES['/projects'].image,
        type: 'article',
    };
}
