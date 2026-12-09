import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { neon } from '@neondatabase/serverless';
import {
  MUSK_COLLECTION,
  EXTENDED_COLLECTIONS,
  COLLECTOR_CAROUSEL_SET,
} from '../src/data/perfumes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CATEGORIES = [
  { id: 'musk-ibraq', nameEn: '12 Imperial IBRAQ Musks', nameAr: 'عطور المسك الملكي إبراق ١٢', sort: 1 },
  { id: 'haute-parfumerie', nameEn: 'Haute Parfumerie & Extraits', nameAr: 'العطور الملكية المركزة', sort: 2 },
  { id: 'oud-attars', nameEn: 'Royal Oud & Pure Attars', nameAr: 'العود الملكي ودهن العطر الصافي', sort: 3 },
  { id: 'maquillage', nameEn: 'Haute Couture Makeup', nameAr: 'المكياج الفاخر ومستحضرات التجميل', sort: 4 },
  { id: 'skincare', nameEn: 'Royal Skincare & 24K Serums', nameAr: 'العناية الفائقة بالبشرة وسيروم الذهب', sort: 5 },
  { id: 'cheveux', nameEn: 'Hair Mists & Silk Elixirs', nameAr: 'عطور الشعر وإكسير الحرير والأرغان', sort: 6 },
  { id: 'bain-corps', nameEn: 'Bath & Royal Body Rituals', nameAr: 'طقوس الاستحمام والعناية بالجسم', sort: 7 },
  { id: 'maison', nameEn: 'Home Fragrance & Bakhoor', nameAr: 'عطور المنزل والبخور والشموع', sort: 8 },
  { id: 'coffrets', nameEn: 'VIP Gift & Bridal Coffrets', nameAr: 'صناديق الهدايا الملكية والعرائس', sort: 9 },
];

