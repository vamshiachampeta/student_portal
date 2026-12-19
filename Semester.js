const mongoose = require("mongoose");

const semesterSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    academicYear: {
      type: String,
      required: true,
      trim: true,
    },

    semesterNumber: {
      type: Number,
      required: true,
      min: 1,
      max: 2,
    },

    startDate: {
      type: Date,
      required: true,
    },

    endDate: {
      type: Date,
      required: true,
    },

    registrationStartDate: {
      type: Date,
      required: true,
    },

    registrationEndDate: {
      type: Date,
      required: true,
    },

    isActive: {
      type: Boolean,
      default: false,
    },

    isRegistrationOpen: {
      type: Boolean,
      default: false,
    },

    description: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate semesters in the same academic year.
semesterSchema.index(
  { academicYear: 1, semesterNumber: 1 },
  { unique: true }
);

// Validate semester dates.
semesterSchema.pre("validate", function (next) {
  if (this.startDate && this.endDate && this.startDate >= this.endDate) {
    this.invalidate(
      "endDate",
      "End date must be after start date."
    );
  }

  if (
    this.registrationStartDate &&
    this.registrationEndDate &&
    this.registrationStartDate >= this.registrationEndDate
  ) {
    this.invalidate(
      "registrationEndDate",
      "Registration end date must be after registration start date."
    );
  }

  if (
    this.startDate &&
    this.registrationEndDate &&
    this.registrationEndDate > this.startDate
  ) {
    this.invalidate(
      "registrationEndDate",
      "Registration must close on or before the semester start date."
    );
  }

  next();
});

const Semester = mongoose.model("Semester", semesterSchema);

module.exports = Semester;