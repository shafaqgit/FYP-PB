const express = require('express');
const axios = require('axios');
const router = express.Router();
const Result = require('../models/result');
const MultiplayerResult = require('../models/multiplayerResult');
const User = require('../models/user');
const mongoose = require('mongoose');
const Question = require('../models/question');

router.get('/multiplayerMatchResults/:playerId', async (req, res) => {
  try {
    const playerId = mongoose.Types.ObjectId(req.params.playerId);

    MultiplayerResult.aggregate([
      { $match: { players: { $elemMatch: { [playerId]: { $exists: true } } } } },
      {
        $group: {
          _id: null,
          gamesWon: {
            $sum: {
              $cond: {
                if: {
                  $and: [
                    { $eq: ['$winner', playerId] },
                  ],
                },
                then: 1,
                else: 0,
              },
            },
          },
          gamesLost: {
            $sum: {
              $cond: {
                if: {
                  $and: [
                    { $ne: ['$winner', playerId] },
                  ],
                },
                then: 1,
                else: 0,
              },
            },
          },
          totalGames: { $sum: 1 },
        },
      },
      { $project: { _id: 0 } },
    ], (err, results) => {
      if (err) {
        console.error(err);
        res.status(500).send('Error retrieving results');
      } else {
        res.json(results);
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error', error: error.message });
  }
});

router.get('/multiplayerAllResults', async (req, res) => {
  try {
    const players = await User.find({}, { _id: 1 });
    const allResults = [];

    for (let i = 0; i < players.length; i++) {
      const p_id = players[i]._id.toString();

      await MultiplayerResult.aggregate([
        { $match: { players: { $elemMatch: { [p_id]: { $exists: true } } } } },
        {
          $group: {
            _id: '$winner',
            gamesWon: { $sum: { $cond: { if: { $eq: ['$winner', p_id] }, then: 1, else: 0 } } },
            gamesLost: { $sum: { $cond: { if: { $ne: ['$winner', p_id] }, then: 1, else: 0 } } },
          },
        },
      ], (err, results) => {
        if (err) {
          console.error(err);
          res.status(500).send('Error retrieving results');
        } else {
          let myIndex = 0;
          if (results[0]._id === p_id) {
            results[0].gamesWon = results[1].gamesLost;
          } else {
            results[1].gamesWon = results[0].gamesLost;
            myIndex = 1;
          }

          results[myIndex].totalGames = results[myIndex].gamesWon + results[myIndex].gamesLost;
          allResults.push(results[myIndex]);
        }
      });
    }

    res.json(allResults);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error', error: error.message });
  }
});


router.get('/multiplayerMatchResults', async (req, res) => {
  try {
    const users = await User.find();
    const playerResults = {};

    await Promise.all(users.map(async (user) => {
      const playerId = user._id;

      try {
        const results = await MultiplayerResult.aggregate([
          { $match: { players: { $elemMatch: { [playerId]: { $exists: true } } } } },
          {
            $group: {
              _id: null,
              gamesWon: {
                $sum: {
                  $cond: {
                    if: {
                      $and: [
                        { $eq: ['$winner', playerId] },
                      ],
                    },
                    then: 1,
                    else: 0,
                  },
                },
              },
              gamesLost: {
                $sum: {
                  $cond: {
                    if: {
                      $and: [
                        { $ne: ['$winner', playerId] },
                      ],
                    },
                    then: 1,
                    else: 0,
                  },
                },
              },
              totalGames: { $sum: 1 },
            },
          },
          { $project: { _id: 0 } },
        ]);

        playerResults[playerId] = results;
      } catch (err) {
        console.error(err);
        res.status(500).send('Error retrieving results');
      }
    }));

    res.json(playerResults);
  } catch (err) {
    console.error(err);
    res.status(500).send('Error retrieving results');
  }
});

router.get('/playerScores', async (req, res) => {
  try {
    Result.aggregate([
      {
        $lookup: {
          from: 'users',
          localField: 'player',
          foreignField: '_id',
          as: 'user',
        },
      },
      {
        $unwind: '$user',
      },
      {
        $group: {
          _id: '$player',
          playerName: { $first: '$user.firstName' },
          scores: { $push: '$Total_Score' },
        },
      },
    ]).exec()
      .then((result) => {
        return res.status(200).json(result);
      })
      .catch((error) => {
        return res.status(400).json(error);
      });
  } catch (error) {
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  }
});


module.exports = router