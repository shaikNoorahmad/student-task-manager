
const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function request(endpoint, method = 'GET', data, token) {
  const headers = {
    'Content-Type': 'application/json'
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const options = {
    method,
    headers
  };

  if (data !== undefined) {
    options.body = JSON.stringify(data);
  }

  let response;

  try {
    response = await fetch(`${API_URL}${endpoint}`, options);
  } catch {
    throw new Error('Unable to connect to the server. Please try again.');
  }

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(result.message || 'Something went wrong');
    error.status = response.status;
    throw error;
  }

  return result;
}

export function registerUser(data) {
  return request('/auth/register', 'POST', data);
}

export function loginUser(data) {
  return request('/auth/login', 'POST', data);
}

export function getProfile(token) {
  return request('/auth/me', 'GET', undefined, token);
}

export function getTasks(token) {
  return request('/tasks', 'GET', undefined, token);
}

export function createTask(data, token) {
  return request('/tasks', 'POST', data, token);
}

export function updateTask(id, data, token) {
  return request(`/tasks/${id}`, 'PUT', data, token);
}

export function deleteTask(id, token) {
  return request(`/tasks/${id}`, 'DELETE', undefined, token);
}

export function updateTaskStatus(id, status, token) {
  return request(`/tasks/${id}/status`, 'PATCH', { status }, token);
}
