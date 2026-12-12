import mongoose from 'mongoose';

const weddingStorySchema = new mongoose.Schema(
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
    coupleNames: {
      type: String,
      required: true,
      trim: true,
    },
    weddingLocation: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    eventDate: {
      type: Date,
      default: null,
    },
    eventType: {
      type: String,
      required: true,
      trim: true,
      default: 'Gujarati Royal Wedding',
    },
    summary: {
      type: String,
      trim: true,
      default: '',
    },
    storyNarrative: {
      type: String,
      trim: true,
      default: '',
    },
    coverImage: {
      url: { type: String, default: '' },
      alt: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    galleryImages: [
      {
        url: { type: String, required: true },
        alt: { type: String, default: '' },
        category: { type: String, default: 'Wedding' },
        publicId: { type: String, default: '' },
      },
    ],
    cinematicFilmId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Video',
      default: null,
    },
    albumId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Album',
      default: null,
    },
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
    collection: 'WeddingStories',
  }
);

export default mongoose.model('WeddingStory', weddingStorySchema);
