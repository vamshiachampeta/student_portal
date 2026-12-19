const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

// Test environment configuration
process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test_secret_key_for_student_portal_123456";

const app = require("../server");

let mongoServer;

// Connect to test database
beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();

  const mongoUri = mongoServer.getUri();

  await mongoose.connect(mongoUri);
}, 30000);

// Clean database before each test
beforeEach(async () => {
  const collections = mongoose.connection.collections;

  for (const key of Object.keys(collections)) {
    await collections[key].deleteMany({});
  }
});

// Close database after tests
afterAll(async () => {
  await mongoose.disconnect();

  if (mongoServer) {
    await mongoServer.stop();
  }
}, 30000);


// TEST 1: API HEALTH CHECK
describe("Student Portal API", () => {

  test("GET / should return API status", async () => {
    const response = await request(app).get("/");

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
  });

});


// TEST 2: STUDENT REGISTRATION
describe("Authentication API", () => {

  const student = {
    name: "Rahul Sharma",
    email: "rahul@example.com",
    password: "Student123",
    studentId: "STU1001",
    department: "Computer Science",
    semester: 3
  };

  test("POST /api/v1/auth/register should register a student", async () => {
    const response = await request(app)
      .post("/api/v1/auth/register")
      .send(student);

    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.token).toBeDefined();
    expect(response.body.user.email).toBe(student.email);
    expect(response.body.user.role).toBe("student");
  });


  // TEST 3: DUPLICATE REGISTRATION
  test("Should prevent duplicate email registration", async () => {
    await request(app)
      .post("/api/v1/auth/register")
      .send(student);

    const response = await request(app)
      .post("/api/v1/auth/register")
      .send(student);

    expect(response.statusCode).toBe(409);
    expect(response.body.success).toBe(false);
  });


  // TEST 4: VALIDATE REGISTRATION
  test("Should reject registration with missing fields", async () => {
    const response = await request(app)
      .post("/api/v1/auth/register")
      .send({
        email: "test@example.com"
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });


  // TEST 5: LOGIN
  test("POST /api/v1/auth/login should login a student", async () => {
    await request(app)
      .post("/api/v1/auth/register")
      .send(student);

    const response = await request(app)
      .post("/api/v1/auth/login")
      .send({
        email: student.email,
        password: student.password
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.token).toBeDefined();
  });


  // TEST 6: INVALID LOGIN
  test("Should reject incorrect password", async () => {
    await request(app)
      .post("/api/v1/auth/register")
      .send(student);

    const response = await request(app)
      .post("/api/v1/auth/login")
      .send({
        email: student.email,
        password: "WrongPassword123"
      });

    expect(response.statusCode).toBe(401);
    expect(response.body.success).toBe(false);
  });


  // TEST 7: PROTECTED ROUTE WITHOUT TOKEN
  test("GET /api/v1/auth/me should reject unauthorized users", async () => {
    const response = await request(app)
      .get("/api/v1/auth/me");

    expect(response.statusCode).toBe(401);
  });


  // TEST 8: PROTECTED ROUTE WITH TOKEN
  test("GET /api/v1/auth/me should return logged-in student", async () => {
    const registerResponse = await request(app)
      .post("/api/v1/auth/register")
      .send(student);

    const token = registerResponse.body.token;

    const response = await request(app)
      .get("/api/v1/auth/me")
      .set("Authorization", `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.user.email).toBe(student.email);
  });

});
