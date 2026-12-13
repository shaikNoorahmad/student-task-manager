
import { useState, useRef } from 'react';
import { loginUser, registerUser } from '../services/api';

function Auth({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submitting = useRef(false);

  async function handleSubmit(event) {
    event.preventDefault();

    if (submitting.current) return;

    setError('');

    if (!email.trim() || !password) {
      setError('Please fill in all required fields.');
      return;
    }

    if (isRegister && !name.trim()) {
      setError('Please enter your name.');
      return;
    }

    if (isRegister && password.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }

    if (
      isRegister &&
      new TextEncoder().encode(password).length > 72
    ) {
      setError('Password must not exceed 72 bytes.');
      return;
    }

    submitting.current = true;
    setLoading(true);

    try {
      let result;

      if (isRegister) {
        result = await registerUser({
          name: name.trim(),
          email: email.trim(),
          password
        });
      } else {
        result = await loginUser({
          email: email.trim(),
          password
        });
      }

      onLogin(result.user, result.token);

    } catch (error) {
      setError(error.message);
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  }

  function switchForm() {
    if (submitting.current) return;

    setIsRegister(!isRegister);
    setError('');
    setPassword('');
  }

  return (
    <div className="auth-page">
      <div className="auth-card">

        <div className="auth-heading">
          <h1>Student Task Manager</h1>
          <p>Organize your academic life.</p>
        </div>

        <h2>{isRegister ? 'Create Account' : 'Welcome Back'}</h2>

        <p className="auth-subtitle">
          {isRegister
            ? 'Register to start managing your tasks.'
            : 'Log in to manage your academic tasks.'}
        </p>

        {error && (
          <div className="error-message" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          {isRegister && (
            <>
              <label htmlFor="name">Full Name</label>
              <input
                id="name"
                type="text"
                placeholder="Enter your full name"
                value={name}
                onChange={event => setName(event.target.value)}
                autoComplete="name"
                maxLength={100}
                disabled={loading}
                required
              />
            </>
          )}

          <label htmlFor="email">Email Address</label>
          <input
            id="email"
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={event => setEmail(event.target.value)}
            autoComplete="email"
            disabled={loading}
            required
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={event => setPassword(event.target.value)}
            autoComplete={
              isRegister ? 'new-password' : 'current-password'
            }
            disabled={loading}
            required
          />

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading
              ? 'Please wait...'
              : isRegister ? 'Register' : 'Login'}
          </button>

        </form>

        <div className="auth-switch">
          <span>
            {isRegister
              ? 'Already have an account?'
              : "Don't have an account?"}
          </span>

          <button
            type="button"
            onClick={switchForm}
            disabled={loading}
          >
            {isRegister ? 'Login' : 'Register'}
          </button>
        </div>

      </div>
    </div>
  );
}

export default Auth;
