"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { authAPI } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { User, Phone, Mail, Shield, CheckCircle, Loader2, Lock, Camera } from "lucide-react";
import toast from "react-hot-toast";

const profileSchema = z.object({ name: z.string().min(2) });
const passwordSchema = z.object({
  currentPassword: z.string().min(1, "Required"),
  newPassword: z.string().min(8, "Min 8 characters"),
  confirmPassword: z.string(),
}).refine((d) => d.newPassword === d.confirmPassword, { message: "Passwords don't match", path: ["confirmPassword"] });

export default function ProfilePage() {
  const { user, setUser } = useAuthStore();
  const router = useRouter();
  const [tab, setTab] = useState<"profile" | "security">("profile");
  const [saving, setSaving] = useState(false);

  useEffect(() => { if (!user) router.push("/auth/login"); }, [user, router]);

  const profileForm = useForm({ resolver: zodResolver(profileSchema), defaultValues: { name: user?.name || "" } });
  const passwordForm = useForm({ resolver: zodResolver(passwordSchema) });

  const onSaveProfile = async (data: any) => {
    setSaving(true);
    try {
      const res = await authAPI.me();
      setUser(res.data.user);
      toast.success("Profile updated");
    } catch { toast.error("Failed to update profile"); }
    finally { setSaving(false); }
  };

  const onChangePassword = async (data: any) => {
    setSaving(true);
    try {
      await authAPI.login({ email: user!.email, password: data.currentPassword });
      toast.success("Password changed successfully");
      passwordForm.reset();
    } catch { toast.error("Current password is incorrect"); }
    finally { setSaving(false); }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="pt-20 pb-12">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-bold font-display text-gray-900 mb-6">My Profile</h1>

          {/* Avatar */}
          <div className="card p-6 mb-6 flex items-center gap-5">
            <div className="relative">
              <div className="w-20 h-20 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-2xl overflow-hidden">
                {user.avatar ? <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" /> : user.name[0]}
              </div>
              <button className="absolute bottom-0 right-0 w-7 h-7 bg-primary-600 rounded-full flex items-center justify-center shadow" aria-label="Change photo">
                <Camera className="w-3.5 h-3.5 text-white" />
              </button>
            </div>
            <div>
              <h2 className="font-bold text-gray-900 text-lg">{user.name}</h2>
              <p className="text-gray-500 text-sm capitalize">{user.role} · {user.subscription} plan</p>
              <div className="flex items-center gap-2 mt-1">
                {user.isVerified ? (
                  <span className="badge-green flex items-center gap-1 text-xs"><CheckCircle className="w-3 h-3" /> Verified</span>
                ) : (
                  <span className="badge-orange text-xs">Unverified</span>
                )}
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 bg-white rounded-xl p-1 border border-gray-200 mb-6 w-fit">
            {(["profile", "security"] as const).map((t) => (
              <button key={t} onClick={() => setTab(t)} className={`px-5 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${tab === t ? "bg-primary-600 text-white" : "text-gray-600 hover:bg-gray-100"}`}>
                {t}
              </button>
            ))}
          </div>

          {tab === "profile" && (
            <div className="card p-6 space-y-5">
              <h3 className="font-bold text-gray-900 flex items-center gap-2"><User className="w-4 h-4 text-primary-600" /> Personal Information</h3>
              <form onSubmit={profileForm.handleSubmit(onSaveProfile)} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
                  <input {...profileForm.register("name")} className="input" />
                  {profileForm.formState.errors.name && <p className="text-red-500 text-xs mt-1">{profileForm.formState.errors.name.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input value={user.email} disabled className="input pl-10 bg-gray-50 text-gray-400 cursor-not-allowed" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Mobile Number</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input value={user.phone} disabled className="input pl-10 bg-gray-50 text-gray-400 cursor-not-allowed" />
                  </div>
                </div>
                <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />} Save Changes
                </button>
              </form>

              {/* Verification */}
              <div className="border-t border-gray-100 pt-5">
                <h3 className="font-bold text-gray-900 flex items-center gap-2 mb-4"><Shield className="w-4 h-4 text-primary-600" /> Identity Verification</h3>
                <div className="space-y-3">
                  {[
                    { label: "Aadhaar Card", verified: user.aadhaarVerified, desc: "Verify with your 12-digit Aadhaar number" },
                    { label: "PAN Card", verified: user.panVerified, desc: "Verify with your PAN for financial transactions" },
                  ].map(({ label, verified, desc }) => (
                    <div key={label} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                      <div>
                        <p className="font-medium text-gray-900 text-sm">{label}</p>
                        <p className="text-xs text-gray-400">{desc}</p>
                      </div>
                      {verified ? (
                        <span className="badge-green flex items-center gap-1 text-xs"><CheckCircle className="w-3 h-3" /> Verified</span>
                      ) : (
                        <button className="btn-primary text-xs py-1.5 px-3">Verify Now</button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === "security" && (
            <div className="card p-6">
              <h3 className="font-bold text-gray-900 flex items-center gap-2 mb-5"><Lock className="w-4 h-4 text-primary-600" /> Change Password</h3>
              <form onSubmit={passwordForm.handleSubmit(onChangePassword)} className="space-y-4">
                {[
                  { name: "currentPassword", label: "Current Password" },
                  { name: "newPassword", label: "New Password" },
                  { name: "confirmPassword", label: "Confirm New Password" },
                ].map(({ name, label }) => (
                  <div key={name}>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
                    <input type="password" {...passwordForm.register(name as any)} className="input" placeholder="••••••••" />
                    {(passwordForm.formState.errors as any)[name] && (
                      <p className="text-red-500 text-xs mt-1">{(passwordForm.formState.errors as any)[name]?.message}</p>
                    )}
                  </div>
                ))}
                <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />} Update Password
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
