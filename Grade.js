const mongoose = require("mongoose");

const gradeSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },

    semester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Semester",
      required: true,
    },

    marksObtained: {
      type: Number,
      required: true,
      min: 0,
    },

    totalMarks: {
      type: Number,
      required: true,
      min: 1,
    },

    grade: {
      type: String,
      trim: true,
      uppercase: true,
    },

    remarks: {
      type: String,
      default: "",
      trim: true,
    },

    published: {
      type: Boolean,
      default: false,
    },

    publishedAt: {
      type: Date,
      default: null,
    },

    enteredBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate grade records for the same student,
// course, and semester.
gradeSchema.index(
  { student: 1, course: 1, semester: 1 },
  { unique: true }
);

// Validate that obtained marks do not exceed total marks.
gradeSchema.pre("validate", function (next) {
  if (this.marksObtained > this.totalMarks) {
    this.invalidate(
      "marksObtained",
      "Marks obtained cannot exceed total marks."
    );
  }

  next();
});

const Grade = mongoose.model("Grade", gradeSchema);

module.exports = Grade;