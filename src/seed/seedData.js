import env from '../config/env.js';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import Admin from '../models/Admin.js';
import WebsiteSettings from '../models/WebsiteSettings.js';
import Service from '../models/Service.js';
import Album from '../models/Album.js';

const DEFAULT_PACKAGES = [
  {
    name: 'Essential Wedding Package',
    slug: 'essential-wedding-package',
    tagline: 'Intimate Gujarati Ceremonies & Single-Day Celebrations',
    idealFor: 'Intimate weddings or single-event family functions in Gujarat',
    inclusions: [
      'Traditional & Candid Photography coverage',
      'Curated digital gallery delivery via Private Client Portal',
      'High-resolution edited wedding photographs',
      'Customisable deliverables based on event schedule',
    ],
    isHighlighted: false,
  },
  {
    name: 'Premium Wedding Package',
    slug: 'premium-wedding-package',
    tagline: 'Complete Multi-Ritual Photo & Cinematic Film Storytelling',
    idealFor: 'Pithi, Mandap Muhurat, Baraat, Hast Milap & Reception celebrations',
    inclusions: [
      'Traditional + Candid Wedding Photography unit',
      'Cinematic Wedding Film & Highlight Teaser',
      'Drone aerial coverage for Baraat & Mandap venue',
      'Handcrafted Premium Wedding Album',
      'Password-protected Private Client Gallery',
    ],
    isHighlighted: true,
  },
  {
    name: 'Luxury Wedding Package',
    slug: 'luxury-wedding-package',
    tagline: 'Editorial Rajwadi Coverage Across All Celebrations',
    idealFor: 'Grand multi-day Gujarati & royal heritage weddings',
    inclusions: [
      'Dedicated Candid, Traditional & Portrait photography leads',
      'Full-length Cinematic Film + Same-week Social Teaser',
      'Pre-Wedding Couple Shoot in heritage or scenic locations',
      'Aerial Drone cinematography & Gimbal movement coverage',
      'Luxury Leather or Acrylic Cover Album + Family Albums',
    ],
    isHighlighted: false,
  },
  {
    name: 'Destination Wedding Package',
    slug: 'destination-wedding-package',
    tagline: 'Kutch, Udaipur, Goa & Pan-India Destination Celebrations',
    idealFor: 'Multi-day destination weddings across Gujarat & India',
    inclusions: [
      'Travel-ready full photography & cinematography crew',
      'Complete pre-wedding to Vidai & Reception storytelling',
      'Drone aerial venue storytelling',
      'Custom heirloom album suite + Private Client Portal',
    ],
    isHighlighted: false,
  },
  {
    name: 'Custom Wedding Package',
    slug: 'custom-wedding-package',
    tagline: 'Tailored Coverage Designed Around Your Family Rituals',
    idealFor: 'Bespoke combinations for Haldi, Garba, Engagement & Wedding',
    inclusions: [
      'Flexible team size for Bride-side, Groom-side, or Both sides',
      'Choice of Traditional, Candid, Cinema, Drone & Pre-Wedding',
      'Custom album & print configuration',
      'Personalised quotation after reviewing event timeline',
    ],
    isHighlighted: false,
  },
];

