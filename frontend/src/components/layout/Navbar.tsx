"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { cn } from "@/lib/utils";
import {
  Home, Search, Bell, MessageSquare, Heart, User, LogOut,
  Menu, X, ChevronDown, Building2, Plus, LayoutDashboard,
  Shield, Wallet
} from "lucide-react";

export default function Navbar() {
  const { user, logout } = useAuthStore();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  return (
    <nav className={cn(
      "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
      scrolled ? "bg-white shadow-md" : "bg-white/95 backdrop-blur-sm"
    )}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold font-display text-gray-900">
              Prop<span className="text-primary-600">Bazaar</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            <NavLink href="/properties?listingType=buy">Buy</NavLink>
            <NavLink href="/properties?listingType=rent">Rent</NavLink>
            <NavLink href="/properties?listingType=lease">Lease</NavLink>
            <NavLink href="/new-projects">New Projects</NavLink>
            <NavLink href="/services">Services</NavLink>
          </div>

          {/* Right Actions */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <>
                <Link href="/post-property" className="btn-accent text-sm flex items-center gap-1.5">
                  <Plus className="w-4 h-4" /> Post Property
                </Link>
                <Link href="/messages" className="p-2 text-gray-500 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors relative">
                  <MessageSquare className="w-5 h-5" />
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
                </Link>
                <Link href="/favorites" className="p-2 text-gray-500 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors">
                  <Heart className="w-5 h-5" />
                </Link>
                {/* Profile Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setProfileOpen(!profileOpen)}
                    className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-gray-100 transition-colors"
                  >
                    <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center overflow-hidden">
                      {user.avatar ? (
                        <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-primary-700 font-semibold text-sm">{user.name[0]}</span>
                      )}
                    </div>
                    <ChevronDown className="w-4 h-4 text-gray-500" />
                  </button>
                  {profileOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 animate-fade-in">
                      <div className="px-4 py-2 border-b border-gray-100">
                        <p className="font-semibold text-gray-900 text-sm">{user.name}</p>
                        <p className="text-xs text-gray-500">{user.email}</p>
                        {user.isVerified && (
                          <span className="badge-green mt-1">✓ Verified</span>
                        )}
                      </div>
                      <DropdownItem href="/dashboard" icon={<LayoutDashboard className="w-4 h-4" />} label="Dashboard" />
                      <DropdownItem href="/my-properties" icon={<Building2 className="w-4 h-4" />} label="My Properties" />
                      <DropdownItem href="/my-leads" icon={<User className="w-4 h-4" />} label="My Leads" />
                      <DropdownItem href="/wallet" icon={<Wallet className="w-4 h-4" />} label="Wallet & Payments" />
                      {user.role === "admin" && (
                        <DropdownItem href="/admin" icon={<Shield className="w-4 h-4" />} label="Admin Panel" />
                      )}
                      <div className="border-t border-gray-100 mt-1 pt-1">
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <LogOut className="w-4 h-4" /> Logout
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link href="/auth/login" className="btn-secondary text-sm">Login</Link>
                <Link href="/auth/register" className="btn-primary text-sm">Register Free</Link>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            className="md:hidden p-2 rounded-lg hover:bg-gray-100"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 px-4 py-4 space-y-2 animate-slide-up">
          {["Buy", "Rent", "Lease", "New Projects", "Services"].map((item) => (
            <Link
              key={item}
              href={`/properties?listingType=${item.toLowerCase()}`}
              className="block py-2 text-gray-700 font-medium hover:text-primary-600"
              onClick={() => setMobileOpen(false)}
            >
              {item}
            </Link>
          ))}
          <div className="pt-2 border-t border-gray-100 flex flex-col gap-2">
            {user ? (
              <>
                <Link href="/post-property" className="btn-accent text-sm text-center">+ Post Property</Link>
                <Link href="/dashboard" className="btn-secondary text-sm text-center">Dashboard</Link>
              </>
            ) : (
              <>
                <Link href="/auth/login" className="btn-secondary text-sm text-center">Login</Link>
                <Link href="/auth/register" className="btn-primary text-sm text-center">Register Free</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="px-3 py-2 text-sm font-medium text-gray-600 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors">
      {children}
    </Link>
  );
}

function DropdownItem({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) {
  return (
    <Link href={href} className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
      <span className="text-gray-400">{icon}</span> {label}
    </Link>
  );
}
