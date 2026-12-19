import { readFile, writeFile, mkdir } from 'node:fs/promises';

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  const input = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < input.length; i += 1) {
    const char = input[i];
    if (quoted) {
      if (char === '"' && input[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        cell += char;
      }
    } else if (char === '"' && cell.length === 0) {
      quoted = true;
    } else if (char === ',') {
      row.push(cell.trim());
      cell = '';
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && input[i + 1] === '\n') i += 1;
      row.push(cell.trim());
      if (row.some((value) => value !== '')) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += char;
    }
  }
  row.push(cell.trim());
  if (row.some((value) => value !== '')) rows.push(row);
  if (quoted) throw new Error('CSV contains an unclosed quoted field.');
  if (rows.length < 2) throw new Error('CSV must include a header and at least one product row.');

  const headers = rows[0].map((value) => value.toLowerCase());
  const idColumn = headers.indexOf('id');
  const priceColumn = headers.indexOf('price');
  const stockColumn = headers.indexOf('stock');
  if (idColumn < 0) throw new Error('CSV needs an "id" column.');
  return rows.slice(1).map((values, index) => {
    const product = { id: values[idColumn] || '' };
    for (const [key, column] of [['price', priceColumn], ['stock', stockColumn]]) {
      const value = column >= 0 ? (values[column] || '').trim() : '';
      if (value === '') continue;
      const parsed = Number(value);
      if (!Number.isFinite(parsed)) throw new Error(`Invalid ${key} in CSV row ${index + 2}.`);
      product[key] = parsed;
    }
    return product;
  });
}

const source = process.env.CATALOG_SOURCE_URL;
const raw = source
  ? await fetch(source).then(async (response) => {
      if (!response.ok) throw new Error(`Catalog source returned HTTP ${response.status}`);
      return response.text();
    })
  : await readFile(new URL('../data/catalog.json', import.meta.url), 'utf8');

let products;
const content = raw.trimStart();
if (content.startsWith('{')) {
  let catalog;
  try {
    catalog = JSON.parse(raw);
  } catch {
    throw new Error('Catalog source must be valid JSON or CSV.');
  }
  if (!catalog || !Array.isArray(catalog.products)) throw new Error('JSON catalog must contain a products array.');
  products = catalog.products;
} else {
  products = parseCsv(raw);
}

if (products.length === 0) throw new Error('Catalog must contain at least one product.');
const ids = new Set();
for (const [index, product] of products.entries()) {
  if (!product || typeof product.id !== 'string' || !product.id.trim()) throw new Error(`Product row ${index + 1} needs an id.`);
  if (ids.has(product.id)) throw new Error(`Duplicate product id: ${product.id}`);
  ids.add(product.id);
  if (product.price !== undefined && (!Number.isFinite(product.price) || product.price < 0)) throw new Error(`Invalid price for ${product.id}`);
  if (product.stock !== undefined && (!Number.isInteger(product.stock) || product.stock < 0)) throw new Error(`Invalid stock for ${product.id}`);
}

await mkdir(new URL('../src/data/generated', import.meta.url), { recursive: true });
await writeFile(new URL('../src/data/generated/catalog-overrides.json', import.meta.url), JSON.stringify(products, null, 2) + '\n');
console.log(`Generated catalog data for ${products.length} products.`);
