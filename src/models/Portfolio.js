import mongoose from 'mongoose';

export const PORTFOLIO_CATEGORIES = [
  'Wedding',
  'Pre-Wedding',
  'Engagement',
  'Haldi',
  'Mehndi',
  'Reception',
  'Cinematic Films',
  'Wedding Albums',
];

const portfolioSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    category: {
      type: String,
      enum: PORTFOLIO_CATEGORIES,
      required: true,
      index: true,
    },
    mediaType: {
      type: String,
      enum: ['image', 'video'],
      default: 'image',
    },
    imageUrl: {
      type: String,
      default: '',
    },
    thumbnailUrl: {
      type: String,
      default: '',
    },
    videoUrl: {
      type: String,
      default: '',
    },
    publicId: {
      type: String,
      default: '',
    },
    altText: {
      type: String,
      trim: true,
      default: '',
    },
    location: {
      type: String,
      trim: true,
      default: 'Gujarat, India',
    },
    coupleName: {
      type: String,
      trim: true,
      default: '',
    },
    aspectRatio: {
      type: String,
      enum: ['portrait', 'landscape', 'square'],
      default: 'portrait',
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    isClientApproved: {
      type: Boolean,
      default: true,
      index: true,
    },
    storyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'WeddingStory',
      default: null,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    collection: 'Portfolio',
  }
);

portfolioSchema.index({ category: 1, isFeatured: -1, createdAt: -1 });

export default mongoose.model('Portfolio', portfolioSchema);
