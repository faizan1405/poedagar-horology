-- POEDAGAR Horology — Initial Seed Data (Idempotent)
-- Run after db/schema.sql

INSERT INTO store_settings (id, business_name, support_email, demo_pricing_active, gateway_provider, gateway_enabled, cod_enabled)
VALUES (1, 'POEDAGAR Horology', 'concierge@poedagar-horology.example', TRUE, 'not_configured', FALSE, FALSE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO products (
  id, slug, edition_index, name, subtitle, tagline, editorial_story,
  dial_color, bezel_finish, bracelet_finish, accent_hex,
  price_paise, discount_paise, is_demo_price, stock_qty, is_archived, primary_image
) VALUES
(
  'black-gold-two-tone', 'black-gold-two-tone', '01', 'Noir & Gold Two-Tone',
  'Day-Date · Roman & Crystal Dial',
  'Contrast of matte black, gold-tone Roman numerals, and two-tone steel.',
  'Anchored by a 41mm stainless steel case and polished gold-tone bezel, the Noir & Gold edition frames a matte black dial with applied gold Roman numerals at XII, III, VI, and IX, crystal hour markers, an inner 05–60 minute track, and a Day-Date aperture at 3 o’clock.',
  'Matte Black with Gold Roman Numerals & Crystal Markers',
  'Polished Gold-Tone Bezel',
  'Two-Tone Silver & Gold Multi-Link Stainless Steel',
  '#B8924A', 100000, 0, FALSE, 12, FALSE, '/assets/watch-gold-front.jpg'
),
(
  'midnight-blue-sunburst', 'midnight-blue-sunburst', '02', 'Midnight Blue Sunburst',
  'Date Aperture · Brushed Steel',
  'Radial midnight-blue dial paired with polished silver-tone steel.',
  'Designed around a deep midnight-blue sunburst dial, this edition pairs faceted silver-tone markers at the cardinal hours with dot indices, a framed date window at 3 o’clock, and a multi-link stainless steel bracelet.',
  'Deep Midnight Blue Sunburst',
  'Polished Silver-Tone Bezel',
  'Silver-Tone Multi-Link Stainless Steel',
  '#3A5E9C', 100000, 0, FALSE, 14, FALSE, '/assets/watch-blue-travertine.jpg'
),
(
  'burgundy-plum-sunburst', 'burgundy-plum-sunburst', '03', 'Burgundy Sunburst',
  'Date Aperture · Brushed Steel',
  'Rich plum-burgundy sunburst dial framed in polished steel.',
  'A study in warm tonal depth, the Burgundy Sunburst edition catches ambient light across its plum-red radial dial, accented by faceted silver cardinal markers, a framed date aperture at 3 o’clock, and a multi-link steel bracelet.',
  'Deep Burgundy-Plum Sunburst',
  'Polished Silver-Tone Bezel',
  'Silver-Tone Multi-Link Stainless Steel',
  '#8E3E5D', 100000, 0, FALSE, 9, FALSE, '/assets/watch-burgundy-front.jpg'
)
ON CONFLICT (id) DO NOTHING;
