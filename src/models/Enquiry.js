import mongoose from 'mongoose';

const enquirySchema = new mongoose.Schema(
  {
    referenceCode: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    phoneNumber: {
      type: String,
      required: true,
      trim: true,
      maxlength: 30,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 160,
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
      maxlength: 200,
    },
    eventType: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    numberOfEvents: {
      type: Number,
      required: true,
      min: 1,
      max: 20,
      default: 1,
    },
    requiredServices: [
      {
        type: String,
        trim: true,
      },
    ],
    estimatedBudget: {
      type: String,
      trim: true,
      default: 'To be discussed',
    },
    additionalMessage: {
      type: String,
      trim: true,
      maxlength: 2500,
      default: '',
    },
    source: {
      type: String,
      enum: ['contact_form', 'package_quote', 'service_page', 'album_enquiry', 'whatsapp'],
      default: 'contact_form',
    },
    status: {
      type: String,
      enum: ['New', 'Contacted', 'Quoted', 'Booked', 'Completed', 'Archived'],
      default: 'New',
      index: true,
    },
    conversionStatus: {
      type: String,
      enum: ['Pending', 'Converted', 'Lost'],
      default: 'Pending',
    },
    internalNotes: {
      type: String,
      trim: true,
      default: '',
    },
    followUpDate: {
      type: Date,
      default: null,
    },
    convertedBookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      default: null,
    },
  },
  {
    timestamps: true,
    collection: 'Enquiries',
  }
);

enquirySchema.index({ createdAt: -1, status: 1 });

export default mongoose.model('Enquiry', enquirySchema);
