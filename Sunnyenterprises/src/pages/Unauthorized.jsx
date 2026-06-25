import { Link } from 'react-router-dom';

export default function Unauthorized() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4">
      <div className="text-center max-w-md">
        <span className="text-6xl">🚫</span>
        <h1 className="text-3xl font-bold text-gray-800 dark:text-white/90 mt-4">Access Denied</h1>
        <p className="text-gray-500 dark:text-white/60 mt-2">
          You don't have permission to access this page.
        </p>
        <Link
          to="/login"
          className="inline-block mt-6 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition dark:bg-blue-500 dark:hover:bg-blue-600"
        >
          Go to Login
        </Link>
      </div>
    </div>
  );
}
