import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app';
import UserModel from '../src/models/UserModel';

describe('User Controller', () => {

  //Firts We'll test different features of user creation
  it('POST /user/new with no data should reject missing fields', async () => {
    const response = await request(app).post('/user/new');
    expect(response.status).toBe(400);
    expect(response.body.ok).toBe(false);
    expect(response.body.payload).toContain('All fields are required');
  });

  it('POST /user/new with unmatched passwords', async () => {
    const response = await request(app).post('/user/new').send({
      name: 'Jacob Poetl',
      email: 'jac@cob.com',
      password: 'password123',
      password2: 'password321'
    });
    expect(response.status).toBe(400);
    expect(response.body.ok).toBe(false);
    expect(response.body.payload).toContain('Passwords do not match');
  });

  it('POST /user/new with invalid email', async () => {
    const response = await request(app).post('/user/new').send({
      name: 'Jacob Poetl',
      email: 'jac@cob',
      password: 'password123',
      password2: 'password123'
    });
    expect(response.status).toBe(400);
    expect(response.body.ok).toBe(false);
    expect(response.body.payload).toContain('Invalid email');
  });

  it('POST /user/new creates a user with valid data', async () => {
    const response = await request(app).post('/user/new').send({
      name: 'Jacob Poetl',
      email: 'jac@cob.com',
      password: 'password123',
      password2: 'password123'
    });
    expect(response.status).toBe(201);
    expect(response.body.ok).toBe(true);
    expect(response.body.payload).toContain('created successfully');
  });

  it('POST /user/new normalizes the email before saving the user', async () => {
    const response = await request(app).post('/user/new').send({
      name: 'Jacob Poetl',
      email: '  Jac@Cob.COM  ',
      password: 'password123',
      password2: 'password123'
    });
    expect(response.status).toBe(201);

    const user = await mongoose.connection.collection('users').findOne({
      email: 'jac@cob.com'
    });
    expect(user).toBeTruthy();
    expect(user?.email).toBe('jac@cob.com');
  });

  it('POST /user/new user with repeated email', async () => {
    await request(app).post('/user/new').send({
      name: 'Jacob Poetl',
      email: 'jac@cob.com',
      password: 'password123',
      password2: 'password123'
    });

    const response = await request(app).post('/user/new').send({
      name: 'Luka Doncic',
      email: 'jac@cob.com',
      password: 'password123',
      password2: 'password123'
    });
    expect(response.status).toBe(409);
    expect(response.body.ok).toBe(false);
    expect(response.body.payload).toContain('This email is already registered');
  });

  //Now We'll test different features of log In process
  it('POST /user/login normalizes the email before searching for user in DB', async () => {
    await request(app).post('/user/new').send({
      name: 'Jacob Poetl',
      email: 'jac@cob.com',
      password: 'password123',
      password2: 'password123'
    });

    const response = await request(app).post('/user/login').send({
      email: '  Jac@Cob.COM  ',
      password: 'password123',
    });
    expect(response.status).toBe(200);
    expect(response.body.ok).toBe(true);
    expect(response.body.payload).toContain('Welcome back');
  });

  it('POST /user/login missing data rejection', async () => {
    const response = await request(app).post('/user/login').send({
      email: '',
      password: 'password123',
    });
    expect(response.status).toBe(400);
    expect(response.body.ok).toBe(false);
    expect(response.body.payload).toContain('Email and password are required');
  });

  it('POST /user/login no user match in DB', async () => {
    const response = await request(app).post('/user/login').send({
      email: 'jac@cob.com',
      password: 'password123',
    });
    expect(response.status).toBe(401);
    expect(response.body.ok).toBe(false);
    expect(response.body.payload).toContain('Invalid email or password');
  });

  it('POST /user/login wrong password', async () => {
    await request(app).post('/user/new').send({
      name: 'Jacob Poetl',
      email: 'jac@cob.com',
      password: 'password123',
      password2: 'password123'
    });

    const response = await request(app).post('/user/login').send({
      email: 'jac@cob.com',
      password: 'password321',
    });
    expect(response.status).toBe(401);
    expect(response.body.ok).toBe(false);
    expect(response.body.payload).toContain('Invalid credentials');
  });

  //Let's make sure we are receiving our tokens
  it('POST /user/new receiving a token when creating new account', async () => {
    const response = await request(app).post('/user/new').send({
      name: 'Jacob Poetl',
      email: 'jac@cob.com',
      password: 'password123',
      password2: 'password123'
    });
    expect(response.status).toBe(201);
    expect(response.body.ok).toBe(true);
    expect(response.body.payload).toContain('User Jacob Poetl created successfully');
    expect(response.body.token).toBeTruthy();
  });

  it('POST /user/login receiving a token when Log In', async () => {
    await request(app).post('/user/new').send({
      name: 'Jacob Poetl',
      email: 'jac@cob.com',
      password: 'password123',
      password2: 'password123'
    });
    const response = await request(app).post('/user/login').send({
      email: 'jac@cob.com',
      password: 'password123',
    });
    expect(response.status).toBe(200);
    expect(response.body.ok).toBe(true);
    expect(response.body.payload).toContain('Welcome back');
    expect(response.body.token).toBeTruthy();
  });

  //Let's end by checking our password is really being hashed
  it('Should not store plain text password', async () => {
    await request(app).post('/user/new').send({
      name: 'Jacob Poetl',
      email: 'jac@cob.com',
      password: "password123",
      password2: "password123"
    });

    const user = await UserModel.findOne({ email: "jac@cob.com" });
    expect(user?.password).not.toBe("password123"); // not plain text
    expect(user?.password).toMatch(/^\$2[ab]\$\d+\$/); // looks like a bcrypt hash
  })
});