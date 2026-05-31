const fs = require('fs');
const path = require('path');

const SKIP = new Set(['index.js', 'template.js']);
const sites = fs
  .readdirSync(__dirname)
  .filter((f) => f.endsWith('.js') && !SKIP.has(f))
  .map((f) => require(path.join(__dirname, f)));

module.exports = {
  getAll: () => sites,
  get(id) {
    const site = sites.find((s) => s.id === id);
    if (!site) {
      const available = sites.map((s) => s.id).join(', ');
      throw new Error(`Site "${id}" not found. Available: ${available || '(none)'}`);
    }
    return site;
  },
};
