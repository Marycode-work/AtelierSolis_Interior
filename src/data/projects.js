/**
 * Curated Sample Projects, Studio Pillars, and Clearly Marked Testimonial Placeholders
 * Note: Imagery and project data are sample agency placeholders until live client photography is supplied.
 */

export const AGENCY_INFO = {
  name: 'ATELIER SOLIS',
  tagline: 'Interior Architecture & Spatial Design',
  emailPlaceholder: 'studio@ateliersolis.example (Placeholder)',
  phonePlaceholder: '+1 (212) 555-0194 (Placeholder)',
  addressPlaceholder: '42 Mercer Street, Suite 4B, New York, NY (Studio Address Placeholder)',
  hoursPlaceholder: 'Monday – Friday, 09:30 – 18:30 EST (By Appointment)',
  copyright: '© 2026 Atelier Solis. Sample Architecture Portfolio Concept.',
};

export const PROJECTS = [
  {
    id: 'villa-apollonas',
    index: '01',
    title: 'Villa Apollonas',
    category: 'Residential',
    location: 'Naxos, Greece (Sample Project)',
    year: '2025',
    area: '480 SQM',
    image: '/images/project-apollonas.jpg',
    layoutClass: 'project-card--wide',
    gallerySpan: 'gallery-item--span-7',
    materials: 'Honed Naxian Marble, Limewash Plaster, Belgian Linen',
    summary:
      'A cliffside residential sanctuary carved into terraced coastal stone, where monolithic travertine archways frame Mediterranean daylight and quiet stillness.',
  },
  {
    id: 'palazzo-brera',
    index: '02',
    title: 'Palazzo Brera Residence',
    category: 'Residential',
    location: 'Milan, Italy (Sample Project)',
    year: '2025',
    area: '340 SQM',
    image: '/images/project-brera.jpg',
    layoutClass: 'project-card--tall-right',
    gallerySpan: 'gallery-item--span-5',
    materials: 'Pietra Serena Limestone, Brushed Oak, Raw Bronze',
    summary:
      'Restoring a nineteenth-century Milanese apartment with a sculptural monolithic hearth, softened arches, and bespoke stone joinery.',
  },
  {
    id: 'mercer-loft',
    index: '03',
    title: 'Mercer Street Loft',
    category: 'Penthouse',
    location: 'New York, USA (Sample Project)',
    year: '2024',
    area: '410 SQM',
    image: '/images/project-mercer.jpg',
    layoutClass: 'project-card--offset-left',
    gallerySpan: 'gallery-item--span-5',
    materials: 'Fluted Limestone, Ivory Bouclé, Hand-Troweled Plaster',
    summary:
      'An expansive SoHo loft reimagined through fluted architectural columns, curved tactile seating, and a monolithic stone culinary island.',
  },
  {
    id: 'zurich-pavilion',
    index: '04',
    title: 'Lakefront Pavilion',
    category: 'Architecture',
    location: 'Zurich, Switzerland (Sample Project)',
    year: '2024',
    area: '520 SQM',
    image: '/images/project-zurich.jpg',
    layoutClass: 'project-card--feature-right',
    gallerySpan: 'gallery-item--span-7',
    materials: 'Swiss Travertine, Smoked Ash, Patinated Brass',
    summary:
      'A contemplative lakeside pavilion balancing crisp structural geometry with tactile mineral surfaces and diffused northern light.',
  },
  {
    id: 'kyoto-sanctuary',
    index: '05',
    title: 'Higashiyama Sanctuary',
    category: 'Hospitality',
    location: 'Kyoto, Japan (Sample Project)',
    year: '2024',
    area: '680 SQM',
    image: '/images/project-kyoto.jpg',
    layoutClass: 'project-card--full-split',
    gallerySpan: 'gallery-item--span-12',
    materials: 'Charred Cedar, Sand Lime Plaster, Honed Basalt',
    summary:
      'An intimate boutique hospitality suite pairing timber craftsmanship with calm, mineral wall planes and veiled lantern light.',
  },
  {
    id: 'como-colonnade',
    index: '06',
    title: 'Villa Como Colonnade',
    category: 'Hospitality',
    location: 'Lake Como, Italy (Sample Project)',
    year: '2025',
    area: '740 SQM',
    image: '/images/project-como.jpg',
    layoutClass: 'project-card--wide',
    gallerySpan: 'gallery-item--span-6',
    materials: 'Roman Travertine, Warm Sand Stucco, Aged Bronze',
    summary:
      'A serene lakeside courtyard gallery anchored by rhythmic travertine colonnades and a monolithic reflecting water basin.',
  },
];

