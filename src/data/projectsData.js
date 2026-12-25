// Project content lives in projects.json so the /admin dashboard can edit it.
// Projects marked "hidden" stay in the file but are not shown on the site.
import allProjects from './projects.json';

export const projectsData = allProjects.filter((project) => !project.hidden);

export const getProjectById = (id) => {
    return projectsData.find(project => project.id === id);
};

export const getProjectsByCategory = (category) => {
    if (category === 'All') return projectsData;
    return projectsData.filter(project => project.category === category);
};
