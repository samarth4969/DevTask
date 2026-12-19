
import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import request from "supertest";
import { MongoMemoryServer } from "mongodb-memory-server";

process.env.JWT_SECRET = "devtask_test_secret";

const { default: app } = await import("../server.js");
const { default: User } = await import("../models/User.js");
const { default: Project } = await import("../models/Project.js");

let mongoServer;
let token;

const userData = {
    name: "Project Tester",
    email: "projecttest@example.com",
    password: "password123"
};

before(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
});

beforeEach(async () => {
    await Project.deleteMany({});
    await User.deleteMany({});

    await request(app)
        .post("/api/auth/register")
        .send(userData);

    const loginResponse = await request(app)
        .post("/api/auth/login")
        .send({
            email: userData.email,
            password: userData.password
        });

    token = loginResponse.body.token;
});

after(async () => {
    await mongoose.disconnect();

    if (mongoServer) {
        await mongoServer.stop();
    }
});

// Create Project
test("Create project successfully", async () => {
    const response = await request(app)
        .post("/api/projects")
        .set("Authorization", `Bearer ${token}`)
        .send({
            name: "DevTask",
            description: "Team project management application",
            status: "Planning",
            startDate: "2026-12-01",
            deadline: "2027-01-31"
        });

    assert.equal(response.status, 201);
    assert.equal(response.body.success, true);
    assert.equal(response.body.project.name, "DevTask");
});

// Reject missing fields
test("Reject project with missing fields", async () => {
    const response = await request(app)
        .post("/api/projects")
        .set("Authorization", `Bearer ${token}`)
        .send({
            name: "DevTask"
        });

    assert.equal(response.status, 400);
    assert.equal(response.body.success, false);
});

// Reject invalid status
test("Reject invalid project status", async () => {
    const response = await request(app)
        .post("/api/projects")
        .set("Authorization", `Bearer ${token}`)
        .send({
            name: "DevTask",
            description: "Testing project",
            status: "Invalid"
        });

    assert.equal(response.status, 400);
});

// Reject deadline earlier than start date
test("Reject deadline earlier than start date", async () => {
    const response = await request(app)
        .post("/api/projects")
        .set("Authorization", `Bearer ${token}`)
        .send({
            name: "DevTask",
            description: "Testing project",
            startDate: "2027-02-01",
            deadline: "2027-01-01"
        });

    assert.equal(response.status, 400);
});

// Get Projects
test("Fetch all projects", async () => {
    await Project.create({
        name: "DevTask",
        description: "Testing project",
        createdBy: (await User.findOne({ email: userData.email }))._id
    });

    const response = await request(app)
        .get("/api/projects")
        .set("Authorization", `Bearer ${token}`);

    assert.equal(response.status, 200);
    assert.equal(response.body.success, true);
    assert.equal(response.body.count, 1);
});

// Update Project
test("Update project successfully", async () => {
    const user = await User.findOne({ email: userData.email });

    const project = await Project.create({
        name: "Old Project",
        description: "Old description",
        createdBy: user._id
    });

    const response = await request(app)
        .put(`/api/projects/${project._id}`)
        .set("Authorization", `Bearer ${token}`)
        .send({
            name: "Updated Project",
            description: "Updated description",
            status: "Active"
        });

    assert.equal(response.status, 200);
    assert.equal(response.body.project.name, "Updated Project");
    assert.equal(response.body.project.status, "Active");
});

// Delete Project
test("Delete project successfully", async () => {
    const user = await User.findOne({ email: userData.email });

    const project = await Project.create({
        name: "Delete Project",
        description: "Project to delete",
        createdBy: user._id
    });

    const response = await request(app)
        .delete(`/api/projects/${project._id}`)
        .set("Authorization", `Bearer ${token}`);

    assert.equal(response.status, 200);
    assert.equal(response.body.success, true);

    const deletedProject = await Project.findById(project._id);
    assert.equal(deletedProject, null);
});

// Reject unauthenticated request
test("Reject request without authentication", async () => {
    const response = await request(app)
        .get("/api/projects");

    assert.equal(response.status, 401);
    assert.equal(response.body.success, false);
});
