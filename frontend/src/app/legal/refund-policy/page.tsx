import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Link from "next/link";

export default function RefundPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="pt-20 pb-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="card p-8">
            <p className="text-sm text-gray-400 mb-2">Last updated: January 1, 2024</p>
            <h1 className="text-3xl font-bold font-display text-gray-900 mb-6">Refund Policy</h1>
            {[
              ["Subscription Plans", "Subscription fees are non-refundable once the subscription period has started. If you cancel, your subscription remains active until the end of the billing period."],
              ["Featured Listings", "Featured listing fees are non-refundable once the listing has been activated. If a listing is removed due to policy violations, no refund will be issued."],
              ["Commission Fees", "Commission fees are non-refundable once a deal has been confirmed. In case of a failed transaction, the commission will be refunded within 7 business days."],
              ["Service Bookings", "Service bookings can be cancelled for a full refund up to 24 hours before the scheduled service. Cancellations within 24 hours are subject to a 50% cancellation fee."],
              ["Technical Issues", "If you experience a technical issue that prevents you from using a paid feature, contact support within 48 hours. We will investigate and issue a refund if the issue is on our end."],
              ["How to Request a Refund", "Email refunds@propbazaar.in with your transaction ID, reason for refund, and supporting evidence. We will respond within 3 business days. Approved refunds are processed within 7–10 business days."],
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
