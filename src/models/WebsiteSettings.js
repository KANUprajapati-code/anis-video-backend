import mongoose from 'mongoose';

const packageItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, trim: true },
    tagline: { type: String, trim: true, default: '' },
    idealFor: { type: String, trim: true, default: '' },
    inclusions: [{ type: String, trim: true }],
    isHighlighted: { type: Boolean, default: false },
  },
  { _id: true }
);

const websiteSettingsSchema = new mongoose.Schema(
  {
    singletonKey: {
      type: String,
      default: 'primary',
      unique: true,
    },
    brandName: {
      type: String,
      default: 'Rajvadi Anish Sinh',
      trim: true,
    },
    brandSecondaryHandle: {
      type: String,
      default: 'JV Anish Photography',
      trim: true,
    },
    logoUrl: {
      type: String,
      default: '',
    },
    hero: {
      headline: {
        type: String,
        default: 'Every Wedding Has a Story. We Capture Yours.',
      },
      subheading: {
        type: String,
        default: 'Wedding Photography & Cinematic Films Crafted to Preserve Your Most Beautiful Memories.',
      },
      culturalEyebrow: {
        type: String,
        default: 'Gujarat • Rajwadi Heritage • Destination Weddings',
      },
      backgroundImageUrl: {
        type: String,
        default: '',
      },
      backgroundVideoUrl: {
        type: String,
        default: '',
      },
    },
    about: {
      photographerName: {
        type: String,
        default: 'Anish Sinh',
      },
      headline: {
        type: String,
        default: 'Rooted in Gujarat’s Royal Heritage, Crafted for Timeless Love Stories.',
      },
      brandStory: {
        type: String,
        default:
          'Rajvadi Anish Sinh brings together traditional Gujarati wedding warmth and refined editorial storytelling. From intimate Ganesh Sthapana rituals and vibrant Pithi mornings to grand Mandap ceremonies across Gujarat and destination venues, every frame is composed with deep respect for family traditions.',
      },
      philosophy: {
        type: String,
        default:
          'We believe wedding imagery should never feel staged or fleeting. Our approach balances unobtrusive candid observation with regal portraiture—preserving the colours of bandhani, the emotion of kanyadaan, and the quiet glances between celebrations.',
      },
      creativeApproach: {
        type: String,
        default:
          'Using calibrated natural-light portraiture, gimbal-stabilised cinema rigs, and aerial drone perspectives, our team documents multi-day Indian weddings with calm coordination alongside families and planners.',
      },
      teamInformation: {
        type: String,
        default:
          'Led by Anish Sinh (collaborating with @jay_video__81), our Gujarat-based unit comprises dedicated candid photographers, traditional ceremony documentarians, cinematographers, drone pilots, and album designers.',
      },
      experienceNote: {
        type: String,
        default: 'Available across Gujarat (Ahmedabad, Kutch, Vadodara, Surat, Rajkot) and Pan-India destination weddings.',
      },
      portraitUrl: {
        type: String,
        default: '',
      },
    },
    contact: {
      whatsappNumber: {
        type: String,
        default: '',
      },
      phoneDisplay: {
        type: String,
        default: '',
      },
      businessEmail: {
        type: String,
        default: '',
      },
      studioAddress: {
        type: String,
        default: 'Gujarat, India',
      },
      servedLocations: {
        type: [String],
        default: ['Gujarat', 'Ahmedabad', 'Kutch', 'Vadodara', 'Surat', 'Rajkot', 'Udaipur'],
      },
    },
    social: {
      instagramUrl: {
        type: String,
        default: 'https://www.instagram.com/rajvadi__anish_sinh__81/',
      },
      instagramHandle: {
        type: String,
        default: '@rajvadi__anish_sinh__81',
      },
      youtubeUrl: {
        type: String,
        default: '',
      },
      threadsUrl: {
        type: String,
        default: 'https://www.threads.net/@rajvadi__anish_sinh__81',
      },
      instagramReels: [
        {
          title: { type: String, trim: true, default: '' },
          tag: { type: String, trim: true, default: 'GUJARAT' },
          instagramPostUrl: { type: String, trim: true, default: '' },
          posterImageUrl: { type: String, trim: true, default: '' },
          videoUrl: { type: String, trim: true, default: '' },
        },
      ],
    },
    packages: {
      type: [packageItemSchema],
      default: [],
    },
    seo: {
      siteTitle: {
        type: String,
        default: 'Rajvadi Anish Sinh | Wedding Photography & Cinematic Films in Gujarat',
      },
      metaDescription: {
        type: String,
        default:
          'Rajvadi Anish Sinh — Luxury Gujarati wedding photography, candid storytelling, pre-wedding shoots, cinematic wedding films, and bespoke wedding albums across Gujarat & India.',
      },
      keywords: {
        type: [String],
        default: [
          'Wedding Photographer in Gujarat',
          'Wedding Photographer in Ahmedabad',
          'Wedding Cinematographer in Gujarat',
          'Gujarati Wedding Photography',
          'Candid Wedding Photographer',
          'Pre Wedding Photographer in Gujarat',
          'Wedding Album Designer',
          'Destination Wedding Photographer',
        ],
      },
      canonicalBaseUrl: {
        type: String,
        default: 'https://rajvadianishsinh.in',
      },
      ogImageUrl: {
        type: String,
        default: '',
      },
      googleAnalyticsId: {
        type: String,
        default: '',
      },
      googleSearchConsoleVerification: {
        type: String,
        default: '',
      },
      metaPixelId: {
        type: String,
        default: '',
      },
    },
  },
  {
    timestamps: true,
    collection: 'WebsiteSettings',
  }
);

export default mongoose.model('WebsiteSettings', websiteSettingsSchema);
