import request from 'supertest';
import app from '../src/app';

describe('User Controller', () =>{
    it ('POST /user/new with no data should reject missing fields', async () => {
        const response = await request(app).post('/user/new');
        expect(response.status).toBe(400);
        expect(response.body).toEqual({
            ok:false,
            payload: "All fields are required"
        });
    });

    it('POST /user/new creates a user with valid data', async () => {
        const response = await request(app).post('/user/new').send({
            name: 'Ada Lovelace',
            email: 'ada@example.com',
            password: 'password123',
            password2: 'password123'
        });

        expect(response.status).toBe(201);
        expect(response.body.ok).toBe(true);
        expect(response.body.payload).toContain('created successfully');
    });
});

/*
What to test first
newUser():
rejects invalid email
normalizes email
rejects duplicate email
rejects missing fields/password mismatch
login():
normalizes email lookup
rejects bad credentials
startup:
app fails when JWT_SECRET is missing (or at least guard that path)
When JWT middleware makes sense
after you have tests covering current auth behavior
when you want to protect routes and keep route logic clean
if the next feature is secure task routes or auth-required endpoints
*/