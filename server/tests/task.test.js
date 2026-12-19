
import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import request from "supertest";
import { MongoMemoryServer } from "mongodb-memory-server";

process.env.JWT_SECRET = "devtask_test_secret";

const { default: app } = await import("../server.js");
const { default: User } = await import("../models/User.js");
const { default: Project } = await import("../models/Project.js");
const { default: Task } = await import("../models/Task.js");

let mongoServer;
let token;
let projectId;
let assignedUserId;

const ownerData = {
    name: "Task Owner",
    email: "taskowner@example.com",
    password: "password123"
};

const memberData = {
    name: "Task Member",
    email: "taskmember@example.com",
    password: "password123"
};

before(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
});

beforeEach(async () => {
    await Task.deleteMany({});
    await Project.deleteMany({});
    await User.deleteMany({});

    const ownerResponse = await request(app)
        .post("/api/auth/register")
        .send(ownerData);

    assert.equal(ownerResponse.status, 201);

    const memberResponse = await request(app)
        .post("/api/auth/register")
        .send(memberData);

    assert.equal(memberResponse.status, 201);

    const loginResponse = await request(app)
        .post("/api/auth/login")
        .send({
            email: ownerData.email,
            password: ownerData.password
        });

    assert.equal(loginResponse.status, 200);

    token = loginResponse.body.token;

    const owner = await User.findOne({
        email: ownerData.email
    });

    const member = await User.findOne({
        email: memberData.email
    });

    assert.ok(owner, "Test owner was not created");
    assert.ok(member, "Test member was not created");

    assignedUserId = member._id.toString();

    const project = await Project.create({
        name: "Task Testing Project",
        description: "Project for testing task APIs",
        deadline: "2027-12-31",
        createdBy: owner._id
    });

    projectId = project._id.toString();
});

after(async () => {
    await mongoose.disconnect();

    if (mongoServer) {
        await mongoServer.stop();
    }
});


// Create Task
test("Create task successfully", async () => {
    const response = await request(app)
        .post("/api/tasks")
        .set("Authorization", `Bearer ${token}`)
        .send({
            title: "Build Dashboard",
            description: "Create the project dashboard",
            priority: "High",
            dueDate: "2027-06-15",
            project: projectId
        });

    assert.equal(response.status, 201);
    assert.equal(response.body.success, true);
    assert.equal(response.body.task.title, "Build Dashboard");
    assert.equal(response.body.task.priority, "High");
});


// Reject missing task fields
test("Reject task with missing title", async () => {
    const response = await request(app)
        .post("/api/tasks")
        .set("Authorization", `Bearer ${token}`)
        .send({
            description: "Task without title",
            project: projectId
        });

    assert.equal(response.status, 400);
    assert.equal(response.body.success, false);
});


// Reject invalid priority
test("Reject invalid task priority", async () => {
    const response = await request(app)
        .post("/api/tasks")
        .set("Authorization", `Bearer ${token}`)
        .send({
            title: "Test Task",
            priority: "Urgent",
            project: projectId
        });

    assert.equal(response.status, 400);
});


// Reject invalid due date
test("Reject invalid task due date", async () => {
    const response = await request(app)
        .post("/api/tasks")
        .set("Authorization", `Bearer ${token}`)
        .send({
            title: "Test Task",
            dueDate: "invalid-date",
            project: projectId
        });

    assert.equal(response.status, 400);
});


// Reject task due date beyond project deadline
test("Reject task due date after project deadline", async () => {
    const response = await request(app)
        .post("/api/tasks")
        .set("Authorization", `Bearer ${token}`)
        .send({
            title: "Late Task",
            dueDate: "2028-01-15",
            project: projectId
        });

    assert.equal(response.status, 400);
});


// Assign task to a team member
test("Assign task to a team member", async () => {
    const response = await request(app)
        .post("/api/tasks")
        .set("Authorization", `Bearer ${token}`)
        .send({
            title: "Assigned Task",
            description: "Task assigned to a team member",
            project: projectId,
            assignedTo: assignedUserId
        });

    console.log(
        "Assignment API response:",
        response.status,
        response.body
    );

    assert.equal(response.status, 201);
    assert.equal(response.body.success, true);

    assert.ok(response.body.task.assignedTo);

    assert.equal(
        response.body.task.assignedTo._id,
        assignedUserId
    );

    assert.equal(
        response.body.task.assignedTo.name,
        "Task Member"
    );
});


// Fetch tasks
test("Fetch all tasks for a project", async () => {
    const owner = await User.findOne({
        email: ownerData.email
    });

    await Task.create({
        title: "Existing Task",
        project: projectId,
        createdBy: owner._id
    });

    const response = await request(app)
        .get(`/api/tasks/project/${projectId}`)
        .set("Authorization", `Bearer ${token}`);

    assert.equal(response.status, 200);
    assert.equal(response.body.success, true);
    assert.equal(response.body.count, 1);
});


// Update task
test("Update task successfully", async () => {
    const owner = await User.findOne({
        email: ownerData.email
    });

    const task = await Task.create({
        title: "Old Task",
        project: projectId,
        createdBy: owner._id
    });

    const response = await request(app)
        .put(`/api/tasks/${task._id}`)
        .set("Authorization", `Bearer ${token}`)
        .send({
            title: "Updated Task",
            status: "In Progress",
            priority: "High"
        });

    assert.equal(response.status, 200);
    assert.equal(response.body.task.title, "Updated Task");
    assert.equal(response.body.task.status, "In Progress");
    assert.equal(response.body.task.priority, "High");
});


// Reject invalid task status
test("Reject invalid task status", async () => {
    const owner = await User.findOne({
        email: ownerData.email
    });

    const task = await Task.create({
        title: "Status Test",
        project: projectId,
        createdBy: owner._id
    });

    const response = await request(app)
        .put(`/api/tasks/${task._id}`)
        .set("Authorization", `Bearer ${token}`)
        .send({
            status: "Started"
        });

    assert.equal(response.status, 400);
});


// Delete task
test("Delete task successfully", async () => {
    const owner = await User.findOne({
        email: ownerData.email
    });

    const task = await Task.create({
        title: "Task to Delete",
        project: projectId,
        createdBy: owner._id
    });

    const response = await request(app)
        .delete(`/api/tasks/${task._id}`)
        .set("Authorization", `Bearer ${token}`);

    assert.equal(response.status, 200);
    assert.equal(response.body.success, true);

    const deletedTask = await Task.findById(task._id);

    assert.equal(deletedTask, null);
});


// Reject unauthenticated request
test("Reject task request without authentication", async () => {
    const response = await request(app)
        .get(`/api/tasks/project/${projectId}`);

    assert.equal(response.status, 401);
    assert.equal(response.body.success, false);
});
