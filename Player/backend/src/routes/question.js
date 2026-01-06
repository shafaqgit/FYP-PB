const express = require('express');
const mongoose = require('mongoose');
const axios = require('axios');
const router = express.Router();
const User = require('../models/user');
const Question = require('../models/question');
const Topic = require('../models/topic');
const Difficulty = require('../models/difficulty');
const Category = require('../models/category');
const Stage = require('../models/stage');

// Helper function to generate options for dry run questions
function generateOptions(correctOption) {
  const options = [];
  const variance = 20;
  const min = Math.max(0, correctOption - variance);
  const max = Math.min(100, correctOption + variance);
  options.push(correctOption.toString());
  while (options.length < 4) {
    const randomOption = Math.floor(Math.random() * (max - min + 1) + min);
    const randomOptionString = randomOption.toString();
    if (!options.includes(randomOptionString)) {
      options.push(randomOptionString);
    }
  }
  // Shuffle the options using the Fisher-Yates algorithm
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }
  return options;
}

router.get('/Druns', async (req, res) => {
  try {
    const category = await Category.findOne({ cName: "dry run's" });
    if (!category) {
      return res.status(404).json({
        message: 'Category not found',
      });
    }
    const categoryId = category._id;
    const min = 2;
    const max = 16;

  Question.aggregate([
    {
      $match: {
        category: categoryId,
      },
    },
    {
      $sample: {
        size: 3,
      },
    },
    {
      $unwind: {
        path: "$options",
      },
    },
    {
      $group: {
        _id: "$_id",
        questionContent: {
          $first: "$questionContent",
        },
        noOfInputs: {
          $first: "$noOfInputs",
        },
        inputVal: {
          $first: "$inputVal",
        },
        correctAnswer: {
          $first: "$correctAnswer",
        },
        options: {
          $push: "$options",
        },
        topic: {
          $first: "$topic",
        },
        difficulty: {
          $first: "$difficulty",
        },
        category: {
          $first: "$category",
        },
      },
    },
    {
      $project: {
        options: 1,
        questionContent: 1,
        correctAnswer: 1,
        topic: 1,
        difficulty: 1,
        category: 1,
        noOfInputs: 1,
        inputVal: 1,
      },
    },
  ])
    .exec(async (error, questions) => {
      if (error) {
        return res.status(400).json({
          message: 'Error in Displaying Questions',
          error: error,
        });
      }

      const dryRuns = [];
      const promises = questions.map((question) => {
        return new Promise((resolve, reject) => {
          let inputVal = '';
          for (let i = 0; i < question.noOfInputs; i++) {
            const randomInput = Math.floor(Math.random() * (max - min + 1)) + min;
            inputVal += randomInput.toString() + ' ';
          }

          axios
            .post('https://api.codex.jaagrav.in', {
              code: question.questionContent,
              language: 'cpp',
              input: inputVal,
            })
            .then((response) => {
              const correctOption = parseInt(response.data.output);
              const options = generateOptions(correctOption);
              question.inputVal = inputVal;
              question.correctAnswer = correctOption.toString();
              question.options = options;
              dryRuns.push(question);
              resolve();
            })
            .catch((error) => {
              console.log('Error:', error.message);
              reject(error);
            });
        });
      });

      try {
        await Promise.all(promises);
        return res.status(200).json(dryRuns);
      } catch (error) {
        return res.status(400).json({ error });
      }
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Internal server error',
      error: error.message,
    });
  }
});



