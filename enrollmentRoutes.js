const express = require("express");

const router = express.Router();

const {
  getMyEnrollments,
  registerCourse,
  dropCourse
} = require("../controllers/enrollmentController");

const {
  protect,
  authorize
} = require("../middleware/authMiddleware");

// All enrollment routes require authentication
router.use(protect);

// Get logged-in student's enrollments
router.get(
  "/my",
  authorize("student"),
  getMyEnrollments
);

// Register for a course
router.post(
  "/",
  authorize("student"),
  registerCourse
);

// Drop a registered course
router.delete(
  "/:id",
  authorize("student"),
  dropCourse
);

module.exports = router;
