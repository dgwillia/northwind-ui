// AGENT DOCS CHECK. Every component and every prop needs a description, because agents learn the API from
// Storybook's manifest (docgen), not by reading source. Same rule as Storybook's manifest debugger
// (http://localhost:6006/manifests/components.html), run in CI after `npm run build-storybook`.
//
// Usage: npm run manifest:check [-- path/to/components.json]   Exit code 1 if anything is missing.
import { loadComponents } from './manifest.mjs';

const root = new URL('..', import.meta.url).pathname;
const components = loadComponents(process.argv[2] ?? root + 'storybook-static/manifests/components.json');
const missing = [];
for (const c of components) {
  if (!c.description.trim()) missing.push(`${c.name}: no component description. Add JSDoc above the component.`);
  for (const [prop, def] of Object.entries(c.props)) {
    if (!def.description.trim()) missing.push(`${c.name}.${prop}: no description. Add JSDoc above the prop.`);
  }
}
const props = components.reduce((n, c) => n + Object.keys(c.props).length, 0);
if (missing.length) {
  console.log(missing.map(m => `❌ ${m}`).join('\n'));
  console.log(`\n${missing.length} missing of ${components.length} components and ${props} props.`);
  process.exit(1);
}
console.log(`✅ ${components.length} components and ${props} props, all described.`);
