import mongoose from 'mongoose';
const { Schema } = mongoose;

const userSchema = new Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  name: { type: String, required: true, trim: true },
  qualification: { type: String, default: '' },
  regNo: { type: String, default: '' },
  clinicName: { type: String, default: '' },
  clinicAddress: { type: String, default: '' },
  clinicPhone: { type: String, default: '' },
  signature: { type: String, default: '' },
}, { timestamps: true });

const medicine = new Schema({
  name: { type: String, required: true, trim: true },
  strength: String, form: String, dose: String, freq: String, duration: String, notes: String,
}, { _id: false });

const rxSchema = new Schema({
  doctor: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  patient: {
    name: { type: String, required: true, trim: true },
    age: String, sex: String, weight: String, allergy: String,
  },
  date: { type: Date, default: Date.now },
  diagnosis: { type: String, default: '' },
  medicines: { type: [medicine], default: [] },
  advice: { type: String, default: '' },
  followUp: { type: String, default: '' },
}, { timestamps: true });

export const User = mongoose.model('User', userSchema);
export const Rx = mongoose.model('Rx', rxSchema);
