import fs from 'fs/promises';
import path from 'path';

async function fetchUIComponentsLocal() {
  const registryPath = path.join(process.cwd(), 'public', 'r', 'registry.json');
  try {
    const raw = await fs.readFile(registryPath, 'utf8');
    const data = JSON.parse(raw);

    const entries = Array.isArray(data?.registry)
      ? data.registry
      : Array.isArray(data?.items)
      ? data.items
      : [];

    return entries
      .filter((item: any) => {
        const t = item?.type;
        if (!t || typeof t !== 'string') return false;
        return t.includes('component') && !t.includes('example');
      })
      .map((item: any) => ({
        name: item.name,
        type: item.type,
        description: item.description || item.title || null,
      }));
  } catch (err) {
    console.error('Error reading local registry:', err);
    return [];
  }
}

(async function () {
  const components = await fetchUIComponentsLocal();
  console.log(JSON.stringify(components, null, 2));
})();
