import mongoose from 'mongoose';

export const ALBUM_CATEGORIES = [
  'Luxury Wedding Albums',
  'Traditional Albums',
  'Premium Leather Albums',
  'Acrylic Cover Albums',
  'Couple Photo Books',
  'Family Albums',
  'Wedding Frames',
];

const albumSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    category: {
      type: String,
      enum: ALBUM_CATEGORIES,
      required: true,
      index: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    coverStyle: {
      type: String,
      trim: true,
      default: 'Bespoke Editorial Finish',
    },
    materialPreset: {
      type: String,
      enum: ['leather', 'acrylic', 'velvet', 'linen'],
      default: 'leather',
    },
    coverImage: {
      url: { type: String, default: '' },
      alt: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    sampleSpreads: [
      {
        url: { type: String, required: true },
        caption: { type: String, default: '' },
        publicId: { type: String, default: '' },
      },
    ],
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    isPublished: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
    collection: 'Albums',
  }
);

export default mongoose.model('Album', albumSchema);
