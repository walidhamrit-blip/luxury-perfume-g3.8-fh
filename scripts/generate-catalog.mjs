import { readFile, writeFile, mkdir } from 'node:fs/promises';

const source = process.env.CATALOG_SOURCE_URL;
const raw = source
  ? await fetch(source).then(async (response) => {
      if (!response.ok) throw new Error(`Catalog source returned HTTP ${response.status}`);
      return response.text();
    })
  : await readFile(new URL('../data/catalog.json', import.meta.url), 'utf8');

let catalog;
try {
  catalog = JSON.parse(raw);
} catch {
  throw new Error('Catalog source must be valid JSON (expected { "products": [...] }).');
}
if (!catalog || !Array.isArray(catalog.products)) throw new Error('Catalog must contain a products array.');
const ids = new Set();
for (const [index, product] of catalog.products.entries()) {
  if (!product || typeof product.id !== 'string' || !product.id.trim()) throw new Error(`products[${index}].id is required`);
  if (ids.has(product.id)) throw new Error(`Duplicate product id: ${product.id}`);
  ids.add(product.id);
  if (product.price !== undefined && (!Number.isFinite(product.price) || product.price < 0)) throw new Error(`Invalid price for ${product.id}`);
  if (product.stock !== undefined && (!Number.isInteger(product.stock) || product.stock < 0)) throw new Error(`Invalid stock for ${product.id}`);
}
await mkdir(new URL('../src/data/generated', import.meta.url), { recursive: true });
await writeFile(new URL('../src/data/generated/catalog-overrides.json', import.meta.url), JSON.stringify(catalog.products, null, 2) + '\n');
console.log(`Generated catalog data for ${catalog.products.length} products.`);
