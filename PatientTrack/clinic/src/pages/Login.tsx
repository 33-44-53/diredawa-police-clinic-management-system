import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import logo2 from '../assets/logo.png';

const Login: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(username, password, role);
      navigate('/app');
    } catch (err: any) {
      if (err.message === 'Invalid role for this user') {
        setError('This user does not have the selected role');
      } else {
        setError('Invalid username or password');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-gray-900 via-blue-950 to-black animate-gradient-slow p-4 relative">
      <button
        onClick={() => navigate('/')}
        className="absolute top-4 left-4 z-10 flex items-center space-x-1 text-yellow-400 hover:text-yellow-300 text-sm font-medium bg-black/20 px-3 py-1 rounded-md transition-colors backdrop-blur-sm"
      >
        <span className="text-lg">←</span>
        <span>Back</span>
      </button>
      
      {/* Page description */}
      <p className="text-left text-xl mb-6 opacity-90 text-gray-300 max-w-md animate-fade-in">
        Welcome to our comprehensive clinic management platform.
        <span className="block text-yellow-400 mt-1">
          “Where care meets innovation.”
        </span>
      </p>

      {/* Circular bouncing logo */}
      <div className="w-28 h-28 rounded-full overflow-hidden border-4 border-blue-800 shadow-lg animate-bounce-logo mb-6">
        <img
          src={logo2}
          alt="Logo"
          className="w-full h-full object-cover"
        />
      </div>

      {/* Login Box */}
      <div className="w-full max-w-md bg-gradient-to-br from-blue-950 via-blue-900 to-black p-8 rounded-2xl shadow-2xl animate-slide-up">
        <h2 className="text-center text-3xl font-extrabold text-yellow-400 mb-4">
          Sign In
        </h2>

        <form className="space-y-5" onSubmit={handleSubmit}>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full p-3 rounded-lg bg-gray-800 text-gray-200 focus:outline-none focus:ring-2 focus:ring-yellow-400 transition duration-200"
            required
          >
            <option value="">Sign in as</option>
            <option value="doctor">Doctor</option>
            <option value="receptionist">Receptionist</option>
            <option value="laboratorist">Laboratorist</option>
            <option value="admin">Admin</option>
          </select>
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full p-3 rounded-lg bg-gray-800 text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-400 transition duration-200"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-3 rounded-lg bg-gray-800 text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-400 transition duration-200"
            required
          />

          {error && (
            <div className="text-red-400 text-sm text-center animate-pulse">{error}</div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-lg bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-600 text-gray-900 font-semibold hover:from-yellow-500 hover:to-yellow-700 transition duration-300 shadow-md hover:shadow-lg disabled:opacity-60"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>

      {/* Animations */}
      <style>{`
        @keyframes gradient-slow {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .animate-gradient-slow {
          background-size: 200% 200%;
          animation: gradient-slow 15s ease infinite;
        }

        @keyframes fade-in {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 1s ease forwards;
        }

        @keyframes slide-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-slide-up {
          animation: slide-up 1s ease forwards;
        }

        @keyframes bounce-logo {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-15px); }
        }
        .animate-bounce-logo {
          animation: bounce-logo 2s infinite ease-in-out;
        }
      `}</style>
    </div>
  );
};

export default Login;
