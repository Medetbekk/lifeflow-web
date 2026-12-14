// Copies the production build (dist/) to docs/, so GitHub Pages can serve it from "main /docs".
import { cpSync, rmSync, writeFileSync } from 'node:fs';
rmSync('docs', { recursive: true, force: true });
cpSync('dist', 'docs', { recursive: true });
writeFileSync('docs/.nojekyll', '');
console.log('docs/ is ready for GitHub Pages');
