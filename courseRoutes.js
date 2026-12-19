const express = require("express");

const {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
} = require("../controllers/courseController");

const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

// All course routes require authentication.
router.use(protect);

// Get all published courses
router.get("/", getCourses);

// Get a single course by ID
router.get("/:id", getCourseById);

// Create a new course (Admin or Professor)
router.post(
  "/",
  authorize("admin", "professor"),
  createCourse
);

// Update a course (Admin or Professor)
router.put(
  "/:id",
  authorize("admin", "professor"),
  updateCourse
);

// Delete a course (Admin only)
router.delete(
  "/:id",
  authorize("admin"),
  deleteCourse
);

module.exports = router;