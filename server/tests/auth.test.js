
import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import request from "supertest";
import { MongoMemoryServer } from "mongodb-memory-server";

process.env.JWT_SECRET = "devtask_test_secret";

const { default: app } = await import("../server.js");
const { default: User } = await import("../models/User.js");

let mongoServer;

before(async () => {
    mongoServer = await MongoMemoryServer.create();

    await mongoose.connect(mongoServer.getUri());
});

beforeEach(async () => {
    await User.deleteMany({});
});

after(async () => {
    await mongoose.disconnect();

    if (mongoServer) {
        await mongoServer.stop();
    }
});

test("Register a new user successfully", async () => {
    const response = await request(app)
        .post("/api/auth/register")
        .send({
            name: "Test User",
            email: "test@example.com",
            password: "password123"
        });

    assert.equal(response.status, 201);
    assert.equal(response.body.success, true);
    assert.equal(response.body.message, "User registered successfully");
    assert.equal(response.body.user.email, "test@example.com");
    assert.equal(response.body.user.name, "Test User");
    assert.equal(response.body.user.password, undefined);
});

test("Reject registration with missing fields", async () => {
    const response = await request(app)
        .post("/api/auth/register")
        .send({
            name: "Test User",
            email: "test@example.com"
        });

    assert.equal(response.status, 400);
    assert.equal(response.body.success, false);
});

test("Reject password shorter than six characters", async () => {
    const response = await request(app)
        .post("/api/auth/register")
        .send({
            name: "Test User",
            email: "short@example.com",
            password: "123"
        });

    assert.equal(response.status, 400);
    assert.equal(response.body.success, false);
});

test("Reject duplicate email registration", async () => {
    const user = {
        name: "Test User",
        email: "duplicate@example.com",
        password: "password123"
    };

    await request(app)
        .post("/api/auth/register")
        .send(user);

    const response = await request(app)
        .post("/api/auth/register")
        .send(user);

    assert.equal(response.status, 409);
    assert.equal(response.body.message, "Email already registered");
});

test("Login with correct credentials", async () => {
    await request(app)
        .post("/api/auth/register")
        .send({
            name: "Login User",
            email: "login@example.com",
            password: "password123"
        });

    const response = await request(app)
        .post("/api/auth/login")
        .send({
            email: "login@example.com",
            password: "password123"
        });

    assert.equal(response.status, 200);
    assert.equal(response.body.success, true);
    assert.equal(response.body.message, "Login successful");
    assert.ok(response.body.token);
    assert.equal(response.body.user.email, "login@example.com");
});

test("Reject login with incorrect password", async () => {
    await request(app)
        .post("/api/auth/register")
        .send({
            name: "Login User",
            email: "wrong@example.com",
            password: "password123"
        });

    const response = await request(app)
        .post("/api/auth/login")
        .send({
            email: "wrong@example.com",
            password: "wrongpassword"
        });

    assert.equal(response.status, 401);
    assert.equal(response.body.success, false);
    assert.equal(response.body.message, "Invalid email or password");
});

test("Reject login for an unregistered email", async () => {
    const response = await request(app)
        .post("/api/auth/login")
        .send({
            email: "unknown@example.com",
            password: "password123"
        });

    assert.equal(response.status, 401);
    assert.equal(response.body.success, false);
});

test("Reject login with missing credentials", async () => {
    const response = await request(app)
        .post("/api/auth/login")
        .send({
            email: "test@example.com"
        });

    assert.equal(response.status, 400);
    assert.equal(response.body.success, false);
});