async function runSeed() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.error('Error: DATABASE_URL environment variable is required to run db/seed.ts');
    process.exit(1);
  }

  const sql = neon(databaseUrl);
  const schemaPath = path.resolve(__dirname, 'schema.sql');
  const schemaContent = fs.readFileSync(schemaPath, 'utf-8');

  console.log('1/4 Applying idempotent DDL schema...');
  const statements = schemaContent
    .split(/;\s*\n/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && !s.startsWith('--'));

  for (const stmt of statements) {
    await sql.query(`${stmt};`);
  }

  console.log('2/4 Upserting categories...');
  for (const cat of CATEGORIES) {
    await sql`
      INSERT INTO categories (id, name_en, name_ar, sort_order)
      VALUES (${cat.id}, ${cat.nameEn}, ${cat.nameAr}, ${cat.sort})
      ON CONFLICT (id) DO UPDATE SET
        name_en = EXCLUDED.name_en,
        name_ar = EXCLUDED.name_ar,
        sort_order = EXCLUDED.sort_order
    `;
  }

  console.log('3/4 Upserting 12 IBRAQ Musks, Collector Coffret & Extended Collections...');
  for (let i = 0; i < MUSK_COLLECTION.length; i++) {
    const m = MUSK_COLLECTION[i];
    const metadata = {
      colorHex: m.colorHex,
      glowHex: m.glowHex,
      gradient: m.gradient,
      glassColor: m.glassColor ?? null,
      isCustomImage: m.isCustomImage,
      concentrationEn: m.concentrationEn,
      concentrationAr: m.concentrationAr,
      familyEn: m.familyEn,
      familyAr: m.familyAr,
      characterEn: m.characterEn,
      characterAr: m.characterAr,
      topNotesEn: m.topNotesEn,
      topNotesAr: m.topNotesAr,
      heartNotesEn: m.heartNotesEn,
      heartNotesAr: m.heartNotesAr,
      baseNotesEn: m.baseNotesEn,
      baseNotesAr: m.baseNotesAr,
      poeticVerseEn: m.poeticVerseEn,
      poeticVerseAr: m.poeticVerseAr,
      pairingWith: m.pairingWith,
      layeringEffectEn: m.layeringEffectEn,
      layeringEffectAr: m.layeringEffectAr,
    };

    await sql`
      INSERT INTO products (
        id, product_kind, category_id, name_en, name_ar, subtitle_en, subtitle_ar,
        price, stock, is_featured, volume_en, volume_ar, notes_en, notes_ar,
        description_en, description_ar, badge_en, badge_ar, image_url, metadata, sort_order
      ) VALUES (
        ${m.id}, 'musk', 'musk-ibraq', ${m.nameEn}, ${m.arabicName}, ${m.subTitleEn}, ${m.subTitleAr},
        ${m.price}, ${m.stock ?? 20}, ${Boolean(m.featured)}, ${m.volume}, ${m.volumeAr},
        ${m.topNotesEn}, ${m.topNotesAr}, ${m.descriptionEn}, ${m.descriptionAr},
        ${m.badgeEn}, ${m.badgeAr}, ${m.image ?? null}, ${JSON.stringify(metadata)}::jsonb, ${i + 1}
      )
      ON CONFLICT (id) DO UPDATE SET
        name_en = EXCLUDED.name_en,
        name_ar = EXCLUDED.name_ar,
        subtitle_en = EXCLUDED.subtitle_en,
        subtitle_ar = EXCLUDED.subtitle_ar,
        price = EXCLUDED.price,
        stock = EXCLUDED.stock,
        is_featured = EXCLUDED.is_featured,
        volume_en = EXCLUDED.volume_en,
        volume_ar = EXCLUDED.volume_ar,
        notes_en = EXCLUDED.notes_en,
        notes_ar = EXCLUDED.notes_ar,
        description_en = EXCLUDED.description_en,
        description_ar = EXCLUDED.description_ar,
        badge_en = EXCLUDED.badge_en,
        badge_ar = EXCLUDED.badge_ar,
        image_url = EXCLUDED.image_url,
        metadata = EXCLUDED.metadata,
        sort_order = EXCLUDED.sort_order,
        updated_at = now()
    `;
  }

  for (let i = 0; i < EXTENDED_COLLECTIONS.length; i++) {
    const item = EXTENDED_COLLECTIONS[i];
    await sql`
      INSERT INTO products (
        id, product_kind, category_id, name_en, name_ar, subtitle_en, subtitle_ar,
        price, stock, is_featured, volume_en, volume_ar, notes_en, notes_ar,
        description_en, description_ar, badge_en, badge_ar, image_url, metadata, sort_order
      ) VALUES (
        ${item.id}, 'collection', ${item.category}, ${item.nameEn}, ${item.arabicName},
        ${item.categoryNameEn}, ${item.categoryNameAr},
        ${item.price}, ${item.stock ?? 15}, ${Boolean(item.featured)},
        ${item.volume}, ${item.volumeAr}, ${item.notesEn}, ${item.notesAr},
        ${item.descEn}, ${item.descAr}, ${item.tagEn}, ${item.tagAr},
        ${item.image ?? null}, '{}'::jsonb, ${100 + i}
      )
      ON CONFLICT (id) DO UPDATE SET
        category_id = EXCLUDED.category_id,
        name_en = EXCLUDED.name_en,
        name_ar = EXCLUDED.name_ar,
        subtitle_en = EXCLUDED.subtitle_en,
        subtitle_ar = EXCLUDED.subtitle_ar,
        price = EXCLUDED.price,
        stock = EXCLUDED.stock,
        is_featured = EXCLUDED.is_featured,
        volume_en = EXCLUDED.volume_en,
        volume_ar = EXCLUDED.volume_ar,
        notes_en = EXCLUDED.notes_en,
        notes_ar = EXCLUDED.notes_ar,
        description_en = EXCLUDED.description_en,
        description_ar = EXCLUDED.description_ar,
        badge_en = EXCLUDED.badge_en,
        badge_ar = EXCLUDED.badge_ar,
        image_url = EXCLUDED.image_url,
        sort_order = EXCLUDED.sort_order,
        updated_at = now()
    `;
  }

  await sql`
    INSERT INTO products (
      id, product_kind, category_id, name_en, name_ar, subtitle_en, subtitle_ar,
      price, stock, is_featured, volume_en, volume_ar, notes_en, notes_ar,
      description_en, description_ar, badge_en, badge_ar, image_url, metadata, sort_order
    ) VALUES (
      ${COLLECTOR_CAROUSEL_SET.id}, 'collector', 'coffrets',
      ${COLLECTOR_CAROUSEL_SET.nameEn}, ${COLLECTOR_CAROUSEL_SET.arabicName},
      ${COLLECTOR_CAROUSEL_SET.subTitleEn}, ${COLLECTOR_CAROUSEL_SET.subTitleAr},
      ${COLLECTOR_CAROUSEL_SET.price}, ${COLLECTOR_CAROUSEL_SET.stock}, true,
      ${COLLECTOR_CAROUSEL_SET.volume}, ${COLLECTOR_CAROUSEL_SET.volumeAr},
      '12 x 25 ml IBRAQ Extraits', '١٢ × ٢٥ مل مسك إبراق',
      ${COLLECTOR_CAROUSEL_SET.descriptionEn}, ${COLLECTOR_CAROUSEL_SET.descriptionAr},
      'Numbered Collector', 'إصدار المقتنين',
      ${COLLECTOR_CAROUSEL_SET.image}, '{}'::jsonb, 999
    )
    ON CONFLICT (id) DO UPDATE SET
      price = EXCLUDED.price,
      stock = EXCLUDED.stock,
      description_en = EXCLUDED.description_en,
      description_ar = EXCLUDED.description_ar,
      image_url = EXCLUDED.image_url,
      updated_at = now()
  `;

  console.log('4/4 Initializing singleton store_settings row...');
  const initialWhatsapp = (process.env.VITE_PUBLIC_WHATSAPP_NUMBER || '').replace(/[^0-9]/g, '');
  await sql`
    INSERT INTO store_settings (id, brand_latin_name, whatsapp_number)
    VALUES (1, 'LA DOLCE MAISON', ${initialWhatsapp})
    ON CONFLICT (id) DO NOTHING
  `;

  console.log('Seed completed successfully (zero fake orders inserted).');
}

runSeed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
