'use client'

import React, { useState, useRef, useEffect } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  Menu,
  X,
  PlusCircle,
  User,
  LayoutDashboard,
  Building,
  Heart,
  MessageSquare,
  LogOut,
  Shield,
  ChevronDown,
  PhoneCall,
  Search,
  Sparkles,
  MapPin,
  CheckCircle2,
  ClipboardCheck,
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuthStore } from '@/store/auth'
import NotificationBell from '@/components/ui/NotificationBell'

type EffectiveRole = 'guest' | 'buyer' | 'seller' | 'admin'

export const Header: React.FC = () => {
  const navigate = useNavigate()
  const { user, isAuthenticated, logout } = useAuthStore()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [buyDropdownOpen, setBuyDropdownOpen] = useState(false)
  const [citiesDropdownOpen, setCitiesDropdownOpen] = useState(false)

  const userMenuRef = useRef<HTMLDivElement>(null)
  const buyMenuRef = useRef<HTMLDivElement>(null)
  const citiesMenuRef = useRef<HTMLDivElement>(null)

  // Strict mutually exclusive role resolution
  const getEffectiveRole = (): EffectiveRole => {
    if (!isAuthenticated || !user) return 'guest'

    const rawRole = (user.role || '').trim().toLowerCase()
    if (rawRole === 'admin' || rawRole === 'super_admin') {
      return 'admin'
    }

    const sellerCategory = (user.seller_category || '').trim().toLowerCase()
    const hasValidSellerCategory =
      Boolean(sellerCategory) && !['none', 'na', 'n/a', 'buyer'].includes(sellerCategory)

    if (
      ['seller', 'owner', 'broker', 'agent', 'builder'].includes(rawRole) ||
      hasValidSellerCategory
    ) {
      return 'seller'
    }

    return 'buyer'
  }

  const currentRole = getEffectiveRole()
  const isAdmin = currentRole === 'admin'
  const isSeller = currentRole === 'seller'
  const isBuyer = currentRole === 'buyer'

  const getRoleBadgeLabel = () => {
    if (isAdmin) {
      return user?.role?.toLowerCase() === 'super_admin' ? 'Super Admin' : 'Admin'
    }
    if (isSeller) {
      return user?.seller_category || user?.role || 'Seller'
    }
    return 'Buyer'
  }

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false)
      }
      if (buyMenuRef.current && !buyMenuRef.current.contains(e.target as Node)) {
        setBuyDropdownOpen(false)
      }
      if (citiesMenuRef.current && !citiesMenuRef.current.contains(e.target as Node)) {
        setCitiesDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [mobileMenuOpen])

  const handleLogout = async () => {
    setUserMenuOpen(false)
    setMobileMenuOpen(false)
    await logout()
    navigate('/login')
  }

  const getInitials = (name?: string) => {
    if (!name) return 'U'
    const parts = name.trim().split(' ')
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase()
    }
    return name.slice(0, 2).toUpperCase()
  }

  const popularCities = [
    { name: 'Noida', state: 'Uttar Pradesh', tag: 'High Growth' },
    { name: 'Lucknow', state: 'Uttar Pradesh', tag: 'Fast Developing' },
    { name: 'Jaipur', state: 'Rajasthan', tag: 'Popular' },
    { name: 'Pune', state: 'Maharashtra', tag: 'IT Hub' },
    { name: 'Bangalore', state: 'Karnataka', tag: 'Tech Corridor' },
    { name: 'Hyderabad', state: 'Telangana', tag: 'Expressway' },
  ]

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-white shadow-sm border-b border-slate-100 transition-all">
        {/* ──────────────── Top Ticker / Trust Strip (Role-Aware) ──────────────── */}
        <div className="bg-[#0F172A] text-slate-300 text-[11px] sm:text-xs py-1.5 border-b border-slate-800">
          <div className="container-custom flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 overflow-hidden min-w-0">
              <div className="inline-flex items-center gap-1.5 font-semibold text-[#F47B20] shrink-0">
                <Sparkles className="w-3.5 h-3.5 text-[#F47B20] animate-pulse shrink-0" />
                <span className="truncate">
                  {isAdmin
                    ? 'SastaPlots Admin Moderation Console'
                    : isSeller
                      ? 'SastaPlots Seller Hub — List Plots Free'
                      : 'SastaPlots — Verified Land & Plot Portal'}
                </span>
              </div>

              <div className="hidden md:flex items-center gap-3 text-slate-400 truncate">
                {isAdmin ? (
                  <>
                    <span className="flex items-center gap-1 shrink-0 text-amber-300">
                      <Shield className="w-3 h-3" />
                      Review & Verify Property Submissions
                    </span>
                    <span>•</span>
                    <span className="truncate">KYC & Fraud Moderation Active</span>
                  </>
                ) : isSeller ? (
                  <>
                    <span className="flex items-center gap-1 shrink-0">
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      Zero Listing Fee for Owners & Brokers
                    </span>
                    <span>•</span>
                    <span className="truncate">Direct Verified Buyer Enquiries</span>
                  </>
                ) : (
                  <>
                    <span className="flex items-center gap-1 shrink-0">
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      100% Admin-Reviewed Plots
                    </span>
                    <span>•</span>
                    <span className="truncate">Direct Owner & Verified Broker Listings</span>
                    <span className="hidden xl:inline">•</span>
                    <span className="hidden xl:inline text-amber-300 font-medium shrink-0">
                      Zero Brokerage Options
                    </span>
                  </>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0 text-slate-300 font-medium">
              <a
                href="tel:+919876543210"
                className="flex items-center gap-1.5 hover:text-[#F47B20] transition-colors whitespace-nowrap"
              >
                <PhoneCall className="w-3 h-3 text-[#F47B20] shrink-0" />
                <span className="hidden sm:inline">Support: </span>+91 78702 31314
              </a>
            </div>
          </div>
        </div>

        {/* ──────────────── Main Navigation Bar ──────────────── */}
        <div className="container-custom flex h-16 sm:h-[72px] items-center justify-between gap-2 sm:gap-4">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <img
              src="/logo.png"
              alt="SastaPlots - Plots Made Simple"
              className="h-8 sm:h-10 w-auto object-contain transition-transform duration-200 group-hover:scale-105"
            />
            <div className="hidden 2xl:flex flex-col">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#F47B20] leading-none">
                India&apos;s Dedicated
              </span>
              <span className="text-xs font-semibold text-slate-500 leading-tight">
                Land & Plot Marketplace
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links (Role-Adapted) */}
          <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1.5">
            {/* Buy / Browse Plots Mega Dropdown */}
            <div className="relative" ref={buyMenuRef}>
              <button
                type="button"
                onClick={() => {
                  setBuyDropdownOpen(!buyDropdownOpen)
                  setCitiesDropdownOpen(false)
                }}
                className={`flex items-center gap-1 px-2.5 xl:px-3 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  buyDropdownOpen
                    ? 'text-[#F47B20] bg-orange-50'
                    : 'text-slate-700 hover:text-[#F47B20] hover:bg-slate-50'
                }`}
              >
                <span>{isSeller ? 'Browse Plots' : 'Buy Plots'}</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    buyDropdownOpen ? 'rotate-180 text-[#F47B20]' : 'text-slate-400'
                  }`}
                />
              </button>

              {buyDropdownOpen && (
                <div className="absolute left-0 mt-2 w-72 rounded-2xl bg-white shadow-2xl border border-slate-100 p-3 z-50">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-3 py-1 mb-1">
                    Explore Plot Types
                  </div>
                  <Link
                    to="/plots"
                    onClick={() => setBuyDropdownOpen(false)}
                    className="flex items-center justify-between p-2.5 rounded-xl hover:bg-orange-50 group transition-colors"
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-800 group-hover:text-[#F47B20]">
                        Residential Plots
                      </p>
                      <p className="text-xs text-slate-400">Gated, Villa & Colony Land</p>
                    </div>
                    <span className="text-[10px] font-bold bg-orange-100 text-[#F47B20] px-2 py-0.5 rounded-full">
                      Popular
                    </span>
                  </Link>

                  <Link
                    to="/agricultural-land"
                    onClick={() => setBuyDropdownOpen(false)}
                    className="flex items-center justify-between p-2.5 rounded-xl hover:bg-emerald-50 group transition-colors"
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-800 group-hover:text-emerald-600">
                        Agricultural Land
                      </p>
                      <p className="text-xs text-slate-400">Farmland, Agro & Orchards</p>
                    </div>
                    <span className="text-[10px] font-bold bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">
                      High ROI
                    </span>
                  </Link>

                  <Link
                    to="/commercial"
                    onClick={() => setBuyDropdownOpen(false)}
                    className="flex items-center justify-between p-2.5 rounded-xl hover:bg-blue-50 group transition-colors"
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-800 group-hover:text-blue-600">
                        Commercial Plots
                      </p>
                      <p className="text-xs text-slate-400">SCO, Showrooms & Warehousing</p>
                    </div>
                  </Link>

                  <div className="my-1.5 border-t border-slate-100" />
                  <Link
                    to="/search?is_verified=true"
                    onClick={() => setBuyDropdownOpen(false)}
                    className="flex items-center gap-2 p-2 rounded-xl text-xs font-bold text-emerald-700 bg-emerald-50/60 hover:bg-emerald-100/70 transition-colors"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>View All 100% Verified Plots</span>
                  </Link>
                </div>
              )}
            </div>

            {/* Role-Specific Primary Desktop Links */}
            {isAdmin && (
              <>
                <NavLink
                  to="/admin"
                  className={({ isActive }) =>
                    `flex items-center gap-1.5 px-2.5 xl:px-3 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors ${
                      isActive
                        ? 'text-amber-700 bg-amber-50'
                        : 'text-slate-700 hover:text-amber-700 hover:bg-amber-50/60'
                    }`
                  }
                >
                  <ClipboardCheck className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Verify Listings</span>
                </NavLink>

                <NavLink
                  to="/dashboard"
                  className={({ isActive }) =>
                    `px-2.5 xl:px-3 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors ${
                      isActive
                        ? 'text-[#F47B20] bg-orange-50'
                        : 'text-slate-700 hover:text-[#F47B20] hover:bg-slate-50'
                    }`
                  }
                >
                  My Dashboard
                </NavLink>
              </>
            )}

            {isSeller && (
              <>
                <NavLink
                  to="/dashboard/listings"
                  className={({ isActive }) =>
                    `px-2.5 xl:px-3 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors ${
                      isActive
                        ? 'text-[#F47B20] bg-orange-50'
                        : 'text-slate-700 hover:text-[#F47B20] hover:bg-slate-50'
                    }`
                  }
                >
                  My Listings
                </NavLink>

                <NavLink
                  to="/dashboard/enquiries"
                  className={({ isActive }) =>
                    `px-2.5 xl:px-3 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors ${
                      isActive
                        ? 'text-[#F47B20] bg-orange-50'
                        : 'text-slate-700 hover:text-[#F47B20] hover:bg-slate-50'
                    }`
                  }
                >
                  Buyer Leads
                </NavLink>
              </>
            )}

            {(isBuyer || currentRole === 'guest') && (
              <>
                <NavLink
                  to="/commercial"
                  className={({ isActive }) =>
                    `px-2.5 xl:px-3 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors ${
                      isActive
                        ? 'text-[#F47B20] bg-orange-50'
                        : 'text-slate-700 hover:text-[#F47B20] hover:bg-slate-50'
                    }`
                  }
                >
                  Commercial Land
                </NavLink>

                <NavLink
                  to="/agricultural-land"
                  className={({ isActive }) =>
                    `px-2.5 xl:px-3 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors ${
                      isActive
                        ? 'text-[#F47B20] bg-orange-50'
                        : 'text-slate-700 hover:text-[#F47B20] hover:bg-slate-50'
                    }`
                  }
                >
                  Agricultural
                </NavLink>
              </>
            )}

            {/* Top Cities Dropdown */}
            <div className="relative" ref={citiesMenuRef}>
              <button
                type="button"
                onClick={() => {
                  setCitiesDropdownOpen(!citiesDropdownOpen)
                  setBuyDropdownOpen(false)
                }}
                className={`flex items-center gap-1 px-2.5 xl:px-3 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  citiesDropdownOpen
                    ? 'text-[#F47B20] bg-orange-50'
                    : 'text-slate-700 hover:text-[#F47B20] hover:bg-slate-50'
                }`}
              >
                <MapPin className="w-3.5 h-3.5 text-[#F47B20] shrink-0" />
                <span>Top Cities</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    citiesDropdownOpen ? 'rotate-180 text-[#F47B20]' : 'text-slate-400'
                  }`}
                />
              </button>

              {citiesDropdownOpen && (
                <div className="absolute left-0 mt-2 w-64 rounded-2xl bg-white shadow-2xl border border-slate-100 p-2.5 z-50">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-3 py-1 mb-1">
                    High-Demand Plot Markets
                  </div>
                  {popularCities.map((city) => (
                    <Link
                      key={city.name}
                      to={`/search?q=${encodeURIComponent(city.name)}`}
                      onClick={() => setCitiesDropdownOpen(false)}
                      className="flex items-center justify-between p-2 rounded-xl hover:bg-orange-50 group transition-colors"
                    >
                      <div>
                        <p className="text-sm font-bold text-slate-800 group-hover:text-[#F47B20]">
                          {city.name}
                        </p>
                        <p className="text-xs text-slate-400">{city.state}</p>
                      </div>
                      <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                        {city.tag}
                      </span>
                    </Link>
                  ))}
                  <div className="mt-1.5 pt-1.5 border-t border-slate-100 text-center">
                    <Link
                      to="/locations"
                      onClick={() => setCitiesDropdownOpen(false)}
                      className="text-xs font-bold text-[#F47B20] hover:underline"
                    >
                      View All 48+ Cities →
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </nav>

          {/* Right CTA / Auth Area (Role-Adapted) */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* Quick Search Button */}
            <Link
              to="/search"
              aria-label="Search Properties"
              className="hidden sm:flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-xl text-slate-600 hover:text-[#F47B20] hover:bg-orange-50 transition-colors"
            >
              <Search className="w-5 h-5" />
            </Link>

            {/* Buyer Saved Plots Shortcut */}
            {isBuyer && (
              <Link
                to="/dashboard/favourites"
                aria-label="Saved Properties"
                title="Saved Properties"
                className="hidden sm:flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-xl text-slate-600 hover:text-[#F47B20] hover:bg-orange-50 transition-colors"
              >
                <Heart className="w-5 h-5" />
              </Link>
            )}

            {/* Admin Quick Console Button (Admin ONLY) OR Post Property CTA */}
            {isAdmin ? (
              <>
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold py-2 px-2.5 sm:px-3.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white shadow-sm transition-colors whitespace-nowrap shrink-0"
                >
                  <Shield className="w-4 h-4 shrink-0" />
                  <span>Admin Panel</span>
                </Link>
                <Link
                  to="/dashboard/add-property"
                  className="hidden xl:inline-flex items-center gap-1.5 text-xs font-bold py-2 px-3 rounded-xl border border-orange-200 text-[#F47B20] hover:bg-orange-50 transition-colors whitespace-nowrap shrink-0"
                >
                  <PlusCircle className="w-4 h-4 shrink-0" />
                  <span>Post Plot</span>
                </Link>
              </>
            ) : (
              <Link
                to={isAuthenticated ? '/dashboard/add-property' : '/post-property'}
                className="btn-primary text-xs sm:text-sm py-2 px-2.5 sm:px-4 shrink-0 shadow-sm inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <PlusCircle className="w-4 h-4 text-white shrink-0" />
                <span className="font-bold">
                  <span className="sm:hidden">Post</span>
                  <span className="hidden sm:inline">
                    {isBuyer ? 'List a Property' : 'Post Property'}
                  </span>
                </span>
                <span className="bg-white/25 text-[9px] sm:text-[10px] font-black uppercase px-1.5 py-0.5 rounded-full tracking-wider">
                  FREE
                </span>
              </Link>
            )}

            {/* Notifications if authenticated */}
            {isAuthenticated && <NotificationBell />}

            {/* User Account Button or Sign In Links */}
            {isAuthenticated && user ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  type="button"
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  aria-label="User account menu"
                  className="flex items-center gap-1.5 p-1 rounded-xl hover:bg-slate-100 transition-colors focus:outline-none cursor-pointer"
                >
                  {user.avatar_url ? (
                    <img
                      src={user.avatar_url}
                      alt={user.full_name}
                      className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl object-cover border border-slate-200"
                    />
                  ) : (
                    <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-orange-100 border border-orange-200 text-[#F47B20] font-bold text-xs flex items-center justify-center">
                      {getInitials(user.full_name)}
                    </div>
                  )}
                  <ChevronDown className="w-4 h-4 text-slate-400 hidden sm:block" />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white shadow-2xl border border-slate-100 p-2 z-50">
                    {/* User Identity & Role Badges */}
                    <div className="px-3 py-2.5 border-b border-slate-100 mb-1">
                      <p className="text-sm font-bold text-slate-900 truncate">
                        {user.full_name || 'My Account'}
                      </p>
                      <p className="text-xs text-slate-400 truncate">{user.email}</p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        <span
                          className={`inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                            isAdmin
                              ? 'bg-amber-100 text-amber-800'
                              : isSeller
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-orange-100 text-[#E96512]'
                          }`}
                        >
                          {getRoleBadgeLabel()}
                        </span>
                      </div>
                    </div>

                    {/* Admin-Only Top Shortcut */}
                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold text-amber-800 bg-amber-50 hover:bg-amber-100 transition-colors mb-1"
                      >
                        <Shield className="w-4 h-4 text-amber-600" />
                        <span>Admin Approval Panel</span>
                      </Link>
                    )}

                    <Link
                      to="/dashboard"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-orange-50 hover:text-[#F47B20] transition-colors"
                    >
                      <LayoutDashboard className="w-4 h-4 text-slate-400" />
                      <span>
                        {isAdmin
                          ? 'Platform Overview'
                          : isSeller
                            ? 'Seller Dashboard'
                            : 'Buyer Dashboard'}
                      </span>
                    </Link>

                    {/* Seller & Admin Property Management Links */}
                    {(isSeller || isAdmin) && (
                      <>
                        <Link
                          to="/dashboard/listings"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-orange-50 hover:text-[#F47B20] transition-colors"
                        >
                          <Building className="w-4 h-4 text-slate-400" />
                          <span>My Property Listings</span>
                        </Link>

                        <Link
                          to="/dashboard/add-property"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-[#F47B20] hover:bg-orange-50 transition-colors"
                        >
                          <PlusCircle className="w-4 h-4 text-[#F47B20]" />
                          <span>Post New Plot (FREE)</span>
                        </Link>
                      </>
                    )}

                    {/* Buyer & Seller Saved Plots */}
                    {!isAdmin && (
                      <Link
                        to="/dashboard/favourites"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-orange-50 hover:text-[#F47B20] transition-colors"
                      >
                        <Heart className="w-4 h-4 text-slate-400" />
                        <span>Saved Properties</span>
                      </Link>
                    )}

                    {/* Role-Labelled Enquiries */}
                    <Link
                      to="/dashboard/enquiries"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-orange-50 hover:text-[#F47B20] transition-colors"
                    >
                      <MessageSquare className="w-4 h-4 text-slate-400" />
                      <span>
                        {isSeller || isAdmin ? 'Buyer Enquiries & Leads' : 'My Sent Enquiries'}
                      </span>
                    </Link>

                    <Link
                      to="/dashboard/profile"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-orange-50 hover:text-[#F47B20] transition-colors"
                    >
                      <User className="w-4 h-4 text-slate-400" />
                      <span>
                        {isSeller ? 'Profile & KYC Verification' : 'Profile & Preferences'}
                      </span>
                    </Link>

                    {/* Buyer Conversion Prompt */}
                    {isBuyer && (
                      <>
                        <div className="my-1 border-t border-slate-100" />
                        <Link
                          to="/dashboard/add-property"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold text-[#F47B20] bg-orange-50/80 hover:bg-orange-100 transition-colors"
                        >
                          <PlusCircle className="w-4 h-4 text-[#F47B20]" />
                          <span>Have Land to Sell? List Free</span>
                        </Link>
                      </>
                    )}

                    <div className="my-1 border-t border-slate-100" />
                    <button
                      onClick={handleLogout}
                      className="w-full text-left flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4 text-red-500" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-1.5">
                <Link
                  to="/login"
                  className="px-3 py-2 text-sm font-bold text-slate-700 hover:text-[#F47B20] transition-colors whitespace-nowrap"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="btn-secondary text-sm py-2 px-3.5 whitespace-nowrap"
                >
                  Sign Up
                </Link>
              </div>
            )}

            {/* Mobile Menu Toggle Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100 transition-colors shrink-0"
              aria-label="Toggle mobile navigation"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </header>

      {/* ──────────────── Mobile Navigation Drawer (Role-Adapted) ──────────────── */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm lg:hidden"
            />

            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 260 }}
              className="fixed inset-y-0 right-0 z-50 w-full max-w-[320px] bg-white shadow-2xl border-l border-slate-100 flex flex-col overflow-y-auto lg:hidden"
            >
              {/* Drawer Top Header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
                <img
                  src="/logo.png"
                  alt="SastaPlots"
                  className="h-8 w-auto object-contain"
                />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close mobile navigation"
                  className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 flex-1 flex flex-col">
                {/* Authenticated User Summary Banner in Drawer */}
                {isAuthenticated && user && (
                  <div className="mb-4 p-3 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">
                        {user.full_name || 'My Account'}
                      </p>
                      <p className="text-xs text-slate-400 truncate">{user.email}</p>
                    </div>
                    <span
                      className={`shrink-0 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                        isAdmin
                          ? 'bg-amber-100 text-amber-800'
                          : isSeller
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-orange-100 text-[#E96512]'
                      }`}
                    >
                      {getRoleBadgeLabel()}
                    </span>
                  </div>
                )}

                {/* Role-Specific Primary Drawer CTAs */}
                <div className="pb-4 border-b border-slate-100 space-y-2.5">
                  {isAdmin ? (
                    <>
                      <Link
                        to="/admin"
                        onClick={() => setMobileMenuOpen(false)}
                        className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-bold text-white bg-amber-500 hover:bg-amber-600 shadow-md"
                      >
                        <Shield className="w-4 h-4" />
                        <span>Admin Approval Panel</span>
                      </Link>
                      <Link
                        to="/dashboard/add-property"
                        onClick={() => setMobileMenuOpen(false)}
                        className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold text-[#F47B20] bg-orange-50 hover:bg-orange-100 transition-colors"
                      >
                        <PlusCircle className="w-4 h-4" />
                        <span>Post Property (FREE)</span>
                      </Link>
                    </>
                  ) : (
                    <>
                      <Link
                        to={isAuthenticated ? '/dashboard/add-property' : '/post-property'}
                        onClick={() => setMobileMenuOpen(false)}
                        className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-[#F47B20] to-[#E96512] shadow-md"
                      >
                        <PlusCircle className="w-4 h-4" />
                        <span>
                          {isBuyer ? 'List a Property (FREE)' : 'Post Property (FREE)'}
                        </span>
                      </Link>

                      <Link
                        to={isSeller ? '/dashboard/listings' : '/search'}
                        onClick={() => setMobileMenuOpen(false)}
                        className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
                      >
                        {isSeller ? (
                          <>
                            <Building className="w-4 h-4" />
                            <span>Manage My Listings</span>
                          </>
                        ) : (
                          <>
                            <Search className="w-4 h-4" />
                            <span>Search All Plots</span>
                          </>
                        )}
                      </Link>
                    </>
                  )}
                </div>

                {/* Plot Categories (Visible to All Roles) */}
                <div className="flex flex-col gap-1 py-4 border-b border-slate-100">
                  <span className="text-[11px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                    Explore Plots
                  </span>
                  <Link
                    to="/plots"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-2 text-sm font-bold text-slate-800 hover:text-[#F47B20] transition-colors"
                  >
                    Residential Plots
                  </Link>
                  <Link
                    to="/agricultural-land"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-2 text-sm font-bold text-slate-800 hover:text-[#F47B20] transition-colors"
                  >
                    Agricultural Land & Farmland
                  </Link>
                  <Link
                    to="/commercial"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-2 text-sm font-bold text-slate-800 hover:text-[#F47B20] transition-colors"
                  >
                    Commercial Land & SCO Plots
                  </Link>
                  <Link
                    to="/locations"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-2 text-sm font-bold text-slate-800 hover:text-[#F47B20] transition-colors"
                  >
                    Explore Top Cities
                  </Link>
                </div>

                {/* Role-Adapted Account Section in Mobile Drawer */}
                <div className="mt-4 flex flex-col gap-1">
                  {isAuthenticated && user ? (
                    <>
                      <span className="text-[11px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                        {isAdmin
                          ? 'Admin & Account'
                          : isSeller
                            ? 'Seller Workspace'
                            : 'Buyer Workspace'}
                      </span>

                      {isAdmin && (
                        <Link
                          to="/admin"
                          onClick={() => setMobileMenuOpen(false)}
                          className="py-2 text-sm font-bold text-amber-700 hover:text-amber-800"
                        >
                          Verify Pending Listings
                        </Link>
                      )}

                      <Link
                        to="/dashboard"
                        onClick={() => setMobileMenuOpen(false)}
                        className="py-2 text-sm font-semibold text-slate-700 hover:text-[#F47B20]"
                      >
                        {isSeller ? 'Seller Dashboard' : 'My Dashboard'}
                      </Link>

                      {(isSeller || isAdmin) && (
                        <Link
                          to="/dashboard/listings"
                          onClick={() => setMobileMenuOpen(false)}
                          className="py-2 text-sm font-semibold text-slate-700 hover:text-[#F47B20]"
                        >
                          My Property Listings
                        </Link>
                      )}

                      {!isAdmin && (
                        <Link
                          to="/dashboard/favourites"
                          onClick={() => setMobileMenuOpen(false)}
                          className="py-2 text-sm font-semibold text-slate-700 hover:text-[#F47B20]"
                        >
                          Saved Properties
                        </Link>
                      )}

                      <Link
                        to="/dashboard/enquiries"
                        onClick={() => setMobileMenuOpen(false)}
                        className="py-2 text-sm font-semibold text-slate-700 hover:text-[#F47B20]"
                      >
                        {isSeller || isAdmin ? 'Buyer Enquiries & Leads' : 'My Sent Enquiries'}
                      </Link>

                      <Link
                        to="/dashboard/profile"
                        onClick={() => setMobileMenuOpen(false)}
                        className="py-2 text-sm font-semibold text-slate-700 hover:text-[#F47B20]"
                      >
                        {isSeller ? 'Profile & KYC Status' : 'Profile & Preferences'}
                      </Link>

                      <button
                        onClick={handleLogout}
                        className="text-left py-2 mt-1 text-sm font-semibold text-red-600 hover:text-red-700 cursor-pointer"
                      >
                        Sign Out
                      </button>
                    </>
                  ) : (
                    <div className="flex flex-col gap-2.5 pt-2">
                      <Link
                        to="/login"
                        onClick={() => setMobileMenuOpen(false)}
                        className="py-2.5 text-center rounded-xl text-sm font-bold text-slate-800 border border-slate-200 hover:bg-slate-50"
                      >
                        Log In
                      </Link>
                      <Link
                        to="/register"
                        onClick={() => setMobileMenuOpen(false)}
                        className="py-2.5 text-center rounded-xl text-sm font-bold text-white bg-[#F47B20] hover:bg-[#E96512]"
                      >
                        Create Account
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}

export default Header
