import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Link from "next/link";

export default function CookiePage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="pt-20 pb-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="card p-8">
            <p className="text-sm text-gray-400 mb-2">Last updated: January 1, 2024</p>
            <h1 className="text-3xl font-bold font-display text-gray-900 mb-6">Cookie Policy</h1>
            {[
              ["What Are Cookies", "Cookies are small text files stored on your device when you visit our website. They help us provide a better experience by remembering your preferences and login status."],
              ["Essential Cookies", "These are required for the platform to function. They include authentication tokens, session data, and security cookies. You cannot opt out of these."],
              ["Analytics Cookies", "We use analytics cookies to understand how users interact with our platform. This helps us improve features and fix issues. These can be disabled in your browser settings."],
              ["Preference Cookies", "These remember your settings like city preference, search filters, and display options. Disabling them means you'll need to re-enter preferences each visit."],
              ["Marketing Cookies", "We may use cookies to show relevant property ads on other websites. You can opt out of marketing cookies through your browser or our cookie settings."],
              ["Managing Cookies", "You can control cookies through your browser settings. Note that disabling certain cookies may affect platform functionality. Most browsers allow you to block or delete cookies."],
            ].map(([title, content]) => (
              <div key={title as string} className="mb-6">
                <h2 className="font-bold text-gray-900 mb-2">{title}</h2>
                <p className="text-gray-600 text-sm leading-relaxed">{content}</p>
              </div>
            ))}
            <Link href="/legal" className="text-sm text-primary-600 hover:underline">← Back to Legal</Link>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