export const PILLARS = [
  {
    num: '01',
    title: 'Creative Vision',
    desc: 'Every commission begins as a spatial narrative—translating atmosphere, proportion, and quiet drama into enduring architectural form.',
  },
  {
    num: '02',
    title: 'Bespoke Design Solutions',
    desc: 'From monolithic stone millwork to custom cast-bronze hardware and tailored textiles, every element is conceived uniquely for its site.',
  },
  {
    num: '03',
    title: 'Functional Spaces',
    desc: 'Beauty serves daily ritual. Circulation, acoustics, storage, and natural daylighting are choreographed so spaces feel effortless to inhabit.',
  },
  {
    num: '04',
    title: 'Material & Craftsmanship Expertise',
    desc: 'We partner directly with quarry masters, plaster artisans, and cabinetmakers to honor raw travertine, limewash, unlacquered brass, and timber.',
  },
  {
    num: '05',
    title: 'Attention to Detail',
    desc: 'Shadow gaps, stone veining alignment, and tactile edge profiles receive meticulous architectural scrutiny down to the millimeter.',
  },
  {
    num: '06',
    title: 'Client-Focused Approach',
    desc: 'Transparent milestones, dedicated studio principal oversight, and collaborative dialogue from schematic concept through final styling.',
  },
];

export const TESTIMONIALS = [
  {
    index: '01 / 03',
    quote:
      '“[Placeholder Testimonial] Atelier Solis transformed our raw architectural shell into a serene sanctuary of limestone, natural linen, and shifting daylight. Every sightline feels deliberate and timeless.”',
    client: 'Client Name Placeholder 01',
    project: 'Private Coastal Residence — Sample Project Reference',
  },
  {
    index: '02 / 03',
    quote:
      '“[Placeholder Testimonial] Their mastery of stone textures, custom joinery, and spatial proportion elevated the entire property. The process felt calm, transparent, and deeply collaborative.”',
    client: 'Client Name Placeholder 02',
    project: 'Urban Penthouse Commission — Sample Project Reference',
  },
  {
    index: '03 / 03',
    quote:
      '“[Placeholder Testimonial] Guests immediately notice the quiet stillness of the interiors. From bespoke travertine tables to custom lighting, every detail carries extraordinary craft.”',
    client: 'Client Name Placeholder 03',
    project: 'Boutique Hospitality Suite — Sample Project Reference',
  },
];

export const HERO_OBJECTS = [
  {
    id: 'overview',
    label: 'Overview',
    code: 'ROTUNDA · 360°',
    title: 'The Quarry Rotunda',
    description:
      'A continuous spatial exhibition where sculpted travertine arches, fluted limestone columns, and bespoke furniture rotate in natural mineral light.',
    specs: ['MODE: CONTINUOUS ORBITAL EXHIBITION', 'MATERIALS: TRAVERTINE · LIMEWASH · BRONZE', 'INTERACTION: DRAG TO ROTATE 360° · SELECT OBJECTS'],
  },
  {
    id: 'console',
    label: '01 Console',
    code: 'OBJECT 01 · CONSOLE',
    title: 'Apollonas Arch Console',
    description:
      'Cantilevered honed travertine slab resting on twin sculpted stone arches, paired with a hand-turned glowing alabaster vessel.',
    specs: ['DIMENSIONS: 220 × 48 × 84 CM', 'FINISH: HONED ROMAN TRAVERTINE', 'CRAFT: SOLID QUARRY-BLOCK MILLING'],
  },
  {
    id: 'lounge',
    label: '02 Lounge',
    code: 'OBJECT 02 · SEATING',
    title: 'Solis Curved Bouclé Daybed',
    description:
      'An organic crescent silhouette upholstered in warm ivory Belgian bouclé over a recessed brushed bronze architectural plinth.',
    specs: ['DIMENSIONS: 260 × 105 × 72 CM', 'UPHOLSTERY: UNDYED IVORY BOUCLÉ', 'BASE: PATINATED ARCHITECTURAL BRONZE'],
  },
  {
    id: 'luminaire',
    label: '03 Pedestal',
    code: 'OBJECT 03 · LUMINAIRE',
    title: 'Brera Fluted Stone Plinth',
    description:
      'Vertical fluted limestone column supporting an opal glass and cast-brass luminaire that casts warm gallery illumination.',
    specs: ['DIMENSIONS: Ø 52 × 135 CM', 'LIGHTING: 2700K DIFFUSED OPAL GLOBE', 'MATERIAL: FLUTED PIETRA SERENA'],
  },
];
