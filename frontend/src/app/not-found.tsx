import Link from "next/link";
import { Building2, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <Building2 className="w-20 h-20 text-gray-200 mb-6" />
      <h1 className="text-6xl font-bold font-display text-gray-200 mb-2">404</h1>
      <h2 className="text-xl font-semibold text-gray-700 mb-2">Page not found</h2>
      <p className="text-gray-400 text-sm mb-8 text-center max-w-sm">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link href="/" className="btn-primary flex items-center gap-2">
        <Home className="w-4 h-4" /> Back to Home
      </Link>
    </div>
  );
}
