const Message = require('../models/Message');

// @desc    Get messages for a user
// @route   GET /api/messages/:userId
// @access  Private
const getMessages = async (req, res) => {
  try {
    const messages = await Message.find({
      $or: [
        { senderId: req.user._id, receiverId: req.params.userId },
        { senderId: req.params.userId, receiverId: req.user._id }
      ]
    }).sort({ timestamp: 1 });

    // Mark messages from this user as read
    await Message.updateMany(
      { senderId: req.params.userId, receiverId: req.user._id, isRead: false },
      { $set: { isRead: true } }
    );

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Send a message
// @route   POST /api/messages
// @access  Private
const sendMessage = async (req, res) => {
  try {
    const { receiverId, propertyId, message } = req.body;

    const newMessage = await Message.create({
      senderId: req.user._id,
      receiverId,
      propertyId,
      message
    });

    res.status(201).json(newMessage);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get conversations for a user
// @route   GET /api/messages/conversations
// @access  Private
const getConversations = async (req, res) => {
  try {
    const messages = await Message.find({
      $or: [{ senderId: req.user._id }, { receiverId: req.user._id }]
    })
    .sort({ createdAt: -1 })
    .populate('senderId', 'name email')
    .populate('receiverId', 'name email');

    // Extract unique users
    const usersMap = new Map();
    
    messages.forEach(msg => {
      const isSender = msg.senderId._id.toString() === req.user._id.toString();
      const otherUser = isSender ? msg.receiverId : msg.senderId;
      
      if (!usersMap.has(otherUser._id.toString())) {
        usersMap.set(otherUser._id.toString(), {
          user: otherUser,
          lastMessage: msg.message,
          updatedAt: msg.createdAt,
          unreadCount: (!isSender && !msg.isRead) ? 1 : 0
        });
      } else {
        if (!isSender && !msg.isRead) {
          usersMap.get(otherUser._id.toString()).unreadCount++;
        }
      }
    });

    res.json(Array.from(usersMap.values()));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Mark messages as read from a specific user
// @route   PUT /api/messages/:userId/read
// @access  Private
const markMessagesAsRead = async (req, res) => {
  try {
    await Message.updateMany(
      { senderId: req.params.userId, receiverId: req.user._id, isRead: false },
      { $set: { isRead: true } }
    );
    res.json({ message: 'Messages marked as read' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getMessages,
  sendMessage,
  getConversations,
  markMessagesAsRead
};
