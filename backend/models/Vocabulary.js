import mongoose from 'mongoose';

const clean = (value) => (typeof value === 'string' ? value.trim() : value);

const vocabularySchema = new mongoose.Schema(
  {
    english: { type: String, required: true, trim: true, minlength: 1, maxlength: 100 },
    german: { type: String, required: true, trim: true, minlength: 1, maxlength: 100 },
    vietnamese: { type: String, required: true, trim: true, minlength: 1, maxlength: 160 },
    type: { type: String, trim: true, default: 'General', maxlength: 40 },
    difficulty: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner',
    },
    favorite: { type: Boolean, default: false },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true },
);

// The uniqueness of a word is now scoped per user, not global — two
// different users are allowed to each save their own "hello" → "hallo".
vocabularySchema.index({ owner: 1, english: 1, german: 1, vietnamese: 1 }, { unique: true });

vocabularySchema.pre('validate', function (next) {
  ['english', 'german', 'vietnamese', 'type'].forEach((key) => {
    this[key] = clean(this[key]);
  });
  next();
});

export default mongoose.model('Vocabulary', vocabularySchema);
