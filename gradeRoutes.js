const express = require("express");

const router = express.Router();

const {
  getMyGrades,
  getGradeById,
  createGrade,
  updateGrade
} = require("../controllers/gradeController");

const {
  protect,
  authorize
} = require("../middleware/authMiddleware");

// All grade routes require authentication
router.use(protect);

// Student: View own grades
router.get(
  "/my",
  authorize("student"),
  getMyGrades
);

// Student: View a specific grade
router.get(
  "/:id",
  authorize("student"),
  getGradeById
);

// Professor/Admin: Add grades
router.post(
  "/",
  authorize("professor", "admin"),
  createGrade
);

// Professor/Admin: Update grades
router.put(
  "/:id",
  authorize("professor", "admin"),
  updateGrade
);

module.exports = router;
