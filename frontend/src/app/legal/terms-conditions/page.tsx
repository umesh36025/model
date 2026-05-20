import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Link from "next/link";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="pt-20 pb-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="card p-8">
            <p className="text-sm text-gray-400 mb-2">Last updated: January 1, 2024</p>
            <h1 className="text-3xl font-bold font-display text-gray-900 mb-6">Terms & Conditions</h1>

            {[
              ["1. Acceptance of Terms", "By accessing or using PropBazaar, you agree to be bound by these Terms and Conditions. If you do not agree, please do not use our platform."],
              ["2. Platform Role", "PropBazaar is a marketplace platform that connects property owners, buyers, tenants, and brokers. We do not own any properties listed on the platform and are not a party to any transaction between users."],
              ["3. User Accounts", "You must provide accurate information when creating an account. You are responsible for maintaining the confidentiality of your account credentials. PropBazaar reserves the right to suspend accounts that violate these terms."],
              ["4. Property Listings", "Property owners are responsible for the accuracy of their listings. PropBazaar reserves the right to remove listings that are fraudulent, misleading, or violate our policies. All listings are subject to review and approval."],
              ["5. Commission & Fees", "PropBazaar charges a commission on successful deals (1–2% for sales, 10% of first month rent for rentals). Subscription fees are non-refundable once the subscription period begins. Featured listing fees are non-refundable."],
              ["6. RERA Compliance", "Builders and developers must provide valid RERA registration numbers for their projects. PropBazaar is not responsible for verifying RERA compliance but will remove listings reported as non-compliant."],
              ["7. Prohibited Activities", "Users may not post false or misleading listings, engage in fraudulent transactions, harass other users, or use the platform for any illegal purpose. Violations may result in permanent account suspension."],
              ["8. Limitation of Liability", "PropBazaar is not liable for any losses arising from transactions between users, inaccurate property information, or technical issues. Our maximum liability is limited to the fees paid to us in the last 3 months."],
              ["9. Governing Law", "These terms are governed by the laws of India. Any disputes shall be subject to the exclusive jurisdiction of courts in Mumbai, Maharashtra."],
              ["10. Changes to Terms", "PropBazaar reserves the right to modify these terms at any time. Continued use of the platform after changes constitutes acceptance of the new terms."],
            ].map(([title, content]) => (
              <div key={title as string} className="mb-6">
                <h2 className="font-bold text-gray-900 mb-2">{title}</h2>
                <p className="text-gray-600 text-sm leading-relaxed">{content}</p>
              </div>
            ))}

            <div className="border-t border-gray-100 pt-6 mt-6">
              <p className="text-sm text-gray-500">
                For questions about these terms, contact us at{" "}
                <a href="mailto:legal@propbazaar.in" className="text-primary-600 hover:underline">legal@propbazaar.in</a>
              </p>
              <Link href="/legal" className="text-sm text-primary-600 hover:underline mt-2 block">← Back to Legal</Link>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
