export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center p-8">
      <div className="text-center">
        <h1 className="text-2xl font-semibold text-gray-900 mb-2">Page not found</h1>
        <p className="text-gray-600">The page you are looking for does not exist.</p>
        <a href="/dashboard" className="inline-block mt-4 text-blue-600 hover:text-blue-700">Go to dashboard →</a>
      </div>
    </div>
  );
}



