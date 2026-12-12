import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    gujaratiSubtitle: {
      type: String,
      trim: true,
      default: '',
    },
    shortDescription: {
      type: String,
      required: true,
      trim: true,
      maxlength: 400,
    },
    fullDescription: {
      type: String,
      required: true,
      trim: true,
    },
    deliverables: [
      {
        type: String,
        trim: true,
      },
    ],
    coverImage: {
      url: { type: String, default: '' },
      alt: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    galleryImages: [
      {
        url: { type: String, required: true },
        alt: { type: String, default: '' },
        publicId: { type: String, default: '' },
      },
    ],
    featuredVideoId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Video',
      default: null,
    },
    displayOrder: {
      type: Number,
      default: 0,
      index: true,
    },
    isConfirmed: {
      type: Boolean,
      default: true,
      index: true,
    },
    seoTitle: { type: String, trim: true, default: '' },
    seoDescription: { type: String, trim: true, default: '' },
  },
  {
    timestamps: true,
    collection: 'Services',
  }
);

export default mongoose.model('Service', serviceSchema);
