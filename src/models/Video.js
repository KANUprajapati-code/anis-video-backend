import mongoose from 'mongoose';

const videoSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 180,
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
      enum: ['Wedding Film', 'Highlight Teaser', 'Pre-Wedding Film', 'Traditional Ceremony', 'Drone Reel'],
      default: 'Wedding Film',
      index: true,
    },
    coupleNames: {
      type: String,
      trim: true,
      default: '',
    },
    location: {
      type: String,
      trim: true,
      default: 'Gujarat, India',
    },
    duration: {
      type: String,
      trim: true,
      default: '',
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    sourceType: {
      type: String,
      enum: ['youtube', 'vimeo', 'self_hosted'],
      required: true,
      default: 'youtube',
    },
    videoUrl: {
      type: String,
      required: true,
      trim: true,
    },
    embedUrl: {
      type: String,
      trim: true,
      default: '',
    },
    thumbnailUrl: {
      type: String,
      trim: true,
      default: '',
    },
    publicId: {
      type: String,
      default: '',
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
    collection: 'Videos',
  }
);

export default mongoose.model('Video', videoSchema);
