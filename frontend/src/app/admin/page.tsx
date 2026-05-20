"use client";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Navbar from "@/components/layout/Navbar";
import { adminAPI } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import {
  Building2, Users, TrendingUp, IndianRupee, CheckCircle, XCircle,
  Eye, Shield, Loader2, BarChart3, Clock
} from "lucide-react";
import { formatPrice, timeAgo } from "@/lib/utils";
import toast from "react-hot-toast";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const COLORS = ["#3b82f6", "#22c55e", "#f97316", "#a855f7", "#ef4444", "#06b6d4"];

export default function AdminPage() {
  const { user } = useAuthStore();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<"overview" | "properties" | "users" | "transactions">("overview");

  useEffect(() => {
    if (!user) router.push("/auth/login");
    else if (user.role !== "admin") router.push("/dashboard");
  }, [user, router]);

  const { data: analytics, isLoading: analyticsLoading } = useQuery({
    queryKey: ["admin-analytics"],
    queryFn: () => adminAPI.analytics().then((r) => r.data.data),
    enabled: user?.role === "admin",
  });

  const { data: pendingProperties, isLoading: propertiesLoading } = useQuery({
    queryKey: ["admin-properties", "pending"],
    queryFn: () => adminAPI.properties({ status: "pending" }).then((r) => r.data),
    enabled: user?.role === "admin" && activeTab === "properties",
  });

  const { data: usersData } = useQuery({
    queryKey: ["admin-users"],
    queryFn: () => adminAPI.users().then((r) => r.data),
    enabled: user?.role === "admin" && activeTab === "users",
  });

  const approveMutation = useMutation({
    mutationFn: (id: string) => adminAPI.approveProperty(id),
    onSuccess: () => { toast.success("Property approved!"); queryClient.invalidateQueries({ queryKey: ["admin-properties"] }); },
    onError: () => toast.error("Failed to approve"),
  });

  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => adminAPI.rejectProperty(id, reason),
    onSuccess: () => { toast.success("Property rejected"); queryClient.invalidateQueries({ queryKey: ["admin-properties"] }); },
    onError: () => toast.error("Failed to reject"),
  });

  if (!user || user.role !== "admin") return null;

  const tabs = [
    { id: "overview", label: "Overview", icon: BarChart3 },
    { id: "properties", label: "Properties", icon: Building2 },
    { id: "users", label: "Users", icon: Users },
    { id: "transactions", label: "Transactions", icon: IndianRupee },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="pt-20 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-6">
            <Shield className="w-6 h-6 text-primary-600" />
            <h1 className="text-2xl font-bold font-display text-gray-900">Admin Dashboard</h1>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 bg-white rounded-xl p-1 border border-gray-200 mb-6 w-fit">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id as any)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === id ? "bg-primary-600 text-white" : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                <Icon className="w-4 h-4" /> {label}
              </button>
            ))}
          </div>

          {/* Overview Tab */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              {analyticsLoading ? (
                <div className="flex items-center justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary-600" /></div>
              ) : analytics ? (
                <>
                  {/* Stats */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                      { icon: Building2, label: "Total Properties", value: analytics.totalProperties?.toLocaleString("en-IN"), color: "text-blue-600", bg: "bg-blue-50" },
                      { icon: Users, label: "Total Users", value: analytics.totalUsers?.toLocaleString("en-IN"), color: "text-green-600", bg: "bg-green-50" },
                      { icon: TrendingUp, label: "Total Leads", value: analytics.totalLeads?.toLocaleString("en-IN"), color: "text-orange-600", bg: "bg-orange-50" },
                      { icon: IndianRupee, label: "Total Revenue", value: formatPrice(analytics.totalRevenue || 0), color: "text-purple-600", bg: "bg-purple-50" },
                    ].map(({ icon: Icon, label, value, color, bg }) => (
                      <div key={label} className="card p-5">
                        <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center mb-3`}>
                          <Icon className={`w-5 h-5 ${color}`} />
                        </div>
                        <p className={`text-2xl font-bold font-display ${color}`}>{value}</p>
                        <p className="text-gray-500 text-xs mt-1">{label}</p>
                      </div>
                    ))}
                  </div>

                  {/* Charts */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="card p-5">
                      <h3 className="font-bold text-gray-900 mb-4">Properties by Type</h3>
                      <ResponsiveContainer width="100%" height={200}>
                        <PieChart>
                          <Pie data={analytics.propertyByType || []} dataKey="count" nameKey="type" cx="50%" cy="50%" outerRadius={80} label={({ type, percent }) => `${type} ${(percent * 100).toFixed(0)}%`}>
                            {(analytics.propertyByType || []).map((_: any, i: number) => (
                              <Cell key={i} fill={COLORS[i % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="card p-5">
                      <h3 className="font-bold text-gray-900 mb-4">Top Cities</h3>
                      <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={analytics.topCities || []}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                          <XAxis dataKey="city" tick={{ fontSize: 11 }} />
                          <YAxis tick={{ fontSize: 11 }} />
                          <Tooltip />
                          <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </>
              ) : null}
            </div>
          )}

          {/* Properties Tab */}
          {activeTab === "properties" && (
            <div className="card overflow-hidden">
              <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                <h3 className="font-bold text-gray-900">Pending Approval</h3>
                <span className="badge-orange">{pendingProperties?.total || 0} pending</span>
              </div>
              {propertiesLoading ? (
                <div className="flex items-center justify-center py-10"><Loader2 className="w-6 h-6 animate-spin text-primary-600" /></div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {pendingProperties?.data?.map((property: any) => (
                    <div key={property.id} className="p-4 flex items-start gap-4">
                      <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                        {property.images?.[0] && <img src={property.images[0]} alt="" className="w-full h-full object-cover" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-900 text-sm">{property.title}</p>
                        <p className="text-xs text-gray-500">{property.locality}, {property.city} · {formatPrice(property.price)}</p>
                        <p className="text-xs text-gray-400 mt-0.5">By {property.owner?.name} · {timeAgo(property.createdAt)}</p>
                      </div>
                      <div className="flex gap-2 flex-shrink-0">
                        <button
                          onClick={() => approveMutation.mutate(property.id)}
                          disabled={approveMutation.isPending}
                          className="flex items-center gap-1 bg-green-50 text-green-700 hover:bg-green-100 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
                        >
                          <CheckCircle className="w-3.5 h-3.5" /> Approve
                        </button>
                        <button
                          onClick={() => rejectMutation.mutate({ id: property.id, reason: "Does not meet listing standards" })}
                          disabled={rejectMutation.isPending}
                          className="flex items-center gap-1 bg-red-50 text-red-700 hover:bg-red-100 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Reject
                        </button>
                      </div>
                    </div>
                  ))}
                  {!pendingProperties?.data?.length && (
                    <div className="text-center py-10 text-gray-400">
                      <CheckCircle className="w-10 h-10 mx-auto mb-2 text-green-300" />
                      <p className="text-sm">All caught up! No pending properties.</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Users Tab */}
          {activeTab === "users" && (
            <div className="card overflow-hidden">
              <div className="p-4 border-b border-gray-100">
                <h3 className="font-bold text-gray-900">All Users ({usersData?.total || 0})</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      {["Name", "Email", "Phone", "Role", "Verified", "Subscription", "Joined"].map((h) => (
                        <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {usersData?.data?.map((u: any) => (
                      <tr key={u.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 font-medium text-gray-900">{u.name}</td>
                        <td className="px-4 py-3 text-gray-500">{u.email}</td>
                        <td className="px-4 py-3 text-gray-500">{u.phone}</td>
                        <td className="px-4 py-3"><span className="badge-blue capitalize">{u.role}</span></td>
                        <td className="px-4 py-3">{u.isVerified ? <CheckCircle className="w-4 h-4 text-green-500" /> : <Clock className="w-4 h-4 text-gray-300" />}</td>
                        <td className="px-4 py-3"><span className="badge-purple capitalize">{u.subscription}</span></td>
                        <td className="px-4 py-3 text-gray-400 text-xs">{timeAgo(u.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
