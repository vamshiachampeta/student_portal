import { useEffect, useState } from "react";
import api from "../api";

function getLetterGrade(score) {
  if (score >= 90) return "A";
  if (score >= 80) return "B";
  if (score >= 70) return "C";
  if (score >= 60) return "D";
  return "F";
}

function Grades() {
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchGrades = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/grades");

        setGrades(response.data.grades || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load your grades. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchGrades();
  }, []);

  const average =
    grades.length > 0
      ? grades.reduce((total, grade) => total + Number(grade.score || 0), 0) /
        grades.length
      : 0;

  if (loading) {
    return (
      <div className="page-container">
        <h2>My Grades</h2>
        <p>Loading your grades...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <h2>My Grades</h2>
        <p className="error-message">{error}</p>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h2>My Grades</h2>
        <p>View your academic performance and assessment results.</p>
      </div>

      <div className="grade-summary">
        <h3>Overall Average</h3>
        <div className="average-score">
          {grades.length > 0 ? `${average.toFixed(1)}%` : "--"}
        </div>
        <p>
          {grades.length > 0
            ? `Letter Grade: ${getLetterGrade(average)}`
            : "No grades available yet."}
        </p>
      </div>

      <div className="grades-section">
        <h3>Assessment Results</h3>

        {grades.length === 0 ? (
          <p>No grades have been published yet.</p>
        ) : (
          <div className="table-container">
            <table className="grades-table">
              <thead>
                <tr>
                  <th>Course</th>
                  <th>Assessment</th>
                  <th>Score</th>
                  <th>Letter Grade</th>
                  <th>Feedback</th>
                </tr>
              </thead>

              <tbody>
                {grades.map((grade) => {
                  const score = Number(grade.score || 0);

                  return (
                    <tr key={grade._id}>
                      <td>
                        <strong>
                          {grade.course?.title || "Course"}
                        </strong>
                        <br />
                        <small>{grade.course?.code || ""}</small>
                      </td>

                      <td>{grade.assessment || "Assessment"}</td>

                      <td>{score}%</td>

                      <td>
                        <span className="grade-badge">
                          {getLetterGrade(score)}
                        </span>
                      </td>

                      <td>{grade.feedback || "No feedback available"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Grades;
