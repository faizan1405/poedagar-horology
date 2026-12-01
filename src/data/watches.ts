export interface WatchSpec {
  label: string;
  value: string;
  note?: string;
}

export interface WatchGalleryPhoto {
  id: string;
  label: string;
  src: string;
  alt: string;
}

export interface WatchEdition {
  id: string;
  slug: string;
  index: string;
  name: string;
  subtitle: string;
  tagline: string;
  editorialStory: string;
  dialColor: string;
  bezelFinish: string;
  braceletFinish: string;
  accentHex: string;
  pricePaise: number;
  discountPaise: number;
  isDemoPrice: boolean;
  stockQty: number;
  isArchived?: boolean;
  image: string;
  gallery: WatchGalleryPhoto[];
  complication: string;
  macroHighlights: { title: string; detail: string }[];
  specs: WatchSpec[];
  specDisclaimer?: string;
}

export const WATCH_COLLECTION: WatchEdition[] = [
  {
    id: 'black-gold-two-tone',
    slug: 'black-gold-two-tone',
    index: '01',
    name: 'Noir & Gold Two-Tone',
    subtitle: 'Day-Date · Roman & Crystal Dial',
    tagline: 'Contrast of matte black, gold-tone Roman numerals, and two-tone steel.',
    editorialStory:
      'Anchored by a 41mm stainless steel case and polished gold-tone bezel, the Noir & Gold edition frames a matte black dial with applied gold Roman numerals at XII, III, VI, and IX, crystal hour markers, an inner 05–60 minute track, and a Day-Date aperture at 3 o’clock.',
    dialColor: 'Matte Black with Gold Roman Numerals & Crystal Markers',
    bezelFinish: 'Polished Gold-Tone Bezel',
    braceletFinish: 'Two-Tone Silver & Gold Multi-Link Stainless Steel',
    accentHex: '#B8924A',
    pricePaise: 1499900,
    discountPaise: 0,
    isDemoPrice: true,
    stockQty: 12,
    isArchived: false,
    image: '/assets/watch-gold-front.jpg',
    gallery: [
      {
        id: 'front',
        label: 'Front · Travertine',
        src: '/assets/watch-gold-front.jpg',
        alt: 'POEDAGAR Noir & Gold Two-Tone front studio view on warm travertine stone',
      },
      {
        id: 'three-quarter',
        label: 'Three-Quarter · Slate',
        src: '/assets/watch-gold-hero.jpg',
        alt: 'POEDAGAR Noir & Gold Two-Tone three-quarter editorial view',
      },
      {
        id: 'macro',
        label: 'Macro · Dial & Bezel',
        src: '/assets/watch-gold-macro.png',
        alt: 'POEDAGAR Noir & Gold Two-Tone macro close-up of Roman numerals, crystal markers, and SUN 8 window',
      },
    ],
    complication: 'Day-Date Aperture (3 o’clock)',
    macroHighlights: [
      {
        title: 'Dial & Numerals',
        detail:
          'Gold-tone Roman numerals (XII, III, VI, IX) paired with crystal-set hour markers and a 05–60 inner minute track.',
      },
      {
        title: 'Case & Window',
        detail:
          '41mm × 11mm stainless steel case topped with a Hardlex dial window and fluted gold-tone crown.',
      },
      {
        title: 'Bracelet & Clasp',
        detail:
          '19mm wide, 25cm stainless steel multi-link bracelet secured by a push-button hidden clasp (150g total weight).',
      },
    ],
    specs: [
      { label: 'Movement', value: 'Original Quartz' },
      { label: 'Case Diameter', value: '41mm' },
      { label: 'Case Thickness', value: '11mm' },
      { label: 'Dial Window', value: 'Hardlex' },
      { label: 'Band Material', value: 'Stainless Steel' },
      { label: 'Strap Width', value: '19mm' },
      { label: 'Band Length', value: '25cm' },
      { label: 'Weight', value: '150g' },
      { label: 'Clasp Type', value: 'Push Button Hidden Clasp' },
      {
        label: 'Water Resistance',
        value: '30ATM (Supplier Sheet — Pending Confirmation)',
        note: 'Supplier parameter graphic prints "30ATM Waterproof", whereas the Midnight Blue and Burgundy dials print "30M WATER RESISTANT". Flagged as conflicting supplier information for owner confirmation.',
      },
    ],
    specDisclaimer:
      'Specifications sourced from the supplied product parameter sheet. Note: Supplier sheet lists "30ATM", which conflicts with "30M WATER RESISTANT" printed on the sister dials—flagged for owner confirmation.',
  },
  {
    id: 'midnight-blue-sunburst',
    slug: 'midnight-blue-sunburst',
    index: '02',
    name: 'Midnight Blue Sunburst',
    subtitle: 'Date Aperture · Brushed Steel',
    tagline: 'Radial midnight-blue dial paired with polished silver-tone steel.',
    editorialStory:
      'Designed around a deep midnight-blue sunburst dial, this edition pairs faceted silver-tone markers at the cardinal hours with dot indices, a framed date window at 3 o’clock, and a multi-link stainless steel bracelet.',
    dialColor: 'Deep Midnight Blue Sunburst',
    bezelFinish: 'Polished Silver-Tone Bezel',
    braceletFinish: 'Silver-Tone Multi-Link Stainless Steel',
    accentHex: '#3A5E9C',
    pricePaise: 1299900,
    discountPaise: 0,
    isDemoPrice: true,
    stockQty: 14,
    isArchived: false,
    image: '/assets/watch-blue-travertine.jpg',
    gallery: [
      {
        id: 'three-quarter',
        label: 'Three-Quarter · Travertine',
        src: '/assets/watch-blue-travertine.jpg',
        alt: 'POEDAGAR Midnight Blue Sunburst resting on warm travertine stone',
      },
      {
        id: 'front',
        label: 'Front · Architectural',
        src: '/assets/watch-blue-studio.jpg',
        alt: 'POEDAGAR Midnight Blue Sunburst upright front studio view',
      },
      {
        id: 'macro',
        label: 'Macro · Sunburst Dial',
        src: '/assets/watch-blue-macro.png',
        alt: 'POEDAGAR Midnight Blue Sunburst macro close-up of dial and faceted markers',
      },
    ],
    complication: 'Date Aperture (3 o’clock)',
    macroHighlights: [
      {
        title: 'Sunburst Dial',
        detail:
          'Radial midnight-blue finish with the POEDAGAR shield emblem, faceted cardinal markers, and dauphine-style silver hands.',
      },
      {
        title: 'Date & Dial Print',
        detail:
          'Framed date aperture at 3 o’clock with "QUARTZ" and "30M WATER RESISTANT" printed above 6 o’clock.',
      },
      {
        title: 'Multi-Link Bracelet',
        detail:
          'Polished and brushed silver-tone multi-link stainless steel bracelet integrated into sculpted lugs.',
      },
    ],
    specs: [
      { label: 'Movement', value: 'Quartz (Dial Print)' },
      { label: 'Dial Finish', value: 'Midnight Blue Sunburst' },
      { label: 'Complication', value: 'Date Window (3 o’clock)' },
      { label: 'Water Resistance', value: '30M Water Resistant (Dial Print)' },
      { label: 'Case & Bracelet', value: 'Silver-Tone Stainless Steel' },
    ],
    specDisclaimer:
      'Only attributes directly visible on the original Midnight Blue photograph are listed; exact case dimensions and weight were not provided.',
  },
  {
    id: 'burgundy-plum-sunburst',
    slug: 'burgundy-plum-sunburst',
    index: '03',
    name: 'Burgundy Sunburst',
    subtitle: 'Date Aperture · Brushed Steel',
    tagline: 'Rich plum-burgundy sunburst dial framed in polished steel.',
    editorialStory:
      'A study in warm tonal depth, the Burgundy Sunburst edition catches ambient light across its plum-red radial dial, accented by faceted silver cardinal markers, a framed date aperture at 3 o’clock, and a multi-link steel bracelet.',
    dialColor: 'Deep Burgundy-Plum Sunburst',
    bezelFinish: 'Polished Silver-Tone Bezel',
    braceletFinish: 'Silver-Tone Multi-Link Stainless Steel',
    accentHex: '#8E3E5D',
    pricePaise: 1299900,
    discountPaise: 0,
    isDemoPrice: true,
    stockQty: 9,
    isArchived: false,
    image: '/assets/watch-burgundy-front.jpg',
    gallery: [
      {
        id: 'front',
        label: 'Front · Travertine',
        src: '/assets/watch-burgundy-front.jpg',
        alt: 'POEDAGAR Burgundy Sunburst front studio view on warm ivory pedestal',
      },
      {
        id: 'three-quarter',
        label: 'Three-Quarter · Charcoal',
        src: '/assets/watch-burgundy-studio.jpg',
        alt: 'POEDAGAR Burgundy Sunburst three-quarter studio view',
      },
      {
        id: 'macro',
        label: 'Macro · Plum Dial',
        src: '/assets/watch-burgundy-macro.png',
        alt: 'POEDAGAR Burgundy Sunburst macro close-up of plum radial dial',
      },
    ],
    complication: 'Date Aperture (3 o’clock)',
    macroHighlights: [
      {
        title: 'Plum Sunburst Dial',
        detail:
          'Deep burgundy-plum radial dial with silver-tone POEDAGAR shield emblem and faceted markers at 12, 3, 6, and 9.',
      },
      {
        title: 'Date & Dial Print',
        detail:
          'Framed date window at 3 o’clock with "QUARTZ" and "30M WATER RESISTANT" printed above 6 o’clock.',
      },
      {
        title: 'Integrated Steel',
        detail:
          'Polished silver-tone bezel and multi-link bracelet matching the Midnight Blue silhouette.',
      },
    ],
    specs: [
      { label: 'Movement', value: 'Quartz (Dial Print)' },
      { label: 'Dial Finish', value: 'Burgundy-Plum Sunburst' },
      { label: 'Complication', value: 'Date Window (3 o’clock)' },
      { label: 'Water Resistance', value: '30M Water Resistant (Dial Print)' },
      { label: 'Case & Bracelet', value: 'Silver-Tone Stainless Steel' },
    ],
    specDisclaimer:
      'Only attributes directly visible on the original Burgundy photograph are listed; exact case dimensions and weight were not provided.',
  },
];

