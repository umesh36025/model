import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Link from "next/link";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="pt-20 pb-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="card p-8">
            <p className="text-sm text-gray-400 mb-2">Last updated: January 1, 2024</p>
            <h1 className="text-3xl font-bold font-display text-gray-900 mb-6">Privacy Policy</h1>
            {[
              ["Information We Collect", "We collect information you provide (name, email, phone, Aadhaar/PAN for verification), usage data (pages visited, searches), device information, and location data when you use our map features."],
              ["How We Use Your Information", "We use your data to provide and improve our services, send relevant property alerts, process payments, verify identity, prevent fraud, and comply with legal obligations."],
              ["Data Sharing", "We share data with property owners/buyers as needed for transactions, payment processors (Razorpay), SMS providers (Twilio), cloud storage (Cloudinary), and law enforcement when legally required. We do not sell your personal data."],
              ["Data Security", "We use industry-standard encryption (TLS/SSL), secure password hashing (bcrypt), and regular security audits. However, no system is 100% secure."],
              ["Your Rights", "You have the right to access, correct, or delete your personal data. You can opt out of marketing communications at any time. Contact privacy@propbazaar.in to exercise these rights."],
              ["Cookies", "We use cookies for authentication, preferences, and analytics. You can control cookies through your browser settings."],
              ["Data Retention", "We retain your data for as long as your account is active or as needed to provide services. You can request account deletion at any time."],
              ["Contact", "For privacy concerns, contact our Data Protection Officer at privacy@propbazaar.in or write to PropBazaar Technologies Pvt. Ltd., Mumbai, Maharashtra, India."],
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
