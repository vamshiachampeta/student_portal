import { useEffect, useState } from "react";

import {
  BookOpen,
  GraduationCap,
  Mail,
  TrendingUp
} from "lucide-react";

import api from "../api";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {

  const { user } = useAuth();

  const [summary, setSummary] = useState({
    courses: [],
    grades: [],
    messages: []
  });

  const [error, setError] = useState("");

  // Load dashboard information
  useEffect(() => {

    const loadDashboard = async () => {

      try {

        const [
          coursesResponse,
          gradesResponse,
          messagesResponse
        ] = await Promise.all([

          api.get("/courses/mine"),

          api.get("/grades"),

          api.get("/messages")

        ]);

        setSummary({

          courses: coursesResponse.data.courses,

          grades: gradesResponse.data.grades,

          messages: messagesResponse.data.messages

        });

      } catch (err) {

        setError(
          "Some dashboard information could not be loaded."
        );

      }

    };

    loadDashboard();

  }, []);

  // Calculate average grade
  const average = summary.grades.length

    ? (
        summary.grades.reduce(
          (sum, item) => sum + item.score,
          0
        ) / summary.grades.length
      ).toFixed(1)

    : "—";

  return (

    <>

      {/* Dashboard Heading */}

      <div className="page-heading">

        <div>

          <span className="eyebrow">
            OVERVIEW
          </span>

          <h1>Dashboard</h1>

          <p>
            Here's what's happening with your studies.
          </p>

        </div>

      </div>

      {/* Error Message */}

      {error && (

        <div className="alert error">
          {error}
        </div>

      )}

      {/* Statistics Cards */}

      <section className="stat-grid">

        <Stat
          icon={<BookOpen />}
          label="Enrolled Courses"
          value={summary.courses.length}
          tone="blue"
        />

        <Stat
          icon={<GraduationCap />}
          label="Grade Records"
          value={summary.grades.length}
          tone="purple"
        />

        <Stat
          icon={<TrendingUp />}
          label="Average Score"
          value={average === "—" ? average : `${average}%`}
          tone="green"
        />

        <Stat
          icon={<Mail />}
          label="Messages"
          value={summary.messages.length}
          tone="orange"
        />

      </section>

      {/* Welcome Section */}

      <section className="panel welcome-panel">

        <div>

          <span className="eyebrow">
            YOUR ACADEMIC JOURNEY
          </span>

          <h2>
            Keep moving forward,{" "}
            {user?.name?.split(" ")[0] || "Student"}.
          </h2>

          <p>
            Use the portal to manage your courses,
            track academic progress, and stay
            connected with your professors.
          </p>

        </div>

        <div className="welcome-icon">

          <GraduationCap size={64} />

        </div>

      </section>

      {/* Recently Enrolled Courses */}

      <section className="panel">

        <div className="section-title">

          <div>

            <h2>Recently Enrolled Courses</h2>

            <p>
              Your current course registrations
            </p>

          </div>

        </div>

        {summary.courses.length > 0 ? (

          <div className="course-list">

            {summary.courses.slice(0, 4).map(course => (

              <div
                className="course-row"
                key={course._id}
              >

                <div className="course-icon">
                  <BookOpen />
                </div>

                <div className="grow">

                  <strong>
                    {course.title}
                  </strong>

                  <small>
                    {course.code} ·{" "}
                    {course.professor || "Professor not assigned"}
                  </small>

                </div>

                <span className="pill success">
                  Enrolled
                </span>

              </div>

            ))}

          </div>

        ) : (

          <p className="empty-state">
            You have not registered for any courses yet.
          </p>

        )}

      </section>

    </>

  );

}

// Reusable Statistics Card Component

function Stat({ icon, label, value, tone }) {

  return (

    <div className="stat-card">

      <div className={`stat-icon ${tone}`}>

        {icon}

      </div>

      <div>

        <p>{label}</p>

        <strong>{value}</strong>

      </div>

    </div>

  );

}
