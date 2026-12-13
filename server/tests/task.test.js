
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');

const API_URL = 'http://localhost:5000/api';

async function request(endpoint, method, data, token) {
  const headers = {
    'Content-Type': 'application/json'
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    method,
    headers,
    body: data ? JSON.stringify(data) : undefined
  });

  return {
    status: response.status,
    data: await response.json()
  };
}

test('Authenticated task management and user isolation', async (t) => {
  const email = `test-${randomUUID()}@example.com`;
  const password = 'TestPassword123';

  let token;
  let taskId;

  await t.test('Register a new student', async () => {
    const result = await request('/auth/register', 'POST', {
      name: 'Test Student',
      email,
      password
    });

    assert.equal(result.status, 201);
  });

  await t.test('Login with valid credentials', async () => {
    const result = await request('/auth/login', 'POST', {
      email,
      password
    });

    assert.equal(result.status, 200);
    assert.ok(result.data.token);

    token = result.data.token;
  });

  const task = {
    title: 'Java Assignment',
    description: 'Complete programming exercises',
    subject: 'Java',
    priority: 'High',
    dueDate: '2027-01-15',
    status: 'Pending'
  };

  await t.test('Create a task', async () => {
    const result = await request('/tasks', 'POST', task, token);

    assert.equal(result.status, 201);
    assert.equal(result.data.title, task.title);
    assert.ok(result.data._id);

    taskId = result.data._id;
  });

  await t.test('Retrieve saved tasks', async () => {
    const result = await request('/tasks', 'GET', null, token);

    assert.equal(result.status, 200);
    assert.ok(result.data.some(item => item._id === taskId));
  });

  await t.test('Update a task', async () => {
    const result = await request(
      `/tasks/${taskId}`,
      'PUT',
      { ...task, title: 'Updated Java Assignment' },
      token
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.title, 'Updated Java Assignment');
  });

  await t.test('Change task status', async () => {
    const result = await request(
      `/tasks/${taskId}/status`,
      'PATCH',
      { status: 'Completed' },
      token
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.status, 'Completed');
  });

  await t.test('Reject invalid task input', async () => {
    const result = await request(
      '/tasks',
      'POST',
      { ...task, title: '' },
      token
    );

    assert.equal(result.status, 400);
  });

  await t.test('Prevent access by another student', async () => {
    const result = await request('/auth/register', 'POST', {
      name: 'Second Student',
      email: `test-${randomUUID()}@example.com`,
      password
    });

    assert.equal(result.status, 201);
    assert.ok(result.data.token);

    const secondToken = result.data.token;

    const tasks = await request(
      '/tasks', 'GET', null, secondToken
    );

    assert.equal(tasks.status, 200);
    assert.ok(!tasks.data.some(item => item._id === taskId));

    const access = await request(
      `/tasks/${taskId}`, 'GET', null, secondToken
    );

    assert.equal(access.status, 404);
  });

  await t.test('Delete a task', async () => {
    const result = await request(
      `/tasks/${taskId}`, 'DELETE', null, token
    );

    assert.equal(result.status, 200);

    const deleted = await request(
      `/tasks/${taskId}`, 'GET', null, token
    );

    assert.equal(deleted.status, 404);
  });
});
