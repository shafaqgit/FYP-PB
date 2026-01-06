const mongoose = require('mongoose');

const BKTSchema = new mongoose.Schema({
  player: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  topic: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Topic',
    required: true,
    index: true,
  },
  // BKT Parameters
  // P(L0) - Initial probability of knowing the skill
  pL0: {
    type: Number,
    default: 0.3,
    min: 0,
    max: 1,
  },
  // P(T) - Probability of transitioning from unlearned to learned
  pT: {
    type: Number,
    default: 0.2,
    min: 0,
    max: 1,
  },
  // P(G) - Probability of guessing correctly when skill is not known
  pG: {
    type: Number,
    default: 0.2,
    min: 0,
    max: 1,
  },
  // P(S) - Probability of slipping (getting wrong when skill is known)
  pS: {
    type: Number,
    default: 0.1,
    min: 0,
    max: 1,
  },
  // Current probability of mastery (P(Ln))
  currentMastery: {
    type: Number,
    default: 0.3,
    min: 0,
    max: 1,
  },
  // Practice count for this topic
  practiceCount: {
    type: Number,
    default: 0,
  },
  // Correct answer count
  correctCount: {
    type: Number,
    default: 0,
  },
  // History of responses (for potential future analysis)
  responseHistory: [{
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
    },
    isCorrect: Boolean,
    difficulty: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Difficulty',
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  }],
  // Last updated timestamp
  lastUpdated: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
  toJSON: {
    virtuals: true,
  },
});

// Compound index for efficient queries
BKTSchema.index({ player: 1, topic: 1 }, { unique: true });

module.exports = mongoose.model('BKT', BKTSchema);

