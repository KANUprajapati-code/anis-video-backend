import mongoose from 'mongoose';
import { GALLERY_EVENT_CATEGORIES } from './ClientGallery.js';

const galleryPhotoSchema = new mongoose.Schema(
  {
    galleryRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ClientGallery',
      required: true,
      index: true,
    },
    galleryId: {
      type: String,
      required: true,
      index: true,
    },
    category: {
      type: String,
      enum: GALLERY_EVENT_CATEGORIES,
      required: true,
      default: 'Wedding',
      index: true,
    },
    originalFilename: {
      type: String,
      required: true,
      trim: true,
    },
    mimeType: {
      type: String,
      required: true,
    },
    fileSizeBytes: {
      type: Number,
      default: 0,
    },
    storageType: {
      type: String,
      enum: ['local_private', 'cloudinary_authenticated'],
      required: true,
      default: 'local_private',
    },
    privateKey: {
      type: String,
      required: true,
    },
    caption: {
      type: String,
      trim: true,
      default: '',
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    collection: 'GalleryPhotos',
  }
);

galleryPhotoSchema.index({ galleryRef: 1, category: 1, displayOrder: 1 });

export default mongoose.model('GalleryPhoto', galleryPhotoSchema);
