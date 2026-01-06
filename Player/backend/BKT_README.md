# Bayesian Knowledge Tracing (BKT) Integration

## Overview

Bayesian Knowledge Tracing (BKT) has been integrated into the Player app as an **optional adaptive assessment feature**. It models the probability that a student has mastered a skill/concept and can be used to adaptively select questions based on the student's current knowledge state.

## Key Features

1. **Non-intrusive Integration**: BKT runs in the background and doesn't affect existing functionality
2. **Automatic Updates**: BKT state is automatically updated when results are submitted
3. **Adaptive Question Selection**: Optional endpoint to get questions based on BKT mastery probability
4. **Per-Topic Tracking**: BKT maintains separate knowledge states for each topic

## How It Works

### BKT Parameters

- **P(L0)**: Initial probability of knowing the skill (default: 0.3)
- **P(T)**: Probability of transitioning from unlearned to learned (default: 0.2)
- **P(G)**: Probability of guessing correctly when skill is not known (default: 0.2)
- **P(S)**: Probability of slipping (getting wrong when skill is known) (default: 0.1)

### Mastery Probability Update

After each question:

- If correct: `P(Ln+1) = (P(Ln) * (1 - P(S))) / P(Correct)`
- If incorrect: `P(Ln+1) = (P(Ln) * P(S)) / P(Incorrect)`
- Then apply transition: `P(Ln+1) = P(Ln+1) + (1 - P(Ln+1)) * P(T)`

## API Endpoints

### 1. Get BKT State

```
GET /api/bkt/:playerId/:topicId
```

Returns the current BKT state for a player and topic. Creates one if it doesn't exist.

### 2. Update BKT State

```
POST /api/bkt/update
Body: {
  playerId: string,
  topicId: string,
  questionId: string (optional),
  isCorrect: boolean,
  difficulty: string (optional)
}
```

Manually update BKT state after a question (usually not needed as it's automatic).

### 3. Get Adaptive Questions

```
GET /api/bkt/adaptive/:playerId/:topicId/:count
```

Returns questions adaptively selected based on BKT mastery probability. This is an **optional** endpoint that can be used instead of the regular question endpoints.

**Response includes:**

- Questions selected based on recommended difficulty
- Current mastery probability
- Recommended difficulty level
- Practice count

### 4. Get BKT Statistics

```
GET /api/bkt/stats/:playerId
```

Returns BKT statistics for a player across all topics.

## 🎯 BKT-Enhanced Question Endpoints (NEW!)

The existing question endpoints now support **optional BKT adaptation** by adding a `playerId` query parameter:

### Enhanced Endpoint 1: Topic-based Questions

```
GET /api/questions/:topic/:easyno/:mediumno/:hardno?playerId=<playerId>
```

**Without playerId (original behavior):**

- Returns questions with exact difficulty distribution specified
- Example: `/api/questions/123/2/3/1` → 2 easy, 3 medium, 1 hard

**With playerId (BKT-adaptive):**

- Automatically adjusts difficulty distribution based on player's mastery
- Example: `/api/questions/123/2/3/1?playerId=456`
  - If mastery < 30%: More easy questions (60% easy, 30% medium, 10% hard)
  - If mastery 30-70%: Balanced (30% easy, 50% medium, 20% hard)
  - If mastery > 70%: More challenging (20% easy, 30% medium, 50% hard)

### Enhanced Endpoint 2: Stage-based Questions

```
GET /api/stages/:topic/:name?playerId=<playerId>
```

**Without playerId (original behavior):**

- Uses stage's default question distribution

**With playerId (BKT-adaptive):**

- Adjusts the stage's question distribution based on player's mastery
- Example: `/api/stages/123/S1?playerId=456`

### Enhanced Endpoint 3: Challenge Mode Questions

```
GET /api/questions_CMode/:easyno/:mediumno/:hardno?playerId=<playerId>&topicId=<topicId>
```

**Without playerId (original behavior):**

- Returns questions with exact difficulty distribution

**With playerId and topicId (BKT-adaptive):**

- Adjusts difficulty distribution based on player's mastery for that topic

## Automatic Integration

BKT is automatically updated when results are submitted via `/api/AddResult`. The update runs asynchronously and doesn't block the response, ensuring no impact on existing functionality.

## Usage Examples

### Using BKT-Enhanced Question Endpoints (Recommended)

Simply add `?playerId=<playerId>` to your existing question endpoints:

```javascript
// Original way (still works - no changes needed)
GET /api/questions/:topic/:easyno/:mediumno/:hardno

// Enhanced way (add playerId for adaptive questions)
GET /api/questions/:topic/:easyno/:mediumno/:hardno?playerId=123456

// Stage-based with BKT
GET /api/stages/:topic/:name?playerId=123456
```

**Frontend Example:**

```javascript
// Get questions for a player - automatically adapts to their skill level
const response = await apiClient.get(
  `/api/questions/${topicId}/${easyNo}/${mediumNo}/${hardNo}?playerId=${userId}`
);
```

### Using Standalone Adaptive Endpoint (Alternative)

```javascript
// Standalone adaptive endpoint
GET /api/bkt/adaptive/:playerId/:topicId/:count
```

### Checking Mastery Status

```javascript
GET /api/bkt/:playerId/:topicId

// Response includes:
{
  currentMastery: 0.75,  // 75% probability of mastery
  practiceCount: 10,
  correctCount: 8,
  // ... other fields
}
```

## Recommended Difficulty Levels

Based on mastery probability:

- **< 0.3**: Easy questions
- **0.3 - 0.7**: Medium questions
- **> 0.7**: Hard questions

## How It Actually Improves Your System

### Before BKT:

- All students get the same difficulty distribution
- A beginner might get too many hard questions (frustrating)
- An advanced student might get too many easy questions (boring)

### After BKT:

- **Personalized difficulty**: Questions match each student's skill level
- **Better engagement**: Students get appropriately challenging questions
- **Efficient learning**: Focuses on the right difficulty level
- **Automatic adaptation**: Gets smarter as students practice

### Real Impact:

1. **Beginners** (mastery < 30%): Get more easy questions to build confidence
2. **Intermediate** (mastery 30-70%): Get balanced mix for steady progress
3. **Advanced** (mastery > 70%): Get more challenging questions to push limits

## Notes

- BKT is **completely optional** - existing question selection works exactly as before
- **Backward compatible**: Endpoints work without `playerId` parameter
- BKT updates are non-blocking and won't affect response times
- BKT parameters can be tuned per topic or user if needed
- Response history is limited to last 100 responses to prevent unbounded growth
- **No frontend changes required**: Just add `?playerId=<id>` to existing API calls

## Future Enhancements

Potential improvements:

- Parameter learning from historical data
- Per-question BKT (instead of per-topic)
- Integration with frontend for real-time adaptive selection
- Visualization of learning progress
