const express = require("express");

const router = express.Router();

const {
  sendMessage,
  getMyMessages,
  getConversation,
  markAsRead,
  deleteMessage
} = require("../controllers/messageController");

const {
  protect
} = require("../middleware/authMiddleware");

// All messaging routes require authentication
router.use(protect);

// Send a message to a student or professor
router.post("/", sendMessage);

// Get all messages for logged-in user
router.get("/", getMyMessages);

// Get conversation with a particular user
router.get("/conversation/:userId", getConversation);

// Mark a message as read
router.patch("/:id/read", markAsRead);

// Delete a message
router.delete("/:id", deleteMessage);

module.exports = router;