const DEFAULT_SERVICES = [
  {
    title: 'Traditional Wedding Photography',
    slug: 'traditional-wedding-photography',
    gujaratiSubtitle: 'પરંપરાગત લગ્ન ફોટોગ્રાફી • Mandap, Hast Milap & Family Rituals',
    shortDescription:
      'Respectful, well-composed documentation of every Gujarati ritual—from Ganesh Sthapana and Mandap Muhurat to Kanyadaan, Hast Milap, and Saat Phera.',
    fullDescription:
      'Indian and Gujarati weddings are built upon sacred rituals and cherished family blessings. Our traditional photography unit ensures every elder, ritual moment, varmala exchange, and ceremonial portrait is framed with clarity, balanced lighting, and cultural sensitivity.',
    deliverables: [
      'Full ritual-by-ritual ceremonial coverage',
      'Formal couple & extended family portraits',
      'Colour-graded high-resolution digital archives',
    ],
    displayOrder: 1,
    isConfirmed: true,
    seoTitle: 'Traditional Gujarati Wedding Photography | Rajvadi Anish Sinh',
    seoDescription:
      'Authentic traditional Gujarati wedding photography covering Mandap Muhurat, Hast Milap, Saat Phera, and family rituals across Gujarat.',
  },
  {
    title: 'Candid Wedding Photography',
    slug: 'candid-wedding-photography',
    gujaratiSubtitle: 'અનમોલ લાગણીઓ • Unscripted Emotion & Editorial Portraits',
    shortDescription:
      'Natural, unposed storytelling capturing tearful Vidai embraces, joyful Garba energy, and quiet glances between the bride and groom.',
    fullDescription:
      'Our candid photographers blend silently into your celebration to preserve genuine laughter, anticipation during bridal getting-ready hours, and soulful high-contrast editorial portraits inspired by timeless cinema.',
    deliverables: [
      'Unposed storytelling across all wedding functions',
      'Editorial couple & bridal portraits',
      'Private online selection & download gallery',
    ],
    displayOrder: 2,
    isConfirmed: true,
    seoTitle: 'Candid Wedding Photographer in Gujarat | Rajvadi Anish Sinh',
    seoDescription:
      'Editorial candid wedding photography capturing real emotions and royal bridal portraits across Ahmedabad, Kutch, Vadodara, and Gujarat.',
  },
  {
    title: 'Cinematic Wedding Films',
    slug: 'cinematic-wedding-films',
    gujaratiSubtitle: 'સિનેમેટિક વેડિંગ ફિલ્મ્સ • Story-Driven Cinema',
    shortDescription:
      'Atmospheric wedding teasers and feature-length films crafted with gimbal movement, natural audio vows, and rich cinematic colour grading.',
    fullDescription:
      'We craft wedding films that feel like personal cinema—weaving traditional folk rhythms, family blessings, ambient sound, and expressive visuals into an heirloom film you will revisit for generations.',
    deliverables: [
      'Cinematic highlight teaser',
      'Full-length wedding story film',
      'Multi-camera stabilised gimbal coverage',
    ],
    displayOrder: 3,
    isConfirmed: true,
    seoTitle: 'Wedding Cinematographer in Gujarat | Rajvadi Anish Sinh',
    seoDescription:
      'Bespoke cinematic wedding films and teasers in Gujarat crafted with story-driven editing and stabilised cinema optics.',
  },
  {
    title: 'Pre-Wedding Photography',
    slug: 'pre-wedding-photography',
    gujaratiSubtitle: 'પ્રી-વેડિંગ શૂટ • Heritage Forts, Stepwells & White Rann of Kutch',
    shortDescription:
      'Concept-driven pre-wedding sessions set against Gujarat’s heritage stepwells, Kutch landscapes, lakeside palaces, and architectural marvels.',
    fullDescription:
      'Whether you envision regal attire amidst ancient stone architecture or serene golden-hour frames by the lake, we help plan locations, wardrobe colour harmonies, and cinematic pacing for effortless couple storytelling.',
    deliverables: [
      'Location & styling consultation',
      'Editorial couple photography & optional pre-wedding film',
      'Curated save-the-date & invitation visuals',
    ],
    displayOrder: 4,
    isConfirmed: true,
    seoTitle: 'Pre Wedding Photographer in Gujarat & Kutch | Rajvadi Anish Sinh',
    seoDescription:
      'Royal and scenic pre-wedding photography across Kutch, Ahmedabad stepwells, Vadodara, and Udaipur.',
  },
  {
    title: 'Engagement Photography',
    slug: 'engagement-photography',
    gujaratiSubtitle: 'સગાઈ સમારોહ • Ring Ceremony & Gol Dhana',
    shortDescription:
      'Vibrant coverage of Gol Dhana, Ring Ceremony exchanges, family welcomes, and couple portraits marking the beginning of your journey.',
    fullDescription:
      'From the sweetness of traditional Gol Dhana blessings to modern cocktail ring exchanges, we document the excitement of both families coming together with crisp detail and warm tones.',
    deliverables: [
      'Couple portraits & stage ring-exchange frames',
      'Candid family & celebration coverage',
      'Curated digital gallery delivery',
    ],
    displayOrder: 5,
    isConfirmed: true,
    seoTitle: 'Engagement & Ring Ceremony Photography Gujarat | Rajvadi Anish Sinh',
    seoDescription:
      'Capture your Gol Dhana and engagement ring ceremony in Gujarat with Rajvadi Anish Sinh.',
  },
  {
    title: 'Haldi & Mehndi Photography',
    slug: 'haldi-mehndi-photography',
    gujaratiSubtitle: 'પીઠી અને મહેંદી • Sunlit Yellows, Henna Art & Folk Celebrations',
    shortDescription:
      'Lively, colour-rich photography of Pithi/Haldi turmeric traditions, intricate bridal mehndi details, and high-spirited morning festivities.',
    fullDescription:
      'Pithi and Mehndi mornings are bursting with sunlight, marigold petals, playful family traditions, and folk songs. We capture every splash of turmeric, intricate henna motif, and joyous dance frame in vibrant colour.',
    deliverables: [
      'Intricate bridal mehndi & jewellery macro frames',
      'High-energy Haldi/Pithi candid storytelling',
      'Curated highlight selections',
    ],
    displayOrder: 6,
    isConfirmed: true,
    seoTitle: 'Haldi & Mehndi Photography in Gujarat | Rajvadi Anish Sinh',
    seoDescription:
      'Vibrant Pithi, Haldi, and Mehndi wedding photography in Gujarat preserving sunlit family traditions.',
  },
  {
    title: 'Reception Photography',
    slug: 'reception-photography',
    gujaratiSubtitle: 'રિસેપ્શન • Grand Entries, Evening Elegance & Portraits',
    shortDescription:
      'Polished evening coverage capturing grand couple entries, stage portraits, guest greetings, and ambient reception celebrations.',
    fullDescription:
      'Evening receptions call for controlled studio-grade lighting and refined composition. We balance formal guest portraits with atmospheric couple frames so every outfit detail and warm toast shines.',
    deliverables: [
      'Grand couple entry & editorial portraits',
      'Controlled-lighting stage & guest coverage',
      'High-resolution digital delivery',
    ],
    displayOrder: 7,
    isConfirmed: true,
    seoTitle: 'Wedding Reception Photography Gujarat | Rajvadi Anish Sinh',
    seoDescription:
      'Elegant evening reception photography and cinematography in Gujarat by Rajvadi Anish Sinh.',
  },
  {
    title: 'Drone Wedding Coverage',
    slug: 'drone-wedding-coverage',
    gujaratiSubtitle: 'ડ્રોન કવરેજ • Aerial Venue Scale & Grand Baraat Views',
    shortDescription:
      'Sweeping aerial perspectives showcasing heritage palaces, royal Baraat processions, floral mandap geometry, and Kutch horizons.',
    fullDescription:
      'Aerial cinematography adds breathtaking scale to destination palaces, open-air lawns, and vibrant Baraat processions—seamlessly woven into your wedding film and photography story.',
    deliverables: [
      'Aerial photography & 4K drone video clips',
      'Grand Baraat & venue architecture perspectives',
      'Integrated seamlessly into wedding films',
    ],
    displayOrder: 8,
    isConfirmed: true,
    seoTitle: 'Drone Wedding Coverage in Gujarat | Rajvadi Anish Sinh',
    seoDescription:
      'Cinematic aerial drone wedding photography and videography across Gujarat and destination venues.',
  },
  {
    title: 'Wedding Albums & Prints',
    slug: 'wedding-albums-prints',
    gujaratiSubtitle: 'વેડિંગ આલ્બમ • Heirloom Photobooks & Fine Prints',
    shortDescription:
      'Thoughtfully sequenced luxury wedding albums, leather-bound keepsakes, acrylic cover editions, and family albums designed to endure.',
    fullDescription:
      'Photographs deserve to be held, shared around the living room, and passed down. We design clean, uncrowded editorial album spreads crafted with premium binding options tailored to your taste.',
    deliverables: [
      'Editorial layout curation & colour proofing',
      'Multiple cover & material finishes',
      'Dedicated couple & family album options',
    ],
    displayOrder: 9,
    isConfirmed: true,
    seoTitle: 'Wedding Album Designer in Gujarat | Rajvadi Anish Sinh',
    seoDescription:
      'Bespoke luxury wedding albums, leather covers, acrylic photobooks, and wedding frames in Gujarat.',
  },
  {
    title: 'Destination Wedding Photography',
    slug: 'destination-wedding-photography',
    gujaratiSubtitle: 'ડેસ્ટિનેશન વેડિંગ • Kutch, Udaipur & Pan-India Celebrations',
    shortDescription:
      'End-to-end travel-ready wedding photography & cinematography teams for palace, desert, beach, and heritage destination weddings.',
    fullDescription:
      'From the White Rann of Kutch and heritage properties across Gujarat to palaces in Udaipur and coastal venues across India, our team manages multi-day destination logistics effortlessly.',
    deliverables: [
      'Multi-day full crew coverage across India',
      'Photo + Cinema + Drone coordinated unit',
      'Private digital delivery & heirloom albums',
    ],
    displayOrder: 10,
    isConfirmed: true,
    seoTitle: 'Destination Wedding Photographer Gujarat & India | Rajvadi Anish Sinh',
    seoDescription:
      'Destination wedding photography and cinema for Kutch, Ahmedabad, Udaipur, and Pan-India celebrations.',
  },
];

