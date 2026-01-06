const express = require('express');
const axios = require('axios');
const router = express.Router();
const Result = require('../models/result');
const MultiplayerResult = require('../models/multiplayerResult');
const BKT = require('../models/bkt');
const bktService = require('../services/bktService');


function calculateNextStage(totalScore, stage) {
  let newStage = parseInt(stage.slice(1));

  if (totalScore > 20 && totalScore <= 50) {
    const walkStep = 1;
    newStage = newStage + walkStep;
    stage = `S${newStage}`;
  } else if (totalScore > 50 && totalScore <= 80) {
    const walkStep = 2;
    newStage = newStage + walkStep;
    stage = `S${newStage}`;
  } else if (totalScore > 80 && totalScore <= 100) {
    const walkStep = 3;
    newStage = newStage + walkStep;
    stage = `S${newStage}`;
  }

  return stage;
}
// POST /results
router.post('/AddResult', async (req, res) => {
  try {
    const { player, optionsRes, stage, topicid } = req.body;
    const myScore = await axios.post('http://localhost:3000/api/calculateResult', {
      stage: stage,
      optionsRes: optionsRes,
    });

    const nextStage = calculateNextStage(parseInt(myScore.data.percentageScore), stage);

    const result = new Result({
      player,
      Options_Res: optionsRes,
      Total_Score: parseInt(myScore.data.totalScore),
      stage: nextStage,
    });

    await result.save();

    const updatedPlayer = await axios.post('http://localhost:3000/api/updateSkill', {
      player: player,
      nextStage: nextStage,
      topicid: topicid,
      score: parseInt(myScore.data.percentageScore),
    });

    const U_player = updatedPlayer.data;
    const P_score = parseInt(myScore.data.percentageScore);
    const T_score = parseInt(myScore.data.totalScore);
    const Totalmarks = parseInt(myScore.data.total);
    const T_count = parseInt(myScore.data.count);

    // Update BKT state for each question (non-blocking, doesn't affect response)
    // This is optional and runs asynchronously
    if (topicid && optionsRes && Array.isArray(optionsRes)) {
      updateBKTStateAsync(player, topicid, optionsRes).catch((error) => {
        // Log error but don't fail the request
        console.error('BKT update error (non-critical):', error);
      });
    }

    const data = { U_player, P_score, T_score, Totalmarks, T_count };
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

/**
 * Helper function to update BKT state asynchronously
 * This runs in the background and doesn't block the main response
 */
async function updateBKTStateAsync(playerId, topicId, optionsRes) {
  try {
    // Get or create BKT state
    let bktState = await BKT.findOne({ player: playerId, topic: topicId });
    if (!bktState) {
      const params = bktService.initializeBKTParameters(topicId, playerId);
      bktState = new BKT({
        player: playerId,
        topic: topicId,
        ...params,
        currentMastery: params.pL0,
      });
    }

    // Update BKT for each question response
    for (const response of optionsRes) {
      if (response.question_id && response.IsCorrect !== undefined) {
        const newMastery = bktService.updateMasteryProbability(
          bktState.currentMastery,
          response.IsCorrect,
          bktState.pT,
          bktState.pS,
          bktState.pG
        );

        bktState.currentMastery = newMastery;
        bktState.practiceCount += 1;
        if (response.IsCorrect) {
          bktState.correctCount += 1;
        }

        // Add to response history
        bktState.responseHistory.push({
          questionId: response.question_id,
          isCorrect: response.IsCorrect,
          difficulty: response.difficulty || null,
          timestamp: new Date(),
        });
      }
    }

    // Keep only last 100 responses
    if (bktState.responseHistory.length > 100) {
      bktState.responseHistory = bktState.responseHistory.slice(-100);
    }

    bktState.lastUpdated = new Date();
    await bktState.save();
  } catch (error) {
    // Log but don't throw - this is a background operation
    console.error('Error in async BKT update:', error);
  }
}

router.post('/multiplayerResults', async (req, res) => {
  try {
    const multiplayerResult = new MultiplayerResult(req.body);
    const result = await multiplayerResult.save();
    res.status(201).json(result);
  } catch (err) {
    console.error(err);
    res.status(500).send(err.message);
  }
});

module.exports = router