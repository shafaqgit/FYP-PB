const express = require('express');
const router = express.Router();
const User = require('../models/user');
const multer = require('multer');
const path = require('path');
const bcrypt = require('bcrypt');

// Store the selected Pictures in the 'public/uploads' directory
const Storage = multer.diskStorage({
  destination: './public/uploads/',
  filename: (req, file, cb) => {
    const r = (Math.random() + 1).toString(36).substring(7);
    cb(null, `${file.originalname}-${r}-${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage: Storage,
});


// Get Profile Picture
router.get('/Image/:id', async (req, res) => {
  try {
    const reqPath = path.join(__dirname, '../../');
    const filepath = `${reqPath}/public/uploads/${req.params.id}`;
    res.sendFile(filepath);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving image', error: error.message });
  }
});

// Send request to a user
router.put('/:id/request', async (req, res) => {
  if (req.body.userId !== req.params.id) {
    try {
      const user = await User.findById(req.params.id);
      const currentUser = await User.findById(req.body.userId);
      if (!user.friendRequests.includes(req.body.userId)) {
        await user.updateOne({ $push: { friendRequests: currentUser._id } });
        await currentUser.updateOne({ $push: { sentRequests: user._id } });
        res.status(200).json('Friend Request has been sent');
      } else {
        res.status(403).json('You have already Requested this user');
      }
    } catch (err) {
      res.status(500).json(err);
    }
  } else {
    res.status(403).json('You cannot send request to yourself');
  }
});


// Remove user from the friend-list
router.put('/:id/unfriend', async (req, res) => {
  if (req.body.userId !== req.params.id) {
    try {
      const user = await User.findById(req.params.id);
      const currentUser = await User.findById(req.body.userId);
      if (user.friends.includes(req.body.userId)) {
        await currentUser.updateOne({ $pull: { friends: user._id } });
        await user.updateOne({ $pull: { friends: currentUser._id } });
        res.status(200).json('Friend has been removed from the friend-list');
      } else {
        res.status(403).json('The user is not in your friend list');
      }
    } catch (err) {
      res.status(500).json(err);
    }
  } else {
    res.status(403).json('You cannot send request to yourself');
  }
});

// Accept request of user
router.put('/:id/accept', async (req, res) => {
  if (req.body.userId !== req.params.id) {
    try {
      const user = await User.findById(req.params.id);
      const currentUser = await User.findById(req.body.userId);

      if (!currentUser.friends.includes(req.params.id)) {
        await currentUser.updateOne({ $pull: { friendRequests: user._id } });
        await currentUser.updateOne({ $push: { friends: user._id } });
        await user.updateOne({ $push: { friends: currentUser._id } });
        await user.updateOne({ $pull: { sentRequests: currentUser._id } });

        res.status(200).json('Friend Request has been accepted');
      } else {
        res.status(403).json('Request cannot be accepted');
      }
    } catch (err) {
      res.status(500).json(err);
    }
  } else {
    res.status(403).json('You cannot become friend of yourself');
  }
});

// Decline request of user
router.put('/:id/decline', async (req, res) => {
  if (req.body.userId !== req.params.id) {
    try {
      const user = await User.findById(req.params.id);
      const currentUser = await User.findById(req.body.userId);

      if (currentUser.friendRequests.includes(req.params.id)) {
        await currentUser.updateOne({ $pull: { friendRequests: user._id } });
        await user.updateOne({ $pull: { sentRequests: currentUser._id } });

        res.status(200).json('Friend Request has been declined');
      } else {
        res.status(403).json('Request cannot be declined');
      }
    } catch (err) {
      res.status(500).json(err);
    }
  } else {
    res.status(403).json('You cannot become friend of yourself');
  }
});


// Get friends
router.get('/friends/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    const friends = await Promise.all(
      user.friends.map((friendId) => {
        return User.findById(friendId);
      }),
    );

    const friendList = [];
    friends.forEach((friend) => {
      if (friend) {
        const { _id, firstName, lastName, username, email, profilePicture } = friend;
        friendList.push({
          _id,
          firstName,
          lastName,
          username,
          email,
          profilePicture,
        });
      }
    });

    res.status(200).json(friendList);
  } catch (err) {
    console.log('err to show friends');
    res.status(500).json(err);
  }
});



// Get online friends
router.get('/onlineFriends/:userId/:onlineUser', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    const friends = await Promise.all(
      user.friends.map((friendId) => {
        return User.findById(friendId);
      }),
    );
    const onlineFriendList = [];
    friends.forEach((friend) => {
      if (friend) {
        const { _id, firstName, lastName, username, email, profilePicture } = friend;
        if (req.params.onlineUser.includes(_id)) {
          onlineFriendList.push({
            _id,
            firstName,
            lastName,
            username,
            email,
            profilePicture,
          });
        }
      }
    });
    res.status(200).json(onlineFriendList);
  } catch (err) {
    res.status(500).json(err);
  }
});



// Get friend Requests
router.get('/friendRequests/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    const friends = await Promise.all(
      user.friendRequests.map((friendId) => {
        return User.findById(friendId);
      }),
    );
    const friendList = [];
    friends.forEach((friend) => {
      if (friend) {
        const { _id, firstName, lastName, username, email, profilePicture } = friend;
        friendList.push({
          _id,
          firstName,
          lastName,
          username,
          email,
          profilePicture,
        });
      }
    });
    res.status(200).json(friendList);
  } catch (err) {
    res.status(500).json(err);
  }
});

// Get all users
router.get('/users', async (req, res) => {
  try {
    User.find().exec((error, user) => {
      if (error) {
        return res.status(400).json({
          message: 'Error in Displaying Users',
          error: error,
        });
      }
      return res.status(200).json(user);
    });
  } catch (err) {
    res.status(500).json(err);
  }
});

// Get all non-friend users
router.get('/nonFriends/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);

    User.find({
      $and: [
        { _id: { $nin: user.friendRequests } },
        { _id: { $nin: user.sentRequests } },
        { _id: { $nin: user.friends } },
        { _id: { $nin: user._id } },
      ],
    }).exec((error, users) => {
      if (error) {
        return res.status(400).json({
          message: 'Error in Displaying Non-Friend Users',
          error: error,
        });
      }
      return res.status(200).json(users);
    });
  } catch (err) {
    res.status(500).json(err);
  }
});


router.get('/reqNum/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    const friendRequestCount = user.friendRequests.length;
    res.status(200).json({ friendRequestCount });
  } catch (err) {
    res.status(500).json(err);
  }
});

// API to update user password
router.post('/:id/update-password', async (req, res) => {
  try {
    const user = await User.findOne({ _id: req.params.id });
    if (user.authenticate(req.body.OldPassword)) {
      const updatedUser = await User.findOneAndUpdate(
        { _id: req.params.id },
        { $set: { hash_password: bcrypt.hashSync(req.body.NewPassword, 10) } },
        { new: true },
      );
      return res.status(200).json(updatedUser);
    } else {
      return res.status(400).json({ message: 'Incorrect Old Password' });
    }
  } catch (error) {
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  }
});

// API to update user profile picture
router.post('/:id/update-profile-picture', upload.single('UserImage'), async (req, res) => {
  try {
    const user = await User.findOne({ _id: req.params.id });

    if (req.file) {
      const updatedUser = await User.findOneAndUpdate(
        { _id: req.params.id },
        { $set: { profilePicture: req.file.filename } },
        { new: true },
      );
      return res.status(200).json(updatedUser);
    } else {
      const updatedUser = await User.findOneAndUpdate(
        { _id: req.params.id },
        { $set: { profilePicture: user.profilePicture } },
        { new: true },
      );
      return res.status(200).json(updatedUser);
    }
  } catch (error) {
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  }
});

module.exports = router;