const DEFAULT_ALBUMS = [
  {
    title: 'Royal Heritage Luxury Album',
    slug: 'royal-heritage-luxury-album',
    category: 'Luxury Wedding Albums',
    description:
      'Handcrafted editorial lay-flat spreads designed to honour multi-day Gujarati wedding narratives with generous breathing space.',
    coverStyle: 'Champagne Foil Monogram Edition',
    materialPreset: 'leather',
    isFeatured: true,
    isPublished: true,
  },
  {
    title: 'Parampara Traditional Wedding Album',
    slug: 'parampara-traditional-wedding-album',
    category: 'Traditional Albums',
    description:
      'Classic family-first keepsake chronicling every sacred ritual, elder blessing, and ceremonial portrait in crisp chronological order.',
    coverStyle: 'Classic Heritage Hardcover',
    materialPreset: 'linen',
    isFeatured: true,
    isPublished: true,
  },
  {
    title: 'Sovereign Premium Leather Album',
    slug: 'sovereign-premium-leather-album',
    category: 'Premium Leather Albums',
    description:
      'Supple tactile leatherette & leather-textured finishes paired with custom couple name debossing and protective presentation boxes.',
    coverStyle: 'Debossed Ivory & Gold Leather',
    materialPreset: 'leather',
    isFeatured: true,
    isPublished: true,
  },
  {
    title: 'Lumina Acrylic Cover Album',
    slug: 'lumina-acrylic-cover-album',
    category: 'Acrylic Cover Albums',
    description:
      'Crystal-clear glass-finish acrylic front cover framing a signature couple portrait with modern gallery elegance.',
    coverStyle: 'Crystal Acrylic Portrait Cover',
    materialPreset: 'acrylic',
    isFeatured: true,
    isPublished: true,
  },
  {
    title: 'Intimate Couple Photo Book',
    slug: 'intimate-couple-photo-book',
    category: 'Couple Photo Books',
    description:
      'Focused editorial photobook dedicated to pre-wedding storytelling, bridal portraits, and candid couple moments.',
    coverStyle: 'Minimalist Linen Coffee-Table Book',
    materialPreset: 'velvet',
    isFeatured: false,
    isPublished: true,
  },
  {
    title: 'Parivaar Family Keepsake Albums',
    slug: 'parivaar-family-keepsake-albums',
    category: 'Family Albums',
    description:
      'Companion parent and family editions curated so both the bride’s and groom’s households cherish their own heirloom copy.',
    coverStyle: 'Dual-Household Matching Edition',
    materialPreset: 'linen',
    isFeatured: false,
    isPublished: true,
  },
  {
    title: 'Archival Wedding Frames',
    slug: 'archival-wedding-frames',
    category: 'Wedding Frames',
    description:
      'Museum-inspired wall frames in muted gold and dark walnut tones crafted to showcase your favourite wedding portrait at home.',
    coverStyle: 'Gallery Matte & Champagne Bevel',
    materialPreset: 'acrylic',
    isFeatured: false,
    isPublished: true,
  },
];

