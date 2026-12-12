import mongoose from 'mongoose';

const testimonialSchema = new mongoose.Schema(
  {
    clientName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    coupleTitle: {
      type: String,
      trim: true,
      default: '',
    },
    weddingLocation: {
      type: String,
      trim: true,
      default: '',
    },
    eventType: {
      type: String,
      trim: true,
      default: '',
    },
    quote: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1200,
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: 5,
    },
    avatarUrl: {
      type: String,
      default: '',
    },
    isVerifiedRealReview: {
      type: Boolean,
      default: false,
    },
    isPublished: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
    collection: 'Testimonials',
  }
);

export default mongoose.model('Testimonial', testimonialSchema);
