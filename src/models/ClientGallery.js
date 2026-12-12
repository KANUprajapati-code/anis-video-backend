import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

export const GALLERY_EVENT_CATEGORIES = [
  'Wedding',
  'Haldi',
  'Mehndi',
  'Reception',
  'Family',
  'Couple Portraits',
];

const clientGallerySchema = new mongoose.Schema(
  {
    galleryId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    clientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Client',
      required: true,
      index: true,
    },
    weddingEventName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    coupleNames: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    weddingLocation: {
      type: String,
      trim: true,
      default: 'Gujarat, India',
    },
    eventDate: {
      type: Date,
      default: null,
    },
    welcomeNote: {
      type: String,
      trim: true,
      default: 'Your private collection captured by Rajvadi Anish Sinh.',
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    accessTokenSecret: {
      type: String,
      required: true,
      select: false,
    },
    allowDownload: {
      type: Boolean,
      default: true,
    },
    allowBatchDownload: {
      type: Boolean,
      default: true,
    },
    expiresAt: {
      type: Date,
      default: null,
      index: true,
    },
    isRevoked: {
      type: Boolean,
      default: false,
      index: true,
    },
    photoCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    collection: 'ClientGalleries',
  }
);

clientGallerySchema.methods.comparePassword = async function comparePassword(plainPassword) {
  return bcrypt.compare(plainPassword, this.passwordHash);
};

clientGallerySchema.statics.hashPassword = async function hashPassword(plainPassword) {
  const salt = await bcrypt.genSalt(12);
  return bcrypt.hash(plainPassword, salt);
};

export default mongoose.model('ClientGallery', clientGallerySchema);
