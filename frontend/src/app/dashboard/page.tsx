"use client";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import { useAuthStore } from "@/store/authStore";
import { propertyAPI, leadAPI, paymentAPI } from "@/lib/api";
import { Building2, Users, TrendingUp, Eye, Plus, ArrowRight, MessageSquare, Heart, IndianRupee, Bell, CheckCircle, Clock } from "lucide-react";
import { formatPrice, timeAgo } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function DashboardPage() {
  const { user } = useAuthStore();
  const router = useRouter();

  useEffect(() => { if (!user) router.push("/auth/login"); }, [user, router]);

  const { data: myProperties } = useQuery({
    queryKey: ["my-properties"],
    queryFn: () => propertyAPI.myProperties().then((r) => r.data.data),
    enabled: !!user,
  });

  const { data: myLeads } = useQuery({
    queryKey: ["my-leads"],
    queryFn: () => leadAPI.myLeads().then((r) => r.data.data),
    enabled: !!user,
  });

  const { data: ownerLeads } = useQuery({
    queryKey: ["owner-leads"],
    queryFn: () => leadAPI.ownerLeads().then((r) => r.data.data),
    enabled: !!user && (user.role === "owner" || user.role === "broker"),
  });

  const { data: transactions } = useQuery({
    queryKey: ["transactions"],
    queryFn: () => paymentAPI.history().then((r) => r.data.data),
    enabled: !!user,
  });

  if (!user) return null;

  const totalViews = myProperties?.reduce((sum: number, p: any) => sum + p.views, 0) || 0;
  const totalLeads = ownerLeads?.length || 0;
  const totalRevenue = transactions?.filter((t: any) => t.status === "completed").reduce((sum: number, t: any) => sum + t.amount, 0) || 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="pt-20 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold font-display text-gray-900">Welcome back, {user.name.split(" ")[0]} 👋</h1>
              <p className="text-gray-500 text-sm mt-1">Here's what's happening with your account</p>
            </div>
            <Link href="/post-property" className="btn-primary flex items-center gap-2">
              <Plus className="w-4 h-4" /> Post Property
            </Link>
          </div>

          {/* Verification Banner */}
          {!user.isVerified && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Bell className="w-5 h-5 text-amber-600" />
                <div>
                  <p className="font-semibold text-amber-800 text-sm">Complete your verification</p>
                  <p className="text-amber-600 text-xs">Verified accounts get 3x more leads</p>
                </div>
              </div>
              <Link href="/profile/verify" className="text-sm font-semibold text-amber-700 hover:underline">Verify Now →</Link>
            </div>
          )}

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              { icon: Building2, label: "My Properties", value: myProperties?.length || 0, color: "text-blue-600", bg: "bg-blue-50", href: "/my-properties" },
              { icon: Eye, label: "Total Views", value: totalViews.toLocaleString("en-IN"), color: "text-green-600", bg: "bg-green-50", href: "/my-properties" },
              { icon: Users, label: "Total Leads", value: totalLeads, color: "text-orange-600", bg: "bg-orange-50", href: "/my-leads" },
              { icon: IndianRupee, label: "Revenue", value: formatPrice(totalRevenue), color: "text-purple-600", bg: "bg-purple-50", href: "/wallet" },
            ].map(({ icon: Icon, label, value, color, bg, href }) => (
              <Link key={label} href={href} className="card p-5 hover:scale-105 transition-transform">
                <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center mb-3`}>
                  <Icon className={`w-5 h-5 ${color}`} />
                </div>
                <p className={`text-2xl font-bold font-display ${color}`}>{value}</p>
                <p className="text-gray-500 text-xs mt-1">{label}</p>
              </Link>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* My Properties */}
            <div className="lg:col-span-2 card p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-gray-900">My Properties</h2>
                <Link href="/my-properties" className="text-sm text-primary-600 hover:underline flex items-center gap-1">
                  View All <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
              {!myProperties?.length ? (
                <div className="text-center py-10">
                  <Building2 className="w-12 h-12 text-gray-200 mx-auto mb-3" />
                  <p className="text-gray-500 text-sm">No properties listed yet</p>
                  <Link href="/post-property" className="btn-primary text-sm mt-3 inline-block">Post Your First Property</Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {myProperties.slice(0, 5).map((property: any) => (
                    <div key={property.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                      <div className="w-14 h-14 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                        {property.images?.[0] ? (
                          <img src={property.images[0]} alt={property.title} className="w-full h-full object-cover" />
                        ) : (
                          <Building2 className="w-6 h-6 text-gray-300 m-auto mt-4" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-900 text-sm line-clamp-1">{property.title}</p>
                        <p className="text-xs text-gray-500">{property.locality}, {property.city}</p>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-xs font-semibold text-primary-600">{formatPrice(property.price)}</span>
                          <span className="flex items-center gap-1 text-xs text-gray-400"><Eye className="w-3 h-3" />{property.views}</span>
                        </div>
                      </div>
                      <div className="flex-shrink-0">
                        <span className={`badge text-xs ${property.status === "active" ? "badge-green" : property.status === "pending" ? "badge-orange" : "badge-red"}`}>
                          {property.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Leads */}
            <div className="card p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-gray-900">Recent Leads</h2>
                <Link href="/my-leads" className="text-sm text-primary-600 hover:underline">View All</Link>
              </div>
              {!ownerLeads?.length ? (
                <div className="text-center py-10">
                  <MessageSquare className="w-12 h-12 text-gray-200 mx-auto mb-3" />
                  <p className="text-gray-500 text-sm">No leads yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {ownerLeads.slice(0, 6).map((lead: any) => (
                    <div key={lead.id} className="flex items-start gap-3 p-3 rounded-xl hover:bg-gray-50">
                      <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-xs flex-shrink-0">
                        {lead.buyer?.name?.[0] || "B"}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-900 text-xs">{lead.buyer?.name}</p>
                        <p className="text-xs text-gray-500 line-clamp-1">{lead.message}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{timeAgo(lead.createdAt)}</p>
                      </div>
                      <span className={`badge text-xs flex-shrink-0 ${lead.status === "new" ? "badge-blue" : lead.status === "closed" ? "badge-green" : "badge-orange"}`}>
                        {lead.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
            {[
              { icon: Plus, label: "Post Property", href: "/post-property", color: "bg-primary-600 text-white" },
              { icon: MessageSquare, label: "Messages", href: "/messages", color: "bg-green-600 text-white" },
              { icon: Heart, label: "Favorites", href: "/favorites", color: "bg-pink-600 text-white" },
              { icon: IndianRupee, label: "Upgrade Plan", href: "/pricing", color: "bg-orange-600 text-white" },
            ].map(({ icon: Icon, label, href, color }) => (
              <Link key={label} href={href} className={`card p-4 flex flex-col items-center gap-2 hover:scale-105 transition-transform ${color}`}>
                <Icon className="w-6 h-6" />
                <span className="text-sm font-semibold">{label}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
