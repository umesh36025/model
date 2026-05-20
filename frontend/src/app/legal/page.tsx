import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Link from "next/link";
import { FileText, Shield, RefreshCw, Cookie } from "lucide-react";

const docs = [
  { icon: FileText, title: "Terms & Conditions", href: "/legal/terms-conditions", desc: "Rules and guidelines for using PropBazaar" },
  { icon: Shield, title: "Privacy Policy", href: "/legal/privacy-policy", desc: "How we collect, use, and protect your data" },
  { icon: RefreshCw, title: "Refund Policy", href: "/legal/refund-policy", desc: "Our refund and cancellation terms" },
  { icon: Cookie, title: "Cookie Policy", href: "/legal/cookie-policy", desc: "How we use cookies on our platform" },
];

export default function LegalPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="pt-20 pb-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold font-display text-gray-900 mb-2">Legal</h1>
          <p className="text-gray-500 mb-8">Our policies and terms governing the use of PropBazaar</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {docs.map(({ icon: Icon, title, href, desc }) => (
              <Link key={title} href={href} className="card p-6 flex items-start gap-4 hover:border-primary-200 border border-transparent transition-all group">
                <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                  <Icon className="w-5 h-5 text-primary-600" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 group-hover:text-primary-600 transition-colors">{title}</h3>
                  <p className="text-gray-500 text-sm mt-1">{desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
