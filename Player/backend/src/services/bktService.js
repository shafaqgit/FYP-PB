/**
 * Bayesian Knowledge Tracing (BKT) Service
 * 
 * BKT models the probability that a student has mastered a skill.
 * It uses 4 parameters:
 * - P(L0): Initial probability of knowing the skill
 * - P(T): Probability of transitioning from unlearned to learned
 * - P(G): Probability of guessing correctly when skill is not known
 * - P(S): Probability of slipping (getting wrong when skill is known)
 */

/**
 * Calculate the probability of a correct answer given current mastery
 * P(Correct | Ln) = P(Ln) * (1 - P(S)) + (1 - P(Ln)) * P(G)
 */
function calculateCorrectProbability(pLn, pS, pG) {
  return pLn * (1 - pS) + (1 - pLn) * pG;
}

/**
 * Update mastery probability after observing a response
 * 
 * If correct:
 *   P(Ln+1) = P(Ln | Correct) = (P(Ln) * (1 - P(S))) / P(Correct)
 * 
 * If incorrect:
 *   P(Ln+1) = P(Ln | Incorrect) = (P(Ln) * P(S)) / P(Incorrect)
 * 
 * Then apply transition:
 *   P(Ln+1) = P(Ln+1) + (1 - P(Ln+1)) * P(T)
 */
function updateMasteryProbability(currentMastery, isCorrect, pT, pS, pG) {
  const pCorrect = calculateCorrectProbability(currentMastery, pS, pG);
  const pIncorrect = 1 - pCorrect;

  let newMastery;

  if (isCorrect) {
    // P(Ln | Correct) = (P(Ln) * (1 - P(S))) / P(Correct)
    newMastery = (currentMastery * (1 - pS)) / pCorrect;
  } else {
    // P(Ln | Incorrect) = (P(Ln) * P(S)) / P(Incorrect)
    newMastery = (currentMastery * pS) / pIncorrect;
  }

  // Apply transition: P(Ln+1) = P(Ln+1) + (1 - P(Ln+1)) * P(T)
  // This accounts for learning that might have occurred
  newMastery = newMastery + (1 - newMastery) * pT;

  // Ensure probability stays within [0, 1]
  return Math.max(0, Math.min(1, newMastery));
}

/**
 * Determine recommended difficulty based on mastery probability
 */
function getRecommendedDifficulty(masteryProbability) {
  if (masteryProbability < 0.3) {
    return 'easy';
  } else if (masteryProbability < 0.7) {
    return 'medium';
  } else {
    return 'hard';
  }
}

/**
 * Calculate information gain for a question
 * Higher information gain means the question will provide more information about student's knowledge
 */
function calculateInformationGain(currentMastery, pS, pG) {
  const pCorrect = calculateCorrectProbability(currentMastery, pS, pG);
  const pIncorrect = 1 - pCorrect;

  // Entropy before observing the answer
  const entropyBefore = -(
    currentMastery * Math.log2(currentMastery + 1e-10) +
    (1 - currentMastery) * Math.log2(1 - currentMastery + 1e-10)
  );

  // Expected entropy after observing the answer
  const masteryIfCorrect = updateMasteryProbability(currentMastery, true, 0, pS, pG);
  const masteryIfIncorrect = updateMasteryProbability(currentMastery, false, 0, pS, pG);

  const entropyIfCorrect = -(
    masteryIfCorrect * Math.log2(masteryIfCorrect + 1e-10) +
    (1 - masteryIfCorrect) * Math.log2(1 - masteryIfCorrect + 1e-10)
  );

  const entropyIfIncorrect = -(
    masteryIfIncorrect * Math.log2(masteryIfIncorrect + 1e-10) +
    (1 - masteryIfIncorrect) * Math.log2(1 - masteryIfIncorrect + 1e-10)
  );

  const expectedEntropyAfter = pCorrect * entropyIfCorrect + pIncorrect * entropyIfIncorrect;

  // Information gain = entropy reduction
  return entropyBefore - expectedEntropyAfter;
}

/**
 * Initialize BKT parameters with default or learned values
 * Can be customized per topic or user
 */
function initializeBKTParameters(topicId = null, userId = null) {
  // Default parameters - can be tuned based on domain knowledge
  // These are typical values from educational research
  return {
    pL0: 0.3,  // 30% chance of initial knowledge
    pT: 0.2,   // 20% chance of learning per practice
    pG: 0.2,   // 20% chance of guessing correctly
    pS: 0.1,   // 10% chance of making a mistake when known
  };
}

/**
 * Check if mastery threshold is reached
 */
function isMastered(masteryProbability, threshold = 0.95) {
  return masteryProbability >= threshold;
}

module.exports = {
  updateMasteryProbability,
  calculateCorrectProbability,
  getRecommendedDifficulty,
  calculateInformationGain,
  initializeBKTParameters,
  isMastered,
};

