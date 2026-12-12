import mongoose from 'mongoose';

const clientSchema = new mongoose.Schema(
  {
    coupleNames: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    primaryContactName: {
      type: String,
      trim: true,
      default: '',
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
      index: true,
    },
    city: {
      type: String,
      trim: true,
      default: 'Gujarat',
    },
    weddingDate: {
      type: Date,
      default: null,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
    collection: 'Clients',
  }
);

export default mongoose.model('Client', clientSchema);
