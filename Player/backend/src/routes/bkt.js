const express = require('express');
const router = express.Router();
const BKT = require('../models/bkt');
const Question = require('../models/question');
const Difficulty = require('../models/difficulty');
const bktService = require('../services/bktService');
const mongoose = require('mongoose');

/**
 * Get or initialize BKT state for a player and topic
 * GET /api/bkt/:playerId/:topicId
 */
router.get('/:playerId/:topicId', async (req, res) => {
  try {
    const playerId = req.params.playerId;
    const topicId = req.params.topicId;

    let bktState = await BKT.findOne({ player: playerId, topic: topicId });

    if (!bktState) {
      // Initialize BKT state with default parameters
      const params = bktService.initializeBKTParameters(topicId, playerId);
      bktState = new BKT({
        player: playerId,
        topic: topicId,
        ...params,
        currentMastery: params.pL0,
      });
      await bktState.save();
    }

    res.json(bktState);
  } catch (error) {
    console.error('Error getting BKT state:', error);
    res.status(500).json({ message: 'Error retrieving BKT state', error: error.message });
  }
});

/**
 * Update BKT state after answering a question
 * POST /api/bkt/update
 * Body: { playerId, topicId, questionId, isCorrect, difficulty }
 */
router.post('/update', async (req, res) => {
  try {
    const { playerId, topicId, questionId, isCorrect, difficulty } = req.body;

    if (!playerId || !topicId || isCorrect === undefined) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    let bktState = await BKT.findOne({ player: playerId, topic: topicId });

    if (!bktState) {
      // Initialize if doesn't exist
      const params = bktService.initializeBKTParameters(topicId, playerId);
      bktState = new BKT({
        player: playerId,
        topic: topicId,
        ...params,
        currentMastery: params.pL0,
      });
    }

    // Update mastery probability using BKT algorithm
    const newMastery = bktService.updateMasteryProbability(
      bktState.currentMastery,
      isCorrect,
      bktState.pT,
      bktState.pS,
      bktState.pG
    );

    // Update BKT state
    bktState.currentMastery = newMastery;
    bktState.practiceCount += 1;
    if (isCorrect) {
      bktState.correctCount += 1;
    }

    // Add to response history
    bktState.responseHistory.push({
      questionId: questionId || null,
      isCorrect,
      difficulty: difficulty || null,
      timestamp: new Date(),
    });

    // Keep only last 100 responses in history to prevent unbounded growth
    if (bktState.responseHistory.length > 100) {
      bktState.responseHistory = bktState.responseHistory.slice(-100);
    }

    bktState.lastUpdated = new Date();
    await bktState.save();

    res.json({
      success: true,
      bktState: {
        currentMastery: bktState.currentMastery,
        practiceCount: bktState.practiceCount,
        correctCount: bktState.correctCount,
        recommendedDifficulty: bktService.getRecommendedDifficulty(bktState.currentMastery),
        isMastered: bktService.isMastered(bktState.currentMastery),
      },
    });
  } catch (error) {
    console.error('Error updating BKT state:', error);
    res.status(500).json({ message: 'Error updating BKT state', error: error.message });
  }
});

/**
 * Get adaptive questions based on BKT
 * GET /api/bkt/adaptive/:playerId/:topicId/:count
 * This is an OPTIONAL adaptive endpoint that uses BKT to select questions
 */
router.get('/adaptive/:playerId/:topicId/:count', async (req, res) => {
  try {
    const playerId = req.params.playerId;
    const topicId = mongoose.Types.ObjectId(req.params.topicId);
    const count = parseInt(req.params.count) || 5;

    // Get BKT state
    let bktState = await BKT.findOne({ player: playerId, topic: topicId });
    if (!bktState) {
      const params = bktService.initializeBKTParameters(topicId, playerId);
      bktState = new BKT({
        player: playerId,
        topic: topicId,
        ...params,
        currentMastery: params.pL0,
      });
      await bktState.save();
    }

    // Get recommended difficulty
    const recommendedDifficulty = bktService.getRecommendedDifficulty(bktState.currentMastery);

    // Get difficulty IDs
    const difficulties = await Difficulty.find();
    const difficultyMap = {};
    difficulties.forEach((d) => {
      difficultyMap[d.dName] = d._id;
    });

    const targetDifficultyId = difficultyMap[recommendedDifficulty];

    // Fetch questions from the recommended difficulty and nearby difficulties
    // This provides some variety while still being adaptive
    const difficultyIds = [];
    if (recommendedDifficulty === 'easy') {
      difficultyIds.push(targetDifficultyId);
      if (difficultyMap.medium) difficultyIds.push(difficultyMap.medium);
    } else if (recommendedDifficulty === 'medium') {
      if (difficultyMap.easy) difficultyIds.push(difficultyMap.easy);
      difficultyIds.push(targetDifficultyId);
      if (difficultyMap.hard) difficultyIds.push(difficultyMap.hard);
    } else {
      if (difficultyMap.medium) difficultyIds.push(difficultyMap.medium);
      difficultyIds.push(targetDifficultyId);
    }

    // Get questions with information gain calculation for better selection
    const questions = await Question.aggregate([
      {
        $match: {
          topic: topicId,
          difficulty: { $in: difficultyIds },
        },
      },
      {
        $sample: { size: Math.min(count * 2, 20) }, // Get more candidates
      },
      {
        $project: {
          questionContent: 1,
          options: 1,
          correctAnswer: 1,
          topic: 1,
          difficulty: 1,
          category: 1,
          noOfInputs: 1,
          inputVal: 1,
        },
      },
    ]);

    // If we have questions, prioritize by difficulty match
    const prioritizedQuestions = questions
      .map((q) => ({
        ...q,
        difficultyMatch: q.difficulty.toString() === targetDifficultyId.toString() ? 1 : 0.5,
      }))
      .sort((a, b) => b.difficultyMatch - a.difficultyMatch)
      .slice(0, count);

    res.json({
      questions: prioritizedQuestions,
      bktInfo: {
        currentMastery: bktState.currentMastery,
        recommendedDifficulty,
        practiceCount: bktState.practiceCount,
      },
    });
  } catch (error) {
    console.error('Error getting adaptive questions:', error);
    res.status(500).json({ message: 'Error getting adaptive questions', error: error.message });
  }
});

/**
 * Get BKT statistics for a player across all topics
 * GET /api/bkt/stats/:playerId
 */
router.get('/stats/:playerId', async (req, res) => {
  try {
    const playerId = req.params.playerId;
    const bktStates = await BKT.find({ player: playerId })
      .populate('topic', 'tName')
      .sort({ lastUpdated: -1 });

    const stats = bktStates.map((state) => ({
      topic: state.topic,
      currentMastery: state.currentMastery,
      practiceCount: state.practiceCount,
      correctCount: state.correctCount,
      accuracy: state.practiceCount > 0 ? state.correctCount / state.practiceCount : 0,
      recommendedDifficulty: bktService.getRecommendedDifficulty(state.currentMastery),
      isMastered: bktService.isMastered(state.currentMastery),
      lastUpdated: state.lastUpdated,
    }));

    res.json(stats);
  } catch (error) {
    console.error('Error getting BKT stats:', error);
    res.status(500).json({ message: 'Error getting BKT stats', error: error.message });
  }
});

module.exports = router;

