// Use the very same figures and descriptions as the standalone project pages.
// A template keeps all of their images inert until the visitor wants to see them.
const SITE = JSON.parse(document.getElementById('portfolio-data').textContent);
const order = Object.keys(SITE.order);
SITE.projects.sort((a, b) => order.indexOf(a.slug) - order.indexOf(b.slug));

for (const project of SITE.projects) {
  const article = document.createElement('template');
  article.innerHTML = project.body;
  project.gallery = [
    [project.image, project.alt, project.image]
  ];
  for (const figure of article.content.querySelectorAll('figure.project-image')) {
    const image = figure.querySelector('img');
    project.gallery.push([image.getAttribute('src'), image.alt, figure.querySelector('a').getAttribute('href')]);
    figure.remove();
  }
  project.body = article.innerHTML;
  const cover = SITE.order[project.slug];
  if (cover === 'thumbnail') {
    project.cover = SITE.assetsRoot + project.caption.thumbnail;
  } else {
    project.cover = cover === 'header' ? SITE.headerImage : project.gallery[cover]?.[0] || project.image;
  }
}
for (const person of SITE.team.people) person.image = SITE.assetsRoot + person.image;
for (const firm of SITE.clients.list) firm.logo = SITE.assetsRoot + firm.logo;
