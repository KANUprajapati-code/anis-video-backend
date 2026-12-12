import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    bookingCode: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    enquiryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Enquiry',
      default: null,
    },
    clientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Client',
      default: null,
    },
    coupleNames: {
      type: String,
      required: true,
      trim: true,
    },
    phoneNumber: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    weddingDate: {
      type: Date,
      required: true,
      index: true,
    },
    weddingLocation: {
      type: String,
      required: true,
      trim: true,
    },
    packageName: {
      type: String,
      trim: true,
      default: 'Custom Wedding Package',
    },
    services: [
      {
        type: String,
        trim: true,
      },
    ],
    status: {
      type: String,
      enum: ['Confirmed', 'In Progress', 'Completed', 'Cancelled'],
      default: 'Confirmed',
      index: true,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
    collection: 'Bookings',
  }
);

bookingSchema.index({ weddingDate: 1, status: 1 });

export default mongoose.model('Booking', bookingSchema);
