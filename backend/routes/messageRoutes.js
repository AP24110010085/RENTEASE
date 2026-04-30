const express = require('express');
const router = express.Router();
const { getMessages, sendMessage, getConversations, markMessagesAsRead } = require('../controllers/messageController');
const { protect } = require('../middlewares/authMiddleware');

router.route('/')
  .post(protect, sendMessage);

router.route('/conversations')
  .get(protect, getConversations);

router.route('/:userId')
  .get(protect, getMessages);

router.route('/:userId/read')
  .put(protect, markMessagesAsRead);

module.exports = router;
