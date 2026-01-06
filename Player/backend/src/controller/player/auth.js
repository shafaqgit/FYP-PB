const User = require('../../models/user');
const Topic = require('../../models/topic');
const jwt = require('jsonwebtoken');
const { validate } = require('deep-email-validator');
const nodemailer = require('nodemailer');

const myEmail = process.env.EMAIL_USER;
const myPassword = process.env.EMAIL_PASSWORD;

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: myEmail,
    pass: myPassword,
  },
});

function generatePassword() {
  const length = 8;
  const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let retVal = '';
  for (let i = 0, n = charset.length; i < length; ++i) {
    retVal += charset.charAt(Math.floor(Math.random() * n));
  }
  return retVal;
}

function generateUserNum() {
  const length = 3;
  const charset = '0123456789';
  let retVal = '';
  for (let i = 0, n = charset.length; i < length; ++i) {
    retVal += charset.charAt(Math.floor(Math.random() * n));
  }
  return retVal;
}

exports.signup = async (req, res) => {
  try {
    const personalTopics = await Topic.find();
    if (personalTopics.length > 0) {
      personalTopics[0].locked = false;
    }

    const emailValid = await validate(req.body.email);
    if (!emailValid.valid) {
      return res.status(400).json({
        message: 'Given Email does not Exist',
      });
    }

    User.findOne({ email: req.body.email }).exec((error, user) => {
      if (error) {
        return res.status(400).json({
          message: 'Error checking user',
          error: error,
        });
      }

      if (user) {
        return res.status(400).json({
          message: 'Player already registered',
        });
      }

      const randomPassword = generatePassword();
      const mailOptions = {
        from: myEmail,
        to: req.body.email,
        subject: 'Email Authentication',
        text: `Your Password is: ${randomPassword}`,
      };

      transporter.sendMail(mailOptions, (error, info) => {
        if (error) {
          console.log('Error in Sending the Mail: ', error);
          return res.status(400).json({
            message: 'Email could not be sent',
          });
        }
        console.log('Email sent: ', info.response);
      });

      const { firstName, lastName, email } = req.body;
      const password = randomPassword;
      const userName = firstName + generateUserNum();
      const _user = new User({
        firstName,
        lastName,
        email,
        password,
        personalTopics: personalTopics,
        username: userName,
        role: 'user',
      });

      _user.save((error, data) => {
        if (error) {
          return res.status(400).json({
            message: 'User could not be registered...Something went wrong',
            error: error,
          });
        }
        if (data) {
          return res.status(200).json({
            message: 'Player created Successfully',
            savedUser_Detail: data,
          });
        }
      });
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Internal server error',
      error: error.message,
    });
  }
};
exports.signin = async (req, res) => {
  try {
    const emailValid = await validate(req.body.email);

    User.findOne({ email: req.body.email }).exec((error, user) => {
      if (error) {
        return res.status(400).json({
          message: 'Login Failed',
        });
      }

      if (!user) {
        return res.status(400).json({
          message: 'Email is invalid',
        });
      }

      if (user.authenticate(req.body.password) && user.role === 'user') {
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
        const {
          _id, firstName, lastName, email, role, fullName, profilePicture, personalTopics, friendRequests,
        } = user;
        res.status(200).json({
          token,
          user: {
            _id, firstName, lastName, email, role, fullName, profilePicture, personalTopics, friendRequests,
          },
        });
      } else {
        return res.status(400).json({
          message: 'Invalid Password',
        });
      }
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Internal server error',
      error: error.message,
    });
  }
};

exports.requireSignin = (req, res, next) => {
  try {
    const token = req.headers.authorization.split(' ')[1];
    const user = jwt.verify(token, process.env.JWT_SECRET);
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      message: 'Authentication failed',
      error: error.message,
    });
  }
};