import mongoose from 'mongoose';

const galleryAccessLogSchema = new mongoose.Schema(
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
    action: {
      type: String,
      enum: [
        'login_success',
        'login_failed',
        'view_gallery',
        'view_photo',
        'download_photo',
        'download_batch',
        'access_denied',
      ],
      required: true,
      index: true,
    },
    photoId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'GalleryPhoto',
      default: null,
    },
    ipAddress: {
      type: String,
      default: '',
    },
    userAgent: {
      type: String,
      default: '',
    },
    details: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
    collection: 'GalleryAccessLogs',
  }
);

galleryAccessLogSchema.index({ galleryRef: 1, createdAt: -1 });

export default mongoose.model('GalleryAccessLog', galleryAccessLogSchema);
