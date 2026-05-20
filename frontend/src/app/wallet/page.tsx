"use client";
import { useQuery } from "@tanstack/react-query";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { paymentAPI } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { IndianRupee, TrendingUp, CreditCard, CheckCircle, Clock, XCircle, Loader2, ArrowUpRight } from "lucide-react";
import { formatPrice, timeAgo, cn } from "@/lib/utils";
import Link from "next/link";

const typeColors: Record<string, string> = {
  commission: "badge-green", subscription: "badge-blue",
  featured: "badge-orange", lead: "badge-purple", service: "badge-blue",
};
const statusIcons: Record<string, any> = {
  completed: CheckCircle, pending: Clock, failed: XCircle, refunded: Clock,
};
const statusColors: Record<string, string> = {
  completed: "text-green-600", pending: "text-orange-500", failed: "text-red-500", refunded: "text-gray-400",
};

export default function WalletPage() {
  const { user } = useAuthStore();
  const router = useRouter();

  useEffect(() => { if (!user) router.push("/auth/login"); }, [user, router]);

  const { data: transactions, isLoading } = useQuery({
    queryKey: ["transactions"],
    queryFn: () => paymentAPI.history().then((r) => r.data.data),
    enabled: !!user,
  });

  if (!user) return null;

  const completed = transactions?.filter((t: any) => t.status === "completed") || [];
  const totalEarned = completed.reduce((sum: number, t: any) => sum + t.amount, 0);
  const thisMonth = completed.filter((t: any) => new Date(t.createdAt).getMonth() === new Date().getMonth())
    .reduce((sum: number, t: any) => sum + t.amount, 0);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="pt-20 pb-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-8">
            <IndianRupee className="w-6 h-6 text-primary-600" />
            <h1 className="text-2xl font-bold font-display text-gray-900">Wallet & Payments</h1>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <div className="card p-5 bg-gradient-to-br from-primary-600 to-primary-700 text-white">
              <p className="text-primary-200 text-sm mb-1">Total Earned</p>
              <p className="text-3xl font-bold font-display">{formatPrice(totalEarned)}</p>
              <p className="text-primary-200 text-xs mt-1">{completed.length} completed transactions</p>
            </div>
            <div className="card p-5">
              <p className="text-gray-500 text-sm mb-1">This Month</p>
              <p className="text-2xl font-bold font-display text-green-600">{formatPrice(thisMonth)}</p>
              <p className="text-gray-400 text-xs mt-1 flex items-center gap-1">
                <TrendingUp className="w-3 h-3" /> Monthly earnings
              </p>
            </div>
            <div className="card p-5">
              <p className="text-gray-500 text-sm mb-1">Current Plan</p>
              <p className="text-2xl font-bold font-display text-primary-600 capitalize">{user.subscription}</p>
              <Link href="/pricing" className="text-xs text-primary-600 hover:underline mt-1 flex items-center gap-1">
                Upgrade plan <ArrowUpRight className="w-3 h-3" />
              </Link>
            </div>
          </div>

          {/* Subscription info */}
          {user.subscriptionExpiry && (
            <div className="card p-4 mb-6 flex items-center justify-between bg-blue-50 border border-blue-100">
              <div className="flex items-center gap-3">
                <CreditCard className="w-5 h-5 text-blue-600" />
                <div>
                  <p className="font-semibold text-blue-900 text-sm capitalize">{user.subscription} Plan Active</p>
                  <p className="text-blue-600 text-xs">
                    Expires {new Date(user.subscriptionExpiry).toLocaleDateString("en-IN", { dateStyle: "medium" })}
                  </p>
                </div>
              </div>
              <Link href="/pricing" className="btn-primary text-sm py-1.5">Renew</Link>
            </div>
          )}

          {/* Transaction history */}
          <div className="card overflow-hidden">
            <div className="p-4 border-b border-gray-100">
              <h2 className="font-bold text-gray-900">Transaction History</h2>
            </div>
            {isLoading ? (
              <div className="flex items-center justify-center py-10">
                <Loader2 className="w-6 h-6 animate-spin text-primary-600" />
              </div>
            ) : !transactions?.length ? (
              <div className="text-center py-12">
                <IndianRupee className="w-12 h-12 text-gray-200 mx-auto mb-3" />
                <p className="text-gray-500 text-sm">No transactions yet</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {transactions.map((tx: any) => {
                  const StatusIcon = statusIcons[tx.status] || Clock;
                  return (
                    <div key={tx.id} className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors">
                      <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0">
                        <IndianRupee className="w-5 h-5 text-gray-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 text-sm">{tx.description}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className={cn("badge capitalize text-xs", typeColors[tx.type] || "badge-blue")}>{tx.type}</span>
                          {tx.property && <span className="text-xs text-gray-400 line-clamp-1">{tx.property.title}</span>}
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="font-bold text-gray-900">{formatPrice(tx.amount)}</p>
                        <div className={cn("flex items-center gap-1 text-xs justify-end", statusColors[tx.status])}>
                          <StatusIcon className="w-3 h-3" />
                          <span className="capitalize">{tx.status}</span>
                        </div>
                        <p className="text-xs text-gray-400 mt-0.5">{timeAgo(tx.createdAt)}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
