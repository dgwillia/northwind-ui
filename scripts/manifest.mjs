// Reads Storybook's component manifest for the parity check and the Figma descriptions.
//
// Storybook 11 splits the manifest: manifests/components.json lists the components, and each one's props
// live in a separate docgen file it points to with a $ref. The docgen engine is react-component-meta.
// This loader follows the refs and returns each component in one shape the scripts can rely on:
//   { name, description, path, props: { [prop]: { required, description, defaultValue, kind, values } } }
// kind is 'values' (a list of allowed values), 'boolean', 'string' or 'other' (with typeName).
//
// It fails loudly if it finds no component props, so a future format change can't make the checks
// pass by reading nothing (Storybook 11 did exactly that to the old reader).
import { readFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const unquote = v => (v == null ? undefined : String(v).replace(/^['"]|['"]$/g, ''));

function follow(ref, fromFile) {
  const [file, pointer = ''] = ref.split('#');
  const path = resolve(dirname(fromFile), file);
  let node = JSON.parse(readFileSync(path, 'utf8'));
  for (const key of pointer.split('/').filter(Boolean)) node = node?.[key.replace(/~1/g, '/').replace(/~0/g, '~')];
  return node;
}

// Allowed values in the order the source declares them. For `prop?: keyof typeof X` that's the order of X's keys,
// which the docgen engine sorts alphabetically, so read X from the component's file.
function valuesFromSource(prop, file) {
  if (!file || !existsSync(file)) return null;
  const src = readFileSync(file, 'utf8');
  const decl = src.match(new RegExp(`\\b${prop}\\??:\\s*keyof typeof (\\w+)`));
  if (!decl) return null;
  const block = src.match(new RegExp(`const ${decl[1]}\\s*=\\s*\\{([\\s\\S]*?)\\n\\}`));
  return block ? [...block[1].matchAll(/^\s{2}['"]?([\w-]+)['"]?\s*:/gm)].map(x => x[1]) : null;
}

function prop(name, def, root) {
  const t = def.type ?? {};
  // The file that declares the prop. Not meta.filePath: when stories import from '@northwind/ui' that's src/index.ts.
  const declared = def.declarations?.[0]?.fileName ?? def.parent?.fileName;
  const file = declared ? resolve(root, declared) : null;
  let kind = 'other', values = null;
  if (t.name === 'enum' && t.value?.every(v => /^['"]/.test(v.value))) {
    kind = 'values';
    values = valuesFromSource(name, file) ?? t.value.map(v => unquote(v.value));
  } else if (t.name === 'boolean') kind = 'boolean';
  else if (t.name === 'string') kind = 'string';
  return {
    required: Boolean(def.required),
    description: def.description ?? '',
    defaultValue: unquote(def.defaultValue?.value),
    kind, values, typeName: t.raw ?? t.name,
  };
}

export function loadComponents(manifestPath) {
  if (!existsSync(manifestPath)) {
    console.error(`No component manifest at ${manifestPath}. Run \`npm run build-storybook\` first.`);
    process.exit(2);
  }
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  const root = resolve(dirname(manifestPath), '../..');   // storybook-static/manifests → project root
  const out = [];
  for (const entry of Object.values(manifest.components ?? {})) {
    const doc = entry.docgen?.$ref ? follow(entry.docgen.$ref, manifestPath) : entry;
    const meta = doc?.reactComponentMeta;
    if (!meta?.props) continue;                       // foundations pages and other non-components
    out.push({
      name: entry.name ?? doc.name,
      description: entry.description ?? doc.description ?? '',
      path: doc.path ?? entry.path,
      props: Object.fromEntries(Object.entries(meta.props).map(([k, d]) => [k, prop(k, d, root)])),
    });
  }
  if (!out.length) {
    console.error(`Read ${manifestPath} but found no component props. Has Storybook's manifest format changed? Update scripts/manifest.mjs.`);
    process.exit(2);
  }
  return out;
}
