import { useEffect, useState } from "react";
import { BookOpen, UserRound } from "lucide-react";
import api from "../api";

export default function Courses() {

  const [courses, setCourses] = useState([]);
  const [mine, setMine] = useState([]);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState("");

  // Load all courses and enrolled courses
  const loadCourses = async () => {

    try {
      const [all, enrolled] = await Promise.all([
        api.get("/courses"),
        api.get("/courses/mine")
      ]);

      setCourses(all.data.courses);
      setMine(enrolled.data.courses);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not load courses."
      );
    }
  };

  // Load courses when page opens
  useEffect(() => {
    loadCourses();
  }, []);

  // Register for a course
  const enrollCourse = async (id) => {

    setBusy(id);
    setError("");
    setNotice("");

    try {

      await api.post(`/courses/${id}/enroll`);

      setNotice(
        "You have successfully registered for the course."
      );

      await loadCourses();

    } catch (err) {

      setError(
        err.response?.data?.message ||
        "Registration failed."
      );

    } finally {
      setBusy("");
    }
  };

  // Find enrolled courses
  const enrolledIds = new Set(
    mine.map(course => course._id)
  );

  return (
    <>
      {/* Page Heading */}
      <div className="page-heading">

        <div>
          <span className="eyebrow">
            ACADEMICS
          </span>

          <h1>Course Registration</h1>

          <p>
            Explore available subjects and manage your enrollment.
          </p>
        </div>

      </div>

      {/* Success and Error Messages */}
      {error && (
        <div className="alert error">
          {error}
        </div>
      )}

      {notice && (
        <div className="alert success-alert">
          {notice}
        </div>
      )}

      {/* Course Cards */}
      <div className="course-grid">

        {courses.map(course => (

          <article
            className="course-card"
            key={course._id}
          >

            {/* Course Header */}
            <div className="course-card-top">

              <div className="course-icon">
                <BookOpen />
              </div>

              <span className="pill">
                {course.code}
              </span>

            </div>

            {/* Course Details */}
            <h3>{course.title}</h3>

            <p>
              {course.description ||
                "Explore the topics and learning outcomes for this course."}
            </p>

            {/* Professor and Credits */}
            <div className="course-meta">

              <span>
                <UserRound size={15} />

                {course.professor ||
                  "Faculty to be announced"}
              </span>

              <span>
                {course.credits || 3} credits
              </span>

            </div>

            {/* Registration Button */}
            <button
              className={
                enrolledIds.has(course._id)
                  ? "secondary-button full"
                  : "primary-button full"
              }

              disabled={
                enrolledIds.has(course._id) ||
                busy === course._id ||
                course.enrolledCount >= course.capacity
              }

              onClick={() => enrollCourse(course._id)}
            >

              {enrolledIds.has(course._id)
                ? "Already Enrolled"
                : busy === course._id
                  ? "Registering..."
                  : course.enrolledCount >= course.capacity
                    ? "Course Full"
                    : "Register for Course"
              }

            </button>

          </article>

        ))}

      </div>

      {/* Empty State */}
      {!courses.length && (
        <div className="panel empty-state">
          No courses are available at the moment.
          Please check again later.
        </div>
      )}

    </>
  );
}