router.get('/questions', async (req, res) => {
  try {
    const category = await Category.findOne({ cName: "mcq's" });
    if (!category) {
      return res.status(404).json({
        message: 'Category not found',
      });
    }
    const categoryId = category._id;
  Question.aggregate([
    {
      $match: {
        category: categoryId,
      },
    },
    {
      $sample: {
        size: 7, //to shuffle values upto particular index
      },
    },
    {
      $unwind: {
        path: "$options",
      },
    },
    {
      $group: {
        _id: "$_id",
        questionContent: {
          $first: "$questionContent",
        },
        correctAnswer: {
          $first: "$correctAnswer",
        },
        options: {
          $push: "$options",
        },
        topic: {
          $first: "$topic",
        },
        difficulty: {
          $first: "$difficulty",
        },
        category: {
          $first: "$category",
        },
      },
    },
    {
      $project: {
        options: 1,
        questionContent: 1,
        correctAnswer: 1,
        topic: 1,
        difficulty: 1,
        category: 1,
      },
    },
  ]).exec((error, question) => {
      if (error) {
        return res.status(400).json({
          message: 'Error in Displaying Questions',
          error: error,
        });
      }

      axios
        .get('http://localhost:3000/api/Druns')
        .then((response) => {
          const dryRuns = response.data;
          dryRuns.forEach((dryRun) => {
            question.push(dryRun);
          });
          return res.status(200).json(question);
        })
        .catch((error) => {
          console.log('Error:', error.message);
          return res.status(400).json({ error });
        });
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Internal server error',
      error: error.message,
    });
  }
});

router.get('/questions/:topic', (req, res) => {
  try {
    const topic = mongoose.Types.ObjectId(req.params.topic);

  Question.aggregate([
    {
      $match: { topic },
    },
    {
      $group: {
        _id: "$difficulty",
        questions: { $push: "$$ROOT" },
      },
    },
    {
      $project: {
        easy: {
          // $slice: ["$questions", 4] // you can change this to your preferred number of questions
          $slice: [{ $slice: ["$questions", 2, { $size: "$questions" }] }, 2], // you can change this to your preferred number of questions
        },
        medium: {
          $slice: [{ $slice: ["$questions", 0, { $size: "$questions" }] }, 0], // you can change this to your preferred number of questions
        },
        hard: {
          $slice: [{ $slice: ["$questions", 1, { $size: "$questions" }] }, 1], // you can change this to your preferred number of questions
        },
      },
    },
    {
      $project: {
        questions: {
          $concatArrays: ["$easy", "$medium", "$hard"],
        },
      },
    },
    {
      $unwind: "$questions",
    },
    {
      $sample: { size: 3 }, // you can change this to your preferred number of questions
    },
    {
      $replaceRoot: { newRoot: "$questions" },
    },
    {
      $project: {
        options: 1,
        questionContent: 1,
        correctAnswer: 1,
        topic: 1,
        difficulty: 1,
        category: 1,
      },
    },
  ]).exec((error, question) => {
      if (error) {
        return res.status(400).json({
          message: 'Error in Displaying Questions',
          error: error,
        });
      }
      return res.status(200).json(question);
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Internal server error',
      error: error.message,
    });
  }
});