export async function ensureSeededDatabase() {
  const existingAdmin = await Admin.findOne({ email: env.seedAdminEmail.toLowerCase() });
  if (!existingAdmin) {
    const passwordHash = await Admin.hashPassword(env.seedAdminPassword);
    await Admin.create({
      name: env.seedAdminName,
      email: env.seedAdminEmail.toLowerCase(),
      passwordHash,
      role: 'owner',
    });
    console.log(`[Seed] Created initial admin account: ${env.seedAdminEmail}`);
  }

  const existingSettings = await WebsiteSettings.findOne({ singletonKey: 'primary' });
  if (!existingSettings) {
    await WebsiteSettings.create({
      singletonKey: 'primary',
      contact: {
        whatsappNumber: env.defaultWhatsappNumber,
        phoneDisplay: env.defaultWhatsappNumber,
        businessEmail: env.smtp.notifyTo || '',
        studioAddress: 'Gujarat, India',
        servedLocations: ['Gujarat', 'Ahmedabad', 'Kutch', 'Vadodara', 'Surat', 'Rajkot', 'Udaipur'],
      },
      social: {
        instagramUrl: env.defaultInstagramUrl,
        instagramHandle: '@rajvadi__anish_sinh__81',
        threadsUrl: 'https://www.threads.net/@rajvadi__anish_sinh__81',
      },
      packages: DEFAULT_PACKAGES,
    });
    console.log('[Seed] Created default WebsiteSettings.');
  }

  for (const svc of DEFAULT_SERVICES) {
    const found = await Service.findOne({ slug: svc.slug });
    if (!found) {
      await Service.create(svc);
    }
  }

  for (const alb of DEFAULT_ALBUMS) {
    const found = await Album.findOne({ slug: alb.slug });
    if (!found) {
      await Album.create(alb);
    }
  }
}

if (process.argv[1] && process.argv[1].endsWith('seedData.js')) {
  connectDatabase()
    .then(() => ensureSeededDatabase())
    .then(() => {
      console.log('[Seed] Database seeding complete.');
      return disconnectDatabase();
    })
    .catch((err) => {
      console.error('[Seed] Error:', err);
      process.exit(1);
    });
}
