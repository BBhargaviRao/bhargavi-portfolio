// Turns '/images/x.png' (a file in /public) into the right address both
// locally and on GitHub Pages, where the site lives under /bhargavi-portfolio/.
export default function asset(path) {
  return import.meta.env.BASE_URL + path.replace(/^\//, '')
}