export interface ExplodedLayerCallout {
  id: string;
  index: string;
  title: string;
  detail: string;
  scrollRange: [number, number];
}

export const EXPLODED_CALLOUTS: ExplodedLayerCallout[] = [
  {
    id: 'assembled-start',
    index: '00',
    title: 'Assembled Silhouette',
    detail:
      'Photorealistic Noir & Gold Two-Tone timepiece in its complete, sealed form before scroll-driven separation begins.',
    scrollRange: [0.0, 0.15],
  },
  {
    id: 'separation',
    index: '01',
    title: 'Gradual Component Separation',
    detail:
      'Illustrative visual transition as the Hardlex crystal, gold-tone bezel, Roman dial, 41mm case, and bracelet separate along the central axis.',
    scrollRange: [0.15, 0.45],
  },
  {
    id: 'inspection',
    index: '02',
    title: 'Full Exploded Inspection',
    detail:
      'Peak illustrative breakdown highlighting the Hardlex dial window, Roman & crystal dial, 41mm × 11mm steel case, and Original Quartz module.',
    scrollRange: [0.45, 0.60],
  },
  {
    id: 'reassembly',
    index: '03',
    title: 'Smooth Reassembly',
    detail:
      'Every illustrative layer glides smoothly back into alignment, returning to the exact assembled timepiece at 90–100%.',
    scrollRange: [0.60, 1.01],
  },
];
