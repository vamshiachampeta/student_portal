const mongoose = require("mongoose");

const courseSchema = new mongoose.Schema(
  {
    courseCode: {
      type: String,
      required: [true, "Course code is required"],
      unique: true,
      uppercase: true,
      trim: true
    },

    title: {
      type: String,
      required: [true, "Course title is required"],
      trim: true
    },

    description: {
      type: String,
      default: ""
    },

    professor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    semester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Semester",
      required: true
    },

    credits: {
      type: Number,
      required: true,
      min: 1,
      max: 10
    },

    capacity: {
      type: Number,
      required: true,
      min: 1
    },

    enrolledCount: {
      type: Number,
      default: 0,
      min: 0
    },

    prerequisites: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Course"
      }
    ],

    schedule: [
      {
        day: {
          type: String,
          enum: [
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday",
            "Sunday"
          ]
        },

        startTime: {
          type: String,
          match: /^([01]\d|2[0-3]):[0-5]\d$/
        },

        endTime: {
          type: String,
          match: /^([01]\d|2[0-3]):[0-5]\d$/
        }
      }
    ],

    isPublished: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

// Export Course model
const Course = mongoose.model("Course", courseSchema);

module.exports = Course;