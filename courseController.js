const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");

// @desc    Get all available courses
// @route   GET /api/courses
// @access  Private
exports.listCourses = async (req, res) => {
  try {
    const courses = await Course.find({
      isArchived: false
    })
      .populate("instructor", "name email")
      .populate("semester", "name academicYear")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: courses.length,
      courses
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch courses",
      error: error.message
    });
  }
};


// @desc    Get single course
// @route   GET /api/courses/:id
// @access  Private
exports.getCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate("instructor", "name email")
      .populate("semester", "name academicYear");

    if (!course || course.isArchived) {
      return res.status(404).json({
        success: false,
        message: "Course not found"
      });
    }

    res.status(200).json({
      success: true,
      course
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch course",
      error: error.message
    });
  }
};


// @desc    Create new course
// @route   POST /api/courses
// @access  Instructor/Admin
exports.createCourse = async (req, res) => {
  try {
    const {
      title,
      code,
      description,
      semester,
      credits,
      capacity
    } = req.body;

    if (!title || !code) {
      return res.status(400).json({
        success: false,
        message: "Course title and code are required"
      });
    }

    const existingCourse = await Course.findOne({
      code: code.toUpperCase()
    });

    if (existingCourse) {
      return res.status(409).json({
        success: false,
        message: "Course code already exists"
      });
    }

    const course = await Course.create({
      title,
      code: code.toUpperCase(),
      description,
      instructor: req.user._id,
      semester,
      credits,
      capacity
    });

    res.status(201).json({
      success: true,
      message: "Course created successfully",
      course
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create course",
      error: error.message
    });
  }
};


// @desc    Update course
// @route   PATCH /api/courses/:id
// @access  Instructor/Admin
exports.updateCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course || course.isArchived) {
      return res.status(404).json({
        success: false,
        message: "Course not found"
      });
    }

    // Check course ownership
    if (
      String(course.instructor) !== String(req.user._id) &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this course"
      });
    }

    const allowedFields = [
      "title",
      "description",
      "semester",
      "credits",
      "capacity"
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        course[field] = req.body[field];
      }
    }

    await course.save();

    res.status(200).json({
      success: true,
      message: "Course updated successfully",
      course
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update course",
      error: error.message
    });
  }
};


// @desc    Delete (archive) course
// @route   DELETE /api/courses/:id
// @access  Instructor/Admin
exports.deleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course || course.isArchived) {
      return res.status(404).json({
        success: false,
        message: "Course not found"
      });
    }

    // Check ownership
    if (
      String(course.instructor) !== String(req.user._id) &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to archive this course"
      });
    }

    // Prevent archiving courses with active enrollments
    const activeEnrollments = await Enrollment.countDocuments({
      course: course._id,
      status: "enrolled"
    });

    if (activeEnrollments > 0) {
      return res.status(409).json({
        success: false,
        message: "Cannot archive a course with active enrollments"
      });
    }

    course.isArchived = true;
    await course.save();

    res.status(200).json({
      success: true,
      message: "Course archived successfully"
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to archive course",
      error: error.message
    });
  }
};


// @desc    Get courses created by logged-in instructor
// @route   GET /api/courses/my-courses
// @access  Instructor/Admin
exports.myCourses = async (req, res) => {
  try {
    const filter = req.user.role === "admin"
      ? {}
      : { instructor: req.user._id };

    const courses = await Course.find({
      ...filter,
      isArchived: false
    }).populate("semester", "name academicYear");

    res.status(200).json({
      success: true,
      count: courses.length,
      courses
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch your courses",
      error: error.message
    });
  }
};
