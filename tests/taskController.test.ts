import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app';
import UserModel from '../src/models/UserModel';
import taskModel from '../src/models/taskModel';

async function createAuthToken() {
    const auth = await request(app)
        .post('/user/new')
        .send({
            name: 'Jacob Poetl',
            email: 'jac@cob.com',
            password: 'password123',
            password2: 'password123',
        });

    return auth.body.token;
}

async function newTask(token: string) {
    return await request(app).post('/tasks/')
        .set('Authorization', `Bearer ${token}`)
        .send({
            task: "Exercise",
            description: "2h Heavyweight Lifting",
            completed: false,
        });
}

describe('Task Controller', () => {

    //Let's test the auth middleware's token authentication
    it('POST /tasks/ create a new task with no token', async () => {
        const response = await newTask('');
        expect(response.status).toBe(401);
        expect(response.body.ok).toBe(false);
        expect(response.body.payload).toContain('Please authenticate');
    });

    it('POST /tasks/ with a missed token', async () => {
        const missedToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjZhNWE2N2ZlNmUwODU3NDQ0YjZjODJiMyIsImVtYWlsIjoiYW5kcmVzXzEzMDZAaG90bWFpbC5jb20iLCJpYXQiOjE3ODQ1NDY2NTYsImV4cCI6MTc4NDU1MDI1Nn0.FoWSmMHMR2gUu6jgaIFvo398EpA9TCHTqYBQDCrTcNY";
        const response = await newTask(missedToken);

        expect(response.status).toBe(401);
        expect(response.body.ok).toBe(false);
        expect(response.body.payload).toContain('Please authenticate');
    });

    it('GET /tasks/ view all tasks with no token', async () => {
        const token = await createAuthToken();
        const task = await newTask(token);
        const response = await request(app).get('/tasks/');

        expect(response.status).toBe(401);
        expect(response.body.ok).toBe(false);
        expect(response.body.payload).toContain('Please authenticate');
    });

    it('GET /tasks/:taskId view specific task with no token', async () => {
        const response = await request(app).get(`/tasks/641fa8c3f8d2b1234567890a`);

        expect(response.status).toBe(401);
        expect(response.body.ok).toBe(false);
        expect(response.body.payload).toContain('Please authenticate');
    });

    it('PUT /tasks/:taskId a task with no token', async () => {
        const response = await request(app).put(`/tasks/641fa8c3f8d2b1234567890a`);

        expect(response.status).toBe(401);
        expect(response.body.ok).toBe(false);
        expect(response.body.payload).toContain('Please authenticate');
    });

    it('DELETE /tasks/:taskId a task with no token', async () => {
        const response = await request(app).delete(`/tasks/641fa8c3f8d2b1234567890a`);

        expect(response.status).toBe(401);
        expect(response.body.ok).toBe(false);
        expect(response.body.payload).toContain('Please authenticate');
    });

    //Now let's focus on new task scenarios
    it('POST /tasks/ create a new task with active token', async () => {
        const token = await createAuthToken();
        const response = await newTask(token);

        expect(response.status).toBe(201);
        expect(response.body.ok).toBe(true);
        expect(response.body.payload).toContain('Exercise added to your tasks');
    });

    it('POST /tasks/ create a new task with active token but no description', async () => {
        const token = await createAuthToken();
        const response = await request(app).post('/tasks/')
            .set('Authorization', `Bearer ${token}`)
            .send({
                task: "Exercise",
                completed: false,
            });

        expect(response.status).toBe(400);
        expect(response.body.ok).toBe(false);
        expect(response.body.payload).toContain('Task and description fields are required');
    });

    it('POST /tasks/ create a new task with no body data', async () => {
        const token = await createAuthToken();
        const response = await request(app).post('/tasks/').set('Authorization', `Bearer ${token}`);

        expect(response.status).toBe(400);
        expect(response.body.ok).toBe(false);
        expect(response.body.payload).toContain('Task and description fields are required');
    });

    it('POST /tasks/ create a new task with active token but invalid field types', async () => {
        const token = await createAuthToken();
        const response = await request(app).post('/tasks/')
            .set('Authorization', `Bearer ${token}`)
            .send({
                task: 43,
                description: 34,
                completed: "not yet",
            });

        expect(response.status).toBe(500);
        expect(response.body.ok).toBe(false);
        expect(response.body.payload).toContain('Unable to add task right now');
    });

    //Passing to Get All scenarios
    it('GET /tasks/ see all tasks from this user', async () => {
        const token = await createAuthToken();
        await newTask(token);
        const response = await request(app).get('/tasks/').set('Authorization', `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(Array.isArray(response.body.payload)).toBe(true);
        expect(response.body.payload).toHaveLength(1);
    });

    it('GET /tasks/ see all tasks from a user that hasnt added any', async () => {
        const token = await createAuthToken();
        const response = await request(app).get('/tasks/').set('Authorization', `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(Array.isArray(response.body.payload)).toBe(true);
        expect(response.body.payload).toHaveLength(0);
    });

    //Let's go to finding specific task escenarios
    it('GET /tasks/:taskId see an specific task from this user', async () => {
        const token = await createAuthToken();
        await newTask(token);
        const task = await taskModel.findOne({ task: "Exercise" });
        const response = await request(app).get(`/tasks/${task!._id}`).set('Authorization', `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(response.body.ok).toBe(true);
        expect(response.body.payload).toMatchObject({
            task: "Exercise",
            description: "2h Heavyweight Lifting",
            completed: false,
        });
    });

    it('GET /tasks/:taskId see an specific task with wrong Id', async () => {
        const token = await createAuthToken();
        const response = await request(app).get('/tasks/6a5a6f6735b1a1aebe0201c0').set('Authorization', `Bearer ${token}`);

        expect(response.status).toBe(404);
        expect(response.body.ok).toBe(false);
        expect(response.body.payload).toContain("This task doesn't exist");
    });

    it('GET /tasks/:taskId when missin trackId route takes us to getAll tasks request', async () => {
        const token = await createAuthToken();
        const response = await request(app).get('/tasks/ ').set('Authorization', `Bearer ${token}`);

        expect(response.status).toBe(200);
    });
        //Moving On with updating tasks
    it('PUT /tasks/:taskId successfuly updating a task', async () => {
        const token = await createAuthToken();
        await newTask(token);
        const task = await taskModel.findOne({ task: "Exercise" });
        const response = await request(app).put(`/tasks/${task!._id}`)
            .set('Authorization', `Bearer ${token}`)
            .send({
                task: "Trainning Session",
                description: "1h of heavy wait lifting + 1h of swimming exercises",
                completed: true,
            });

        expect(response.status).toBe(200);
        expect(response.body.ok).toBe(true);
        expect(response.body.payload).toMatchObject({
            task: "Trainning Session",
            description: "1h of heavy wait lifting + 1h of swimming exercises",
            completed: true,
        });
    });

    it('PUT /tasks/:taskId updating request without content', async () => {
        const token = await createAuthToken();
        await newTask(token);
        const task = await taskModel.findOne({ task: "Exercise" });
        const response = await request(app).put(`/tasks/${task!._id}`).set('Authorization', `Bearer ${token}`);

        expect(response.status).toBe(400);
        expect(response.body.ok).toBe(false);
        expect(response.body.payload).toContain("There are no changes requested");
    });

    it('PUT /tasks/:taskId updating a task that doesnt exist', async () => {
        const token = await createAuthToken();
        await newTask(token);
        const response = await request(app).put('/tasks/6a5a6f6735b1a1aebe0201c0')
            .set('Authorization', `Bearer ${token}`)
            .send({
                task: "Trainning Session",
                description: "1h of heavy wait lifting + 1h of swimming exercises",
                completed: true,
            });

        expect(response.status).toBe(404);
        expect(response.body.ok).toBe(false);
        expect(response.body.payload).toContain("This task doesn't exist");
    });

    //We're almost done, let's test our different delete scenarios
    it('DELETE /tasks/:taskkId successfuly deleting a task', async () => {
        const token = await createAuthToken();
        await newTask(token);
        const task = await taskModel.findOne({ task: "Exercise" });
        const response = await request(app).delete(`/tasks/${task!._id}`).set('Authorization', `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(response.body.ok).toBe(true);
        expect(response.body.payload).toContain('Task Exercise has been deleted');
    });

    it('DELETE /tasks/:taskId trying to delete a non-existing task', async () => {
        const token = await createAuthToken();
        await newTask(token);
        const response = await request(app).delete('/tasks/6a5a6f6735b1a1aebe0201c0').set('Authorization', `Bearer ${token}`);

        expect(response.status).toBe(404);
        expect(response.body.ok).toBe(false);
        expect(response.body.payload).toContain("This task doesn't exist");
    });

    //Finally, let's test our DB's performance
    it(`POST /tasks/ task's userId matches with _id from user`, async () => {
        const token = await createAuthToken();
        await newTask(token);
        const task = await taskModel.findOne({ task: "Exercise" });
        const user = await UserModel.findOne({ email: "jac@cob.com" });

        expect(task!.userId.equals(user!._id)).toBe(true);
    });

    it('PUT /tasks/:trackId successfuly updating the title of a task', async () => {
        const token = await createAuthToken();
        await newTask(token);
        const task = await taskModel.findOne({ task: "Exercise" });
        const response = await request(app).put(`/tasks/${task!._id}`)
            .set('Authorization', `Bearer ${token}`)
            .send({
                task: "Trainning Session",
            });

        expect(response.status).toBe(200);
        expect(response.body.ok).toBe(true);
        expect(response.body.payload).toMatchObject({
            task: "Trainning Session",
            description: "2h Heavyweight Lifting",
            completed: false,
        });
    });

    it('DELETE /tasks/:taskId successfuly deleting a task with no trace on DB', async () => {
        const token = await createAuthToken();
        await newTask(token);
        const task = await taskModel.findOne({ task: "Exercise" });
        await request(app).delete(`/tasks/${task!._id}`).set('Authorization', `Bearer ${token}`);
        const response = await request(app).get('/tasks/').set('Authorization', `Bearer ${token}`);

        expect(response.body.payload).toHaveLength(0);
    });
});