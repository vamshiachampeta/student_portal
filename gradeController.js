const Grade = require("../models/Grade");
const Enrollment = require("../models/Enrollment");

// @desc    Get all grades
// @route   GET /api/grades
// @access  Student / Instructor / Admin
exports.listGrades = async (req, res) => {
  try {
    let filter = {};

    // Students can only view their own grades
    if (req.user.role === "student") {
      filter.student = req.user._id;
    }

    // Filter by course
    if (req.query.course) {
      filter.course = req.query.course;
    }

    // Filter by student (instructor/admin)
    if (req.query.student && req.user.role !== "student") {
      filter.student = req.query.student;
    }

    const grades = await Grade.find(filter)
      .populate("student", "name email")
      .populate("course", "title code credits")
      .populate("gradedBy", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: grades.length,
      grades
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch grades",
      error: error.message
    });
  }
};


// @desc    Add student grade
// @route   POST /api/grades
// @access  Instructor / Admin
exports.createGrade = async (req, res) => {
  try {
    const {
      student,
      course,
      assessment,
      score,
      feedback
    } = req.body;

    if (!student || !course || !assessment || score === undefined) {
      return res.status(400).json({
        success: false,
        message: "Student, course, assessment and score are required"
      });
    }

    if (!Number.isFinite(Number(score)) ||
        Number(score) < 0 || Number(score) > 100) {
      return res.status(400).json({
        success: false,
        message: "Score must be between 0 and 100"
      });
    }

    // Check course exists and instructor owns it
    const Course = require("../models/Course");
    const courseData = await Course.findById(course);

    if (!courseData || courseData.isArchived) {
      return res.status(404).json({
        success: false,
        message: "Course not found"
      });
    }

    if (
      req.user.role !== "admin" &&
      String(courseData.instructor) !== String(req.user._id)
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to grade this course"
      });
    }

    // Check student enrollment
    const enrollment = await Enrollment.findOne({
      student,
      course,
      status: "enrolled"
    });

    if (!enrollment) {
      return res.status(400).json({
        success: false,
        message: "Student is not enrolled in this course"
      });
    }

    const grade = await Grade.create({
      student,
      course,
      assessment,
      score: Number(score),
      feedback,
      gradedBy: req.user._id
    });

    res.status(201).json({
      success: true,
      message: "Grade added successfully",
      grade
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to add grade",
      error: error.message
    });
  }
};


// @desc    Update student grade
// @route   PATCH /api/grades/:id
// @access  Instructor / Admin
exports.updateGrade = async (req, res) => {
  try {
    const grade = await Grade.findById(req.params.id);

    if (!grade) {
      return res.status(404).json({
        success: false,
        message: "Grade not found"
      });
    }

    // Verify course ownership
    const Course = require("../models/Course");
    const course = await Course.findById(grade.course);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found"
      });
    }

    if (
      req.user.role !== "admin" &&
      String(course.instructor) !== String(req.user._id)
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this grade"
      });
    }

    const allowedFields = ["assessment", "score", "feedback"];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        grade[field] = req.body[field];
      }
    }

    if (
      grade.score === undefined ||
      !Number.isFinite(Number(grade.score)) ||
      grade.score < 0 ||
      grade.score > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Score must be between 0 and 100"
      });
    }

    await grade.save();

    res.status(200).json({
      success: true,
      message: "Grade updated successfully",
      grade
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update grade",
      error: error.message
    });
  }
};


// @desc    Delete student grade
// @route   DELETE /api/grades/:id
// @access  Instructor / Admin
exports.deleteGrade = async (req, res) => {
  try {
    const grade = await Grade.findById(req.params.id);

    if (!grade) {
      return res.status(404).json({
        success: false,
        message: "Grade not found"
      });
    }

    const Course = require("../models/Course");
    const course = await Course.findById(grade.course);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found"
      });
    }

    if (
      req.user.role !== "admin" &&
      String(course.instructor) !== String(req.user._id)
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to delete this grade"
      });
    }

    await grade.deleteOne();

    res.status(200).json({
      success: true,
      message: "Grade deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete grade",
      error: error.message
    });
  }
};


// @desc    Calculate student average score
// @route   GET /api/grades/my-average
// @access  Student
exports.getMyAverage = async (req, res) => {
  try {
    const result = await Grade.aggregate([
      {
        $match: {
          student: req.user._id
        }
      },
      {
        $group: {
          _id: null,
          averageScore: { $avg: "$score" },
          totalGrades: { $sum: 1 }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      averageScore: result[0]?.averageScore || 0,
      totalGrades: result[0]?.totalGrades || 0
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to calculate average",
      error: error.message
    });
  }
};