router.get('/questions_CMode/:easyno/:mediumno/:hardno', async (req, res) => {
  try {
    let easyno = parseInt(req.params.easyno);
    let mediumno = parseInt(req.params.mediumno);
    let hardno = parseInt(req.params.hardno);
    const playerId = req.query.playerId; // Optional: player ID for BKT adaptation
    const topicId = req.query.topicId; // Optional: topic ID for BKT adaptation
    
    // BKT-based adaptive adjustment (optional, backward compatible)
    if (playerId && topicId) {
      try {
        const BKT = require('../models/bkt');
        const bktService = require('../services/bktService');
        const topic = mongoose.Types.ObjectId(topicId);
        
        let bktState = await BKT.findOne({ player: playerId, topic: topic });
        if (bktState && bktState.practiceCount > 0) {
          const mastery = bktState.currentMastery;
          const total = easyno + mediumno + hardno;
          
          // Adjust difficulty distribution based on mastery probability
          if (mastery < 0.3) {
            // Beginner: More easy questions
            easyno = Math.max(1, Math.ceil(total * 0.6));
            mediumno = Math.max(1, Math.ceil(total * 0.3));
            hardno = Math.max(0, total - easyno - mediumno);
          } else if (mastery < 0.7) {
            // Intermediate: Balanced distribution
            easyno = Math.max(1, Math.ceil(total * 0.3));
            mediumno = Math.max(1, Math.ceil(total * 0.5));
            hardno = Math.max(0, total - easyno - mediumno);
          } else {
            // Advanced: More challenging questions
            easyno = Math.max(0, Math.ceil(total * 0.2));
            mediumno = Math.max(1, Math.ceil(total * 0.3));
            hardno = Math.max(1, total - easyno - mediumno);
          }
        }
      } catch (bktError) {
        // If BKT fails, use original values (backward compatible)
        console.log('BKT adjustment failed, using original values:', bktError.message);
      }
    }

    const easy = mongoose.Types.ObjectId('637da44e532f263d8e18b707');
    const medium = mongoose.Types.ObjectId('637da440532f263d8e18b704');
    const hard = mongoose.Types.ObjectId('637da455532f263d8e18b70a');
  Question.aggregate([
    {
      $group: {
        _id: "$difficulty",
        questions: {
          $push: "$$ROOT",
        },
      },
    },

    {
      $facet: {
        easy: [
          { $match: { _id: easy } },
          {
            $project: {
              questions: {
                $map: {
                  input: "$questions",
                  as: "q",
                  in: { $mergeObjects: ["$$q", { random: { $rand: {} } }] },
                },
              },
            },
          },
          { $unwind: "$questions" },
          { $sort: { "questions.random": 1 } },
          { $limit: easyno },
          { $group: { _id: "$_id", questions: { $push: "$questions" } } },
        ],

        medium: [
          { $match: { _id: medium } },
          {
            $project: {
              questions: {
                $map: {
                  input: "$questions",
                  as: "q",
                  in: { $mergeObjects: ["$$q", { random: { $rand: {} } }] },
                },
              },
            },
          },
          { $unwind: "$questions" },
          { $sort: { "questions.random": 1 } },
          { $limit: mediumno },
          { $group: { _id: "$_id", questions: { $push: "$questions" } } },
        ],
        hard: [
          { $match: { _id: hard } },
          {
            $project: {
              questions: {
                $map: {
                  input: "$questions",
                  as: "q",
                  in: { $mergeObjects: ["$$q", { random: { $rand: {} } }] },
                },
              },
            },
          },
          { $unwind: "$questions" },
          { $sort: { "questions.random": 1 } },
          { $limit: hardno },
          { $group: { _id: "$_id", questions: { $push: "$questions" } } },
        ],
      },
    },

    {
      $project: {
        questions: {
          $concatArrays: [
            "$easy.questions",
            "$medium.questions",
            "$hard.questions",
          ],
        },
      },
    },

    {
      $unwind: "$questions",
    },

    {
      $unwind: "$questions",
    },

    {
      $group: {
        _id: "$questions._id",
        questionContent: {
          $first: "$questions.questionContent",
        },
        options: {
          $addToSet: '$questions.options',
        },
        correctAnswer: {
          $first: "$questions.correctAnswer",
        },
        difficulty: {
          $first: "$questions.difficulty",
        },

        topic: {
          $first: "$questions.topic",
        },
        category: {
          $first: "$questions.category",
        },
      },
    },

    {
      $sample: {
        size: 6,
      },
    },
  ]).exec((err, questions) => {
      if (err) {
        console.log(err);
        return res.status(500).json({
          message: 'Error getting questions',
        });
      }
      return res.status(200).json(questions);
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Internal server error',
      error: error.message,
    });
  }
});



