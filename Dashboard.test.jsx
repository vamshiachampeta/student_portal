import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";

import Dashboard from "./Dashboard";
import api from "../api";

// Mock API
vi.mock("../api", () => ({
  default: {
    get: vi.fn()
  }
}));

// Mock Authentication Context
vi.mock("../context/AuthContext", () => ({
  useAuth: () => ({
    user: {
      name: "Asha Patel",
      email: "asha@example.com",
      role: "student"
    }
  })
}));

describe("Dashboard Component", () => {

  beforeEach(() => {
    vi.clearAllMocks();
  });

  // Test 1: Dashboard renders correctly
  it("renders dashboard heading", async () => {

    api.get.mockImplementation((url) => {
      if (url === "/courses/mine") {
        return Promise.resolve({
          data: { courses: [] }
        });
      }

      if (url === "/grades") {
        return Promise.resolve({
          data: { grades: [] }
        });
      }

      if (url === "/messages") {
        return Promise.resolve({
          data: { messages: [] }
        });
      }
    });

    render(<Dashboard />);

    expect(
      screen.getByRole("heading", {
        name: "Dashboard"
      })
    ).toBeInTheDocument();

  });

  // Test 2: Student welcome message
  it("displays student name", async () => {

    api.get.mockImplementation(() =>
      Promise.resolve({
        data: {
          courses: [],
          grades: [],
          messages: []
        }
      })
    );

    render(<Dashboard />);

    expect(
      screen.getByText(/Keep moving forward, Asha/i)
    ).toBeInTheDocument();

  });

  // Test 3: Displays enrolled courses
  it("displays enrolled courses", async () => {

    api.get.mockImplementation((url) => {

      if (url === "/courses/mine") {
        return Promise.resolve({
          data: {
            courses: [
              {
                _id: "1",
                title: "Web Development",
                code: "CS101",
                professor: "Dr. Smith"
              }
            ]
          }
        });
      }

      return Promise.resolve({
        data: {
          grades: [],
          messages: []
        }
      });

    });

    render(<Dashboard />);

    expect(
      await screen.findByText("Web Development")
    ).toBeInTheDocument();

  });

  // Test 4: Displays average grade
  it("calculates average grade", async () => {

    api.get.mockImplementation((url) => {

      if (url === "/grades") {
        return Promise.resolve({
          data: {
            grades: [
              { score: 80 },
              { score: 90 }
            ]
          }
        });
      }

      if (url === "/courses/mine") {
        return Promise.resolve({
          data: { courses: [] }
        });
      }

      return Promise.resolve({
        data: { messages: [] }
      });

    });

    render(<Dashboard />);

    await waitFor(() => {
      expect(screen.getByText("85.0%")).toBeInTheDocument();
    });

  });

  // Test 5: Displays empty course message
  it("shows message when no courses are enrolled", async () => {

    api.get.mockImplementation(() =>
      Promise.resolve({
        data: {
          courses: [],
          grades: [],
          messages: []
        }
      })
    );

    render(<Dashboard />);

    expect(
      await screen.findByText(
        "You have not registered for any courses yet."
      )
    ).toBeInTheDocument();

  });

});
