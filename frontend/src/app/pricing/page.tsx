import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SubscriptionPlans from "@/components/home/SubscriptionPlans";
import { CheckCircle } from "lucide-react";

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="pt-20">
        <div className="bg-gradient-to-br from-primary-700 to-primary-900 text-white py-14">
          <div className="max-w-3xl mx-auto px-4 text-center">
            <h1 className="text-3xl sm:text-4xl font-bold font-display mb-3">Simple, Transparent Pricing</h1>
            <p className="text-primary-200 text-lg">Start free. Upgrade when you're ready. No hidden charges.</p>
          </div>
        </div>
        <SubscriptionPlans />

        {/* FAQ */}
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
          <h2 className="text-2xl font-bold font-display text-gray-900 mb-6 text-center">Frequently Asked Questions</h2>
          <div className="space-y-4">
            {[
              ["Can I list for free?", "Yes! The Free plan lets you list 1 property with basic visibility. Upgrade for more listings and features."],
              ["Is there a contract?", "No contracts. All plans are month-to-month. Cancel anytime."],
              ["What payment methods are accepted?", "We accept all major credit/debit cards, UPI, net banking, and wallets via Razorpay."],
              ["Can I upgrade or downgrade?", "Yes, you can change your plan at any time. Changes take effect at the next billing cycle."],
              ["Do you charge commission?", "Yes — 1–2% on property sales and 10% of first month rent on rentals. This is charged only on successful deals."],
              ["What is a featured listing?", "Featured listings appear at the top of search results and on the homepage, getting 5x more visibility."],
            ].map(([q, a]) => (
              <div key={q as string} className="card p-5">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-gray-900 mb-1">{q}</p>
                    <p className="text-gray-500 text-sm">{a}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