router.get('/questions/:topic/:easyno/:mediumno/:hardno', async (req, res) => {
  try {
    let easyno = parseInt(req.params.easyno);
    let mediumno = parseInt(req.params.mediumno);
    let hardno = parseInt(req.params.hardno);
    const topic = mongoose.Types.ObjectId(req.params.topic);
    const playerId = req.query.playerId; // Optional: player ID for BKT adaptation
    
    // BKT-based adaptive adjustment (optional, backward compatible)
    if (playerId) {
      try {
        const BKT = require('../models/bkt');
        const bktService = require('../services/bktService');
        
        let bktState = await BKT.findOne({ player: playerId, topic: topic });
        if (bktState && bktState.practiceCount > 0) {
          const mastery = bktState.currentMastery;
          const total = easyno + mediumno + hardno;
          
          // Adjust difficulty distribution based on mastery probability
          if (mastery < 0.3) {
            // Beginner: More easy questions (60% easy, 30% medium, 10% hard)
            easyno = Math.max(1, Math.ceil(total * 0.6));
            mediumno = Math.max(1, Math.ceil(total * 0.3));
            hardno = Math.max(0, total - easyno - mediumno);
          } else if (mastery < 0.7) {
            // Intermediate: Balanced distribution (30% easy, 50% medium, 20% hard)
            easyno = Math.max(1, Math.ceil(total * 0.3));
            mediumno = Math.max(1, Math.ceil(total * 0.5));
            hardno = Math.max(0, total - easyno - mediumno);
          } else {
            // Advanced: More challenging questions (20% easy, 30% medium, 50% hard)
            easyno = Math.max(0, Math.ceil(total * 0.2));
            mediumno = Math.max(1, Math.ceil(total * 0.3));
            hardno = Math.max(1, total - easyno - mediumno);
          }
        }
      } catch (bktError) {
        // If BKT fails, use original values (backward compatible)
        console.log('BKT adjustment failed, using original values:', bktError.message);
      }
    }
    
    const easy = mongoose.Types.ObjectId('637da44e532f263d8e18b707');
    const medium = mongoose.Types.ObjectId('637da440532f263d8e18b704');
    const hard = mongoose.Types.ObjectId('637da455532f263d8e18b70a');
  Question.aggregate([
    {
      $match: {
        topic: topic,
      },
    },
    
    {
      $group: {
        _id: "$difficulty",
        questions: {
          $push: "$$ROOT"
        }
      }
    },
    
    {
      $facet: {
        easy: [
          { $match: { _id: easy } },
          { $project: { questions: { $map: { input: "$questions", as: "q", in: { $mergeObjects: [ "$$q", { random: { $rand: {} } } ] } } } } },
          { $unwind: "$questions" },
          { $sort: { "questions.random": 1 } },
          { $limit: easyno },
          { $group: { _id: "$_id", questions: { $push: "$questions" } } }
        ],
       
    
        medium: [
          { $match: { _id: medium } },
          { $project: { questions: { $map: { input: "$questions", as: "q", in: { $mergeObjects: [ "$$q", { random: { $rand: {} } } ] } } } } },
          { $unwind: "$questions" },
          { $sort: { "questions.random": 1 } },
          { $limit: mediumno },
          { $group: { _id: "$_id", questions: { $push: "$questions" } } }
        ],
        hard: [
          { $match: { _id: hard} },
          { $project: { questions: { $map: { input: "$questions", as: "q", in: { $mergeObjects: [ "$$q", { random: { $rand: {} } } ] } } } } },
          { $unwind: "$questions" },
          { $sort: { "questions.random": 1 } },
          { $limit: hardno },
          { $group: { _id: "$_id", questions: { $push: "$questions" } } }
        ]
      }
    },
    
    {
      $project: {
        questions: {
          $concatArrays: [ "$easy.questions", "$medium.questions", "$hard.questions" ]
        }
      }
    },
    

    {
      $unwind: "$questions"
    },
    
    {
      $unwind: "$questions"
    },
    
    {
            $group: {
              _id: "$questions._id",
              questionContent: {
                $first: "$questions.questionContent"
              },
              options: {
                $addToSet: '$questions.options',
              },
              correctAnswer: {
                $first: "$questions.correctAnswer"
              },
              difficulty: {
                $first: "$questions.difficulty"
              },
              topic: {
                $first: "$questions.topic"
              },
              category: {
                $first: "$questions.category"
              }
            }
          
    },
    
    {
            $sample: {
              size: 6
            }
   }
    ]).exec((err, questions) => {
        if (err) {
          console.log(err);
          return res.status(500).json({
            message: 'Error getting questions',
          });
        }
        return res.status(200).json(questions);
      });
  } catch (error) {
    return res.status(500).json({
      message: 'Internal server error',
      error: error.message,
    });
  }
});


