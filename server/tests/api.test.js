
const { test } = require('node:test');
const assert = require('node:assert/strict');

const API_URL = 'http://localhost:5000';

test('Server is running successfully', async () => {
  const response = await fetch(API_URL);
  const data = await response.json();

  assert.equal(response.status, 200);
  assert.equal(
    data.message,
    'Student Task Manager API is running'
  );
});

test('Unauthenticated users cannot access tasks', async () => {
  const response = await fetch(`${API_URL}/api/tasks`);

  assert.equal(response.status, 401);
});

test('Registration rejects empty input', async () => {
  const response = await fetch(`${API_URL}/api/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({})
  });

  assert.equal(response.status, 400);
});

test('Login rejects empty credentials', async () => {
  const response = await fetch(`${API_URL}/api/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({})
  });

  assert.equal(response.status, 400);
});

test('Invalid JWT token is rejected', async () => {
  const response = await fetch(`${API_URL}/api/tasks`, {
    headers: {
      Authorization: 'Bearer invalid-token'
    }
  });

  assert.equal(response.status, 401);
});

test('Unknown API route returns 404', async () => {
  const response = await fetch(`${API_URL}/api/unknown`);

  assert.equal(response.status, 404);
});