router.post('/calculateResult', async (req, res) => {
  try {
    let totalScore = 0;
    let count = 0;
    const stage = req.body.stage;
    const optionsRes = req.body.optionsRes;

    const difficulty = await Difficulty.find();
    const difficulties = {
      easy: '',
      medium: '',
      hard: '',
    };
    difficulty.forEach((item) => {
      if (item.dName === 'easy') {
        difficulties.easy = item._id;
      } else if (item.dName === 'medium') {
        difficulties.medium = item._id;
      } else if (item.dName === 'hard') {
        difficulties.hard = item._id;
      }
    });
    const stagefound = await Stage.findOne({ stageName: stage });

    if (!stagefound) {
      return res.status(404).json({ message: 'Stage not found' });
    }
    const { weightage, total } = stagefound;

    const values = weightage.join(',');
    const array = values.split(',');

    optionsRes.forEach((item) => {
      if (item.difficulty === difficulties.easy.toString()) {
        if (item.IsCorrect) {
          totalScore = totalScore + parseInt(array[0]);
          count++;
        }
      } else if (item.difficulty === difficulties.medium.toString()) {
        if (item.IsCorrect) {
          totalScore = totalScore + parseInt(array[1]);
          count++;
        }
      } else if (item.difficulty === difficulties.hard.toString()) {
        if (item.IsCorrect) {
          totalScore = totalScore + parseInt(array[2]);
          count++;
        }
      }
    });

    const percentageScore = (totalScore / total) * 100;
    const data = { totalScore, percentageScore, total, count };
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/updateSkill', async (req, res) => {
  try {
    const player = req.body.player;
    const nextStage = req.body.nextStage;
    const topicid = mongoose.Types.ObjectId(req.body.topicid);
    const score = req.body.score;

    const foundPlayer = await User.findById(player);
    const topicIndex = foundPlayer.personalTopics.findIndex((topic) => topic._id.toString() === topicid.toString());

    if (topicIndex === -1) {
      return res.status(404).json({ message: 'Topic not found for this player' });
    }

    if (score > 10) {
      foundPlayer.personalTopics[topicIndex].assessmentCompleted = true;
      if (topicIndex + 1 !== foundPlayer.personalTopics.length) {
        foundPlayer.personalTopics[topicIndex + 1].locked = false;
      }
    }

    foundPlayer.personalTopics[topicIndex].stage = nextStage;
    const stage = foundPlayer.personalTopics[topicIndex].stage;

    if (stage === 'S1' || stage === 'S2' || stage === 'S3' || stage === 'S4') {
      foundPlayer.personalTopics[topicIndex].skillLevel = 1;
    } else if (stage === 'S5' || stage === 'S6' || stage === 'S7' || stage === 'S8' || stage === 'S9' || stage === 'S10' || stage === 'S11') {
      foundPlayer.personalTopics[topicIndex].skillLevel = 2;
    } else if (stage === 'S12') {
      foundPlayer.personalTopics[topicIndex].skillLevel = 3;
    }

    await User.updateOne({ _id: player }, { $set: { personalTopics: foundPlayer.personalTopics } });
    const updatedPlayer = await User.findById(player);

    return res.status(200).json(updatedPlayer);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/stages/:topic/:name', async (req, res) => {
  try {
    const stage = await Stage.findOne({ stageName: req.params.name });

    if (!stage) {
      return res.status(404).json({ message: 'Stage not found' });
    }
    const { numberOfQuestions } = stage;
    const values = numberOfQuestions.join(',');
    const array = values.split(',');
    
    // Pass playerId as query parameter if provided (for BKT adaptation)
    const playerId = req.query.playerId;
    let url = `http://localhost:3000/api/questions/${req.params.topic}/${array[0]}/${array[1]}/${array[2]}`;
    if (playerId) {
      url += `?playerId=${playerId}`;
    }

    const response = await axios.get(url);
    res.send(response.data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


module.exports = router;
