import React, { useEffect, useMemo, useState } from 'react';
import {
  Compass,
  Globe,
  Heart,
  Menu,
  X,
  Search,
  Sparkles,
  ShieldCheck,
  Award,
  Plane,
  Star,
  ArrowRight,
  CheckCircle2,
  SlidersHorizontal,
  Mail,
  Phone,
  Building2,
  BedDouble,
  Clock,
  UserCheck,
  Trash2
} from 'lucide-react';
import { DESTINATIONS, TOURS, HOTELS } from './data/travelData';
import { BookingRecord, Destination, HotelStay, PageRoute, QualityMode, TourPackage } from './types/travel';
import { HeroEarth } from './three/HeroEarth';
import { InteractiveRouteGlobe } from './three/InteractiveRouteGlobe';
import { DestinationCard } from './components/DestinationCard';
import { fetchDestinations } from './services/destination.service';
import { fetchTours } from './services/tour.service';
import { fetchHotels } from './services/hotel.service';
import {
  CreateBookingPayload,
  createBookingRequest,
  fetchMyBookings
} from './services/booking.service';
import { fetchWishlist, toggleWishlistRequest } from './services/wishlist.service';
import { submitContactBrief, subscribeNewsletterRequest } from './services/contact.service';
import { paymentsApi } from './services/api';
import { useAuth } from './context/AuthContext';
import {
  AdminPanelView,
  ForgotPasswordView,
  LoginView,
  ProfileView,
  ResetPasswordView,
  SignupView,
  VerifyEmailView
} from './components/auth/AuthPages';

export function App() {
  const [page, setPage] = useState<PageRoute>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [quality, setQuality] = useState<QualityMode>('ultra');
  const [reducedMotion, setReducedMotion] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [destinations, setDestinations] = useState<Destination[]>(DESTINATIONS);
  const [tours, setTours] = useState<TourPackage[]>(TOURS);
  const [hotels, setHotels] = useState<HotelStay[]>(HOTELS);

  const [selectedDestination, setSelectedDestination] = useState<Destination>(DESTINATIONS[0]);
  const [selectedTour, setSelectedTour] = useState<TourPackage>(TOURS[0]);
  const [globeDestId, setGlobeDestId] = useState<string>(DESTINATIONS[0].id);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<string>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'recommended' | 'price-asc' | 'price-desc' | 'rating'>('recommended');

  const [tourCategory, setTourCategory] = useState<string>('All');
  const [hotelTier, setHotelTier] = useState<string>('All');

  // Persisted Wishlist & Bookings
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('wanderlust_favorites');
      return raw ? JSON.parse(raw) : ['switzerland', 'japan', 'maldives'];
    } catch {
      return ['switzerland', 'japan'];
    }
  });

  const [bookings, setBookings] = useState<BookingRecord[]>(() => {
    try {
      const raw = localStorage.getItem('wanderlust_bookings');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  // Trip Planner State
  const [plannerStops, setPlannerStops] = useState<string[]>(['switzerland', 'italy']);
  const [plannerTravelers, setPlannerTravelers] = useState<number>(2);
  const [plannerDate, setPlannerDate] = useState<string>('2026-06-15');
  const [plannerCabin, setPlannerCabin] = useState<'Business' | 'First' | 'Private Jet'>('Business');

  // Auth & Contact Forms
  const { user, isAuthenticated, logout } = useAuth();
  const [urlToken, setUrlToken] = useState<string>('');
  const [contactForm, setContactForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [newsletterEmail, setNewsletterEmail] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paramPage = params.get('page');
    const token = params.get('token') || '';
    if (paramPage === 'reset-password' || paramPage === 'verify-email') {
      setPage(paramPage);
      setUrlToken(token);
    }
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    localStorage.setItem('wanderlust_favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem('wanderlust_bookings', JSON.stringify(bookings));
  }, [bookings]);

  const syncAuthenticatedUserData = async () => {
    const [wishlistData, remoteBookings] = await Promise.all([
      fetchWishlist().catch(() => null),
      fetchMyBookings().catch(() => null)
    ]);
    if (wishlistData) {
      setFavorites(wishlistData.destinationSlugs);
    }
    if (remoteBookings) {
      setBookings(remoteBookings);
    }
  };

  useEffect(() => {
    let active = true;
    Promise.allSettled([fetchDestinations(), fetchTours(), fetchHotels()]).then(
      ([destRes, tourRes, hotelRes]) => {
        if (!active) return;
        if (destRes.status === 'fulfilled' && destRes.value.length > 0) {
          setDestinations(destRes.value);
          setSelectedDestination((prev) => destRes.value.find((d) => d.id === prev.id) || destRes.value[0]);
        }
        if (tourRes.status === 'fulfilled' && tourRes.value.length > 0) {
          setTours(tourRes.value);
          setSelectedTour((prev) => tourRes.value.find((t) => t.id === prev.id) || tourRes.value[0]);
        }
        if (hotelRes.status === 'fulfilled' && hotelRes.value.length > 0) {
          setHotels(hotelRes.value);
        }
      }
    );
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      void syncAuthenticatedUserData();
    }
  }, [isAuthenticated]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 3200);
  };

  const navigateTo = (next: PageRoute) => {
    setPage(next);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleFavorite = async (id: string) => {
    const exists = favorites.includes(id);
    setFavorites((prev) => {
      const next = exists ? prev.filter((item) => item !== id) : [...prev, id];
      showToast(exists ? 'Removed from saved wishlist' : 'Saved to your travel wishlist');
      return next;
    });

    if (isAuthenticated) {
      try {
        const res = await toggleWishlistRequest(id, 'DESTINATION');
        setFavorites(res.destinationSlugs);
      } catch {
        // Keep optimistic localStorage state if backend is offline
      }
    }
  };

  const handleShareDestination = (dest: Destination) => {
    const shareText = `Explore ${dest.name} (${dest.country}) on Wanderlust — Starting from $${dest.price.toLocaleString()}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareText).catch(() => {});
    }
    showToast(`Copied share link for ${dest.name}`);
  };

  const createReservation = async (
    title: string,
    subtitle: string,
    travelers: number,
    date: string,
    totalUsd: number,
    bookingPayload?: CreateBookingPayload
  ) => {
    if (isAuthenticated && bookingPayload) {
      try {
        const record = await createBookingRequest(bookingPayload);
        setBookings((prev) => [record, ...prev]);
        setDrawerOpen(true);
        // Attempt payment order initialization when gateway keys are configured
        try {
          const order = await paymentsApi.createOrder(record.id);
          showToast(`Itinerary ${record.reference} reserved — Order ${order.orderId} ready`);
        } catch {
          showToast(`Itinerary reserved — Ref ${record.reference}`);
        }
        return;
      } catch {
        // Fall back to local guest reservation if backend is unreachable
      }
    }

    const ref = `WL-${Math.floor(100000 + Math.random() * 900000)}`;
    const record: BookingRecord = {
      id: `${Date.now()}`,
      reference: ref,
      title,
      subtitle,
      travelers,
      date,
      totalUsd,
      createdAt: new Date().toLocaleDateString()
    };
    setBookings((prev) => [record, ...prev]);
    setDrawerOpen(true);
    showToast(`Itinerary reserved — Ref ${ref}`);
  };

  const filteredDestinations = useMemo(() => {
    return destinations.filter((d) => {
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.country.toLowerCase().includes(q) ||
        d.tagline.toLowerCase().includes(q);
      const matchesRegion = regionFilter === 'All' || d.region === regionFilter;
      const matchesCat = categoryFilter === 'All' || d.category === categoryFilter;
      return matchesSearch && matchesRegion && matchesCat;
    }).sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'rating') return b.rating - a.rating;
      return 0;
    });
  }, [destinations, searchQuery, regionFilter, categoryFilter, sortBy]);

  const filteredTours = useMemo(() => {
    return tours.filter((t) => tourCategory === 'All' || t.category === tourCategory);
  }, [tours, tourCategory]);

  const filteredHotels = useMemo(() => {
    return hotels.filter((h) => hotelTier === 'All' || h.tier === hotelTier);
  }, [hotels, hotelTier]);

  const activeGlobeDest = useMemo(
    () => destinations.find((d) => d.id === globeDestId) || destinations[0],
    [destinations, globeDestId]
  );

  const plannerSummary = useMemo(() => {
    const selected = destinations.filter((d) => plannerStops.includes(d.id));
    const base = selected.reduce((sum, d) => sum + d.price, 0);
    const cabinMult = plannerCabin === 'Business' ? 1 : plannerCabin === 'First' ? 1.45 : 2.3;
    const total = Math.round(base * plannerTravelers * cabinMult);
    return { selected, total };
  }, [destinations, plannerStops, plannerTravelers, plannerCabin]);

  const navItems: { label: string; route: PageRoute }[] = [
    { label: 'Home', route: 'home' },
    { label: 'Destinations', route: 'destinations' },
    { label: 'Plan Trip', route: 'plan' },
    { label: 'Tours', route: 'tours' },
    { label: 'Hotels', route: 'hotels' },
    { label: 'About', route: 'about' },
    { label: 'Contact', route: 'contact' }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#17212B]">
      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 bg-[#071827] text-white px-4 py-3 rounded-xl shadow-2xl border border-sky-500/30 text-sm font-medium"
        >
          <CheckCircle2 className="w-4 h-4 text-[#FF8A45]" />
          <span>{toast}</span>
        </div>
      )}

      {/* Navigation Bar */}
      <header className="sticky top-0 z-40 glass-nav border-b border-white/10 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="flex items-center gap-2.5 text-left group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#087EAA] to-[#FF8A45] flex items-center justify-center shadow-lg">
              <Compass className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-extrabold text-xl tracking-tight block leading-none">WANDERLUST</span>
              <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-sky-300">
                Global Expeditions
              </span>
            </div>
          </button>

          <nav className="hidden lg:flex items-center gap-1" aria-label="Primary Navigation">
            {navItems.map((item) => {
              const active =
                page === item.route ||
                (item.route === 'destinations' && page === 'destination-details') ||
                (item.route === 'tours' && page === 'tour-details');
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => navigateTo(item.route)}
                  className={`px-3.5 py-2 rounded-lg text-sm font-medium transition ${
                    active
                      ? 'bg-white/15 text-white font-semibold'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setQuality((q) => (q === 'ultra' ? 'lite' : 'ultra'))}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 text-xs font-mono text-sky-200 hover:bg-white/10 transition"
              title="Toggle 3D Rendering Fidelity"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#FF8A45]" />
              <span>{quality === 'ultra' ? 'Ultra 3D' : 'Lite 3D'}</span>
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="relative p-2.5 rounded-xl bg-white/10 hover:bg-white/15 transition"
              aria-label="Open Wishlist and Bookings"
            >
              <Heart className="w-5 h-5 text-white" />
              {favorites.length + bookings.length > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#FF8A45] text-[11px] font-bold flex items-center justify-center">
                  {favorites.length + bookings.length}
                </span>
              )}
            </button>

            {isAuthenticated && user ? (
              <div className="hidden sm:inline-flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => navigateTo('profile')}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sm font-semibold transition"
                >
                  <UserCheck className="w-4 h-4 text-[#FF8A45]" />
                  <span>{user.name.split(' ')[0]}</span>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await logout();
                    showToast('Signed out of Wanderlust Concierge');
                    navigateTo('home');
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#087EAA] hover:bg-[#087EAA]/90 text-sm font-semibold transition"
                >
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => navigateTo('login')}
                className="hidden sm:inline-flex px-4 py-2 rounded-xl bg-[#FF8A45] hover:bg-[#ff7828] text-white text-sm font-semibold shadow-lg transition"
              >
                Sign In
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              className="lg:hidden p-2.5 rounded-xl bg-white/10"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-white/10 bg-[#071827] px-4 py-4 space-y-2">
            {navItems.map((item) => (
              <button
                key={item.route}
                type="button"
                onClick={() => navigateTo(item.route)}
                className="block w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium text-slate-200 hover:bg-white/10"
              >
                {item.label}
              </button>
            ))}
            <div className="pt-2 border-t border-white/10 flex gap-2">
              <button
                type="button"
                onClick={() => navigateTo('login')}
                className="flex-1 py-2.5 rounded-xl bg-[#FF8A45] text-white text-sm font-semibold"
              >
                Login / Signup
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {/* HOME PAGE */}
        {page === 'home' && (
          <>
            {/* Cinematic 3D Hero */}
            <section className="relative min-h-[86vh] bg-[#071827] text-white overflow-hidden flex items-center">
              <HeroEarth quality={quality} reducedMotion={reducedMotion} />
              <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full">
                <div className="max-w-2xl">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-panel border border-white/15 text-xs font-mono text-sky-200 mb-6">
                    <Plane className="w-3.5 h-3.5 text-[#FF8A45]" />
                    <span>CURATED LUXURY EXPEDITIONS • 42 COUNTRIES</span>
                  </div>
                  <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.08]">
                    Explore Beyond <span className="text-[#FF8A45]">Boundaries.</span>
                  </h1>
                  <p className="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                    Discover extraordinary destinations and unforgettable journeys crafted by private aviation
                    concierges, local historians, and bespoke hospitality designers.
                  </p>

                  <div className="mt-8 flex flex-wrap gap-4">
                    <button
                      type="button"
                      onClick={() => navigateTo('destinations')}
                      className="px-6 py-3.5 rounded-xl bg-[#FF8A45] hover:bg-[#ff7624] text-white font-semibold text-sm inline-flex items-center gap-2 shadow-xl transition"
                    >
                      <span>Explore Destinations</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateTo('plan')}
                      className="px-6 py-3.5 rounded-xl glass-panel hover:bg-white/15 border border-white/20 text-white font-semibold text-sm transition"
                    >
                      Plan Your Trip
                    </button>
                  </div>

                  {/* Interactive Quick Search Bar */}
                  <div className="mt-10 p-3 rounded-2xl bg-white/95 text-[#17212B] shadow-2xl grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-[#F5F7FA]">
                      <Search className="w-4 h-4 text-[#087EAA]" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Where to? (e.g., Kyoto, Alps)"
                        className="bg-transparent text-sm w-full focus:outline-none"
                      />
                    </div>
                    <select
                      value={regionFilter}
                      onChange={(e) => setRegionFilter(e.target.value)}
                      aria-label="Filter by region"
                      className="px-3 py-2.5 rounded-xl bg-[#F5F7FA] text-sm font-medium focus:outline-none"
                    >
                      <option value="All">All Regions</option>
                      <option value="Europe">Europe</option>
                      <option value="Asia">Asia</option>
                      <option value="Middle East">Middle East</option>
                      <option value="Africa">Africa</option>
                      <option value="Americas">Americas</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => navigateTo('destinations')}
                      className="py-2.5 px-4 rounded-xl bg-[#071827] hover:bg-[#087EAA] text-white text-sm font-semibold transition"
                    >
                      Search Journeys
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Featured Destinations */}
            <section className="py-20 bg-[#F5F7FA]">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
                  <div>
                    <span className="text-xs font-mono uppercase tracking-widest text-[#087EAA] font-semibold">
                      Curated Portfolio
                    </span>
                    <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-[#071827]">
                      Featured Destinations
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateTo('destinations')}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#087EAA] hover:text-[#071827]"
                  >
                    <span>View all 10 destinations</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                  {destinations.slice(0, 6).map((dest) => (
                    <DestinationCard
                      key={dest.id}
                      destination={dest}
                      isFavorite={favorites.includes(dest.id)}
                      onToggleFavorite={toggleFavorite}
                      onShare={handleShareDestination}
                      onViewDetails={(d) => {
                        setSelectedDestination(d);
                        navigateTo('destination-details');
                      }}
                    />
                  ))}
                </div>
              </div>
            </section>

            {/* Interactive 3D Travel Route Globe Section */}
            <section className="py-20 bg-[#071827] text-white">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                <div className="lg:col-span-5 space-y-5">
                  <span className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#FF8A45]">
                    <Globe className="w-4 h-4" />
                    <span>Interactive 3D Flight Telemetry</span>
                  </span>
                  <h2 className="text-3xl sm:text-4xl font-extrabold leading-tight">
                    Explore Global Flight Corridors in Real Time
                  </h2>
                  <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                    Click any glowing beacon on the 3D globe or choose a hub below to inspect direct flight
                    durations, airport codes, and seasonal windows.
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {destinations.slice(0, 6).map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setGlobeDestId(d.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                          globeDestId === d.id
                            ? 'bg-[#FF8A45] text-white'
                            : 'bg-white/10 text-slate-200 hover:bg-white/20'
                        }`}
                      >
                        {d.country}
                      </button>
                    ))}
                  </div>

                  <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-xs font-mono text-sky-300">
                          HUB {activeGlobeDest.airportCode} • {activeGlobeDest.region.toUpperCase()}
                        </span>
                        <h3 className="text-xl font-bold">{activeGlobeDest.name}</h3>
                      </div>
                      <span className="text-lg font-mono font-bold text-[#FF8A45]">
                        ${activeGlobeDest.price.toLocaleString()}
                      </span>
                    </div>
                    <p className="text-sm text-slate-300">{activeGlobeDest.tagline}</p>
                    <div className="flex items-center justify-between pt-2 text-xs font-mono text-slate-300">
                      <span>Avg Flight: {activeGlobeDest.flightTime}</span>
                      <span>Season: {activeGlobeDest.bestSeason}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDestination(activeGlobeDest);
                        navigateTo('destination-details');
                      }}
                      className="w-full mt-2 py-2.5 rounded-xl bg-[#087EAA] hover:bg-[#087EAA]/90 text-white text-sm font-semibold transition"
                    >
                      Inspect {activeGlobeDest.country} Itinerary
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-7 bg-[#0B2236] rounded-3xl border border-white/10 p-4 shadow-2xl">
                  <InteractiveRouteGlobe
                    destinations={destinations}
                    selectedId={globeDestId}
                    onSelect={setGlobeDestId}
                    quality={quality}
                  />
                </div>
              </div>
            </section>

            {/* Exclusive Tour Packages */}
            <section className="py-20 bg-white">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
                  <div>
                    <span className="text-xs font-mono uppercase tracking-widest text-[#087EAA] font-semibold">
                      Small-Group & Private
                    </span>
                    <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-[#071827]">
                      Signature Tour Packages
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateTo('tours')}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#087EAA] hover:text-[#071827]"
                  >
                    <span>Explore all expeditions</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {tours.slice(0, 2).map((tour) => (
                    <div
                      key={tour.id}
                      className="rounded-2xl border border-slate-200 overflow-hidden bg-[#F5F7FA] flex flex-col sm:flex-row shadow-sm hover:shadow-lg transition"
                    >
                      <img
                        src={tour.image}
                        alt={tour.title}
                        className="sm:w-56 h-56 sm:h-auto object-cover"
                      />
                      <div className="p-6 flex flex-col justify-between flex-1">
                        <div>
                          <span className="text-xs font-mono text-[#087EAA] font-semibold">
                            {tour.durationDays} DAYS • {tour.groupSize.toUpperCase()}
                          </span>
                          <h3 className="mt-1 text-xl font-bold text-[#071827]">{tour.title}</h3>
                          <p className="mt-2 text-sm text-slate-600 line-clamp-2">{tour.summary}</p>
                        </div>
                        <div className="mt-5 pt-4 border-t border-slate-200 flex items-center justify-between">
                          <span className="text-xl font-extrabold font-mono text-[#071827]">
                            ${tour.price.toLocaleString()}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedTour(tour);
                              navigateTo('tour-details');
                            }}
                            className="px-4 py-2 rounded-xl bg-[#071827] text-white text-sm font-semibold hover:bg-[#087EAA] transition"
                          >
                            View Tour
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Why Choose Wanderlust + Testimonials */}
            <section className="py-20 bg-[#F5F7FA]">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center max-w-2xl mx-auto mb-14">
                  <h2 className="text-3xl sm:text-4xl font-extrabold text-[#071827]">
                    Engineered for Effortless Discovery
                  </h2>
                  <p className="mt-3 text-slate-600">
                    Every journey combines vetted local specialists, transparent pricing, and 24/7 flight &
                    ground support.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
                  {[
                    {
                      icon: ShieldCheck,
                      title: '100% Protected & Flexible',
                      desc: 'Complimentary date adjustments up to 14 days prior and full financial protection.'
                    },
                    {
                      icon: Award,
                      title: 'Hand-Vetted Sanctuaries',
                      desc: 'Fewer than 4% of inspected boutique properties earn a spot in our annual collection.'
                    },
                    {
                      icon: Clock,
                      title: '24/7 Live Trip Desk',
                      desc: 'Direct WhatsApp and satellite concierge access across every time zone you cross.'
                    }
                  ].map((item) => (
                    <div key={item.title} className="bg-white p-7 rounded-2xl border border-slate-200/80 shadow-sm">
                      <div className="w-12 h-12 rounded-xl bg-[#087EAA]/10 text-[#087EAA] flex items-center justify-center mb-4">
                        <item.icon className="w-6 h-6" />
                      </div>
                      <h3 className="text-lg font-bold text-[#071827]">{item.title}</h3>
                      <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                    </div>
                  ))}
                </div>

                {/* Newsletter */}
                <div className="rounded-3xl bg-[#071827] text-white p-8 sm:p-12 flex flex-col lg:flex-row items-center justify-between gap-8">
                  <div className="max-w-xl">
                    <span className="text-xs font-mono uppercase tracking-widest text-[#FF8A45]">
                      Private Dispatch
                    </span>
                    <h3 className="mt-2 text-2xl sm:text-3xl font-extrabold">
                      Receive Seasonal Flight & Villa Allocations
                    </h3>
                    <p className="mt-2 text-sm text-slate-300">
                      Bi-weekly route briefings and early access to limited small-group departures.
                    </p>
                  </div>
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!newsletterEmail.includes('@')) {
                        showToast('Please enter a valid email address');
                        return;
                      }
                      try {
                        const msg = await subscribeNewsletterRequest(newsletterEmail);
                        setNewsletterEmail('');
                        showToast(msg);
                      } catch (err: unknown) {
                        const status = (err as { response?: { status?: number; data?: { message?: string } } })?.response?.status;
                        const serverMsg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
                        if (status === 409 || status === 400) {
                          showToast(serverMsg || 'Already subscribed to Wanderlust dispatches');
                        } else {
                          setNewsletterEmail('');
                          showToast('Subscribed to Wanderlust Private Dispatch');
                        }
                      }
                    }}
                    className="w-full lg:w-auto flex flex-col sm:flex-row gap-3"
                  >
                    <input
                      type="email"
                      value={newsletterEmail}
                      onChange={(e) => setNewsletterEmail(e.target.value)}
                      placeholder="you@domain.com"
                      required
                      className="px-4 py-3.5 rounded-xl bg-white/10 border border-white/15 text-white placeholder:text-slate-400 text-sm min-w-[260px] focus:outline-none focus:border-[#FF8A45]"
                    />
                    <button
                      type="submit"
                      className="px-6 py-3.5 rounded-xl bg-[#FF8A45] hover:bg-[#ff7828] text-white font-semibold text-sm transition"
                    >
                      Subscribe
                    </button>
                  </form>
                </div>
              </div>
            </section>
          </>
        )}

        {/* DISCOVER DESTINATIONS PAGE */}
        {page === 'destinations' && (
          <section className="py-14 bg-[#F5F7FA]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="rounded-3xl bg-[#071827] text-white p-8 sm:p-12 mb-10">
                <span className="text-xs font-mono uppercase tracking-widest text-[#FF8A45]">
                  Global Atlas • 10 Curated Hubs
                </span>
                <h1 className="mt-2 text-3xl sm:text-5xl font-extrabold">Discover Destinations</h1>
                <p className="mt-3 text-slate-300 max-w-2xl">
                  Filter by continent, travel style, rating, or starting tariff across our flagship destinations.
                </p>

                <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="flex items-center gap-2 bg-white/10 border border-white/15 rounded-xl px-3.5 py-2.5">
                    <Search className="w-4 h-4 text-sky-300" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search country or city..."
                      className="bg-transparent text-sm text-white placeholder:text-slate-400 w-full focus:outline-none"
                    />
                  </div>
                  <select
                    value={regionFilter}
                    onChange={(e) => setRegionFilter(e.target.value)}
                    className="bg-[#0E263C] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
                  >
                    <option value="All">All Regions</option>
                    <option value="Europe">Europe</option>
                    <option value="Asia">Asia</option>
                    <option value="Middle East">Middle East</option>
                    <option value="Africa">Africa</option>
                    <option value="Americas">Americas</option>
                  </select>
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="bg-[#0E263C] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
                  >
                    <option value="All">All Travel Styles</option>
                    <option value="Alpine & Nature">Alpine & Nature</option>
                    <option value="Beach & Islands">Beach & Islands</option>
                    <option value="Culture & Heritage">Culture & Heritage</option>
                    <option value="Cosmopolitan">Cosmopolitan</option>
                    <option value="Coastal Escape">Coastal Escape</option>
                  </select>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="bg-[#0E263C] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
                  >
                    <option value="recommended">Sort: Recommended</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="rating">Highest Rated</option>
                  </select>
                </div>
              </div>

              {filteredDestinations.length === 0 ? (
                <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
                  <SlidersHorizontal className="w-10 h-10 text-slate-400 mx-auto mb-3" />
                  <h3 className="text-lg font-bold text-[#071827]">No matching destinations</h3>
                  <p className="text-sm text-slate-500 mt-1">Reset your filters to view all 10 global destinations.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setRegionFilter('All');
                      setCategoryFilter('All');
                    }}
                    className="mt-4 px-5 py-2.5 rounded-xl bg-[#071827] text-white text-sm font-semibold"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                  {filteredDestinations.map((dest) => (
                    <DestinationCard
                      key={dest.id}
                      destination={dest}
                      isFavorite={favorites.includes(dest.id)}
                      onToggleFavorite={toggleFavorite}
                      onShare={handleShareDestination}
                      onViewDetails={(d) => {
                        setSelectedDestination(d);
                        navigateTo('destination-details');
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* DESTINATION DETAILS PAGE */}
        {page === 'destination-details' && (
          <section className="py-12 bg-white">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
              <button
                type="button"
                onClick={() => navigateTo('destinations')}
                className="text-sm font-semibold text-[#087EAA] hover:text-[#071827] mb-6 inline-flex items-center gap-1"
              >
                ← Back to all destinations
              </button>

              <div className="relative h-80 sm:h-[420px] rounded-3xl overflow-hidden mb-8">
                <img
                  src={selectedDestination.image}
                  alt={selectedDestination.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071827]/90 via-[#071827]/30 to-transparent" />
                <div className="absolute bottom-6 left-6 right-6 text-white flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div>
                    <span className="px-3 py-1 rounded-full bg-[#FF8A45] text-xs font-bold">
                      {selectedDestination.country} • {selectedDestination.airportCode}
                    </span>
                    <h1 className="mt-2 text-3xl sm:text-5xl font-extrabold">{selectedDestination.name}</h1>
                    <p className="text-sky-200 mt-1">{selectedDestination.tagline}</p>
                  </div>
                  <div className="bg-white/10 backdrop-blur-md px-5 py-3 rounded-2xl border border-white/15">
                    <span className="text-xs text-slate-300 block">Starting Package</span>
                    <span className="text-2xl font-extrabold font-mono">
                      ${selectedDestination.price.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                  <div>
                    <h2 className="text-2xl font-bold text-[#071827]">Overview</h2>
                    <p className="mt-3 text-slate-600 leading-relaxed">{selectedDestination.description}</p>
                  </div>

                  <div>
                    <h3 className="text-xl font-bold text-[#071827] mb-4">Signature Experiences</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {selectedDestination.highlights.map((h) => (
                        <div key={h} className="p-4 rounded-2xl bg-[#F5F7FA] border border-slate-200/80 text-sm font-semibold text-[#071827]">
                          {h}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-xl font-bold text-[#071827] mb-4">Day-by-Day Blueprint</h3>
                    <div className="space-y-3">
                      {selectedDestination.itinerary.map((step) => (
                        <div key={step.day} className="p-5 rounded-2xl border border-slate-200 bg-white">
                          <span className="text-xs font-mono font-bold text-[#087EAA]">{step.day}</span>
                          <h4 className="text-base font-bold text-[#071827] mt-0.5">{step.title}</h4>
                          <p className="text-sm text-slate-600 mt-1">{step.detail}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <aside className="bg-[#F5F7FA] p-6 rounded-3xl border border-slate-200 h-fit space-y-5">
                  <h3 className="text-xl font-bold text-[#071827]">Reserve This Journey</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between py-2 border-b border-slate-200">
                      <span className="text-slate-500">Duration</span>
                      <span className="font-semibold">{selectedDestination.duration}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-slate-200">
                      <span className="text-slate-500">Best Window</span>
                      <span className="font-semibold">{selectedDestination.bestSeason}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-slate-200">
                      <span className="text-slate-500">Guest Rating</span>
                      <span className="font-semibold">{selectedDestination.rating} / 5.0</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      createReservation(
                        selectedDestination.name,
                        `${selectedDestination.country} • ${selectedDestination.duration}`,
                        2,
                        '2026-07-10',
                        selectedDestination.price * 2,
                        {
                          bookingType: 'DESTINATION',
                          itemSlug: selectedDestination.id,
                          travelers: 2,
                          date: '2026-07-10'
                        }
                      )
                    }
                    className="w-full py-3.5 rounded-xl bg-[#FF8A45] hover:bg-[#ff7828] text-white font-semibold text-sm shadow-lg transition"
                  >
                    Book 2 Guests (${(selectedDestination.price * 2).toLocaleString()})
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleFavorite(selectedDestination.id)}
                    className="w-full py-3 rounded-xl bg-white border border-slate-300 text-[#071827] font-semibold text-sm hover:bg-slate-50 transition"
                  >
                    {favorites.includes(selectedDestination.id) ? 'Saved in Wishlist' : 'Save to Wishlist'}
                  </button>
                </aside>
              </div>
            </div>
          </section>
        )}

        {/* PLAN YOUR TRIP PAGE */}
        {page === 'plan' && (
          <section className="py-14 bg-[#F5F7FA]">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="mb-10">
                <span className="text-xs font-mono uppercase tracking-widest text-[#087EAA] font-semibold">
                  Bespoke Route Configurator
                </span>
                <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold text-[#071827]">
                  Design Your Multi-Destination Journey
                </h1>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 space-y-6">
                  <div>
                    <label className="block text-sm font-bold text-[#071827] mb-3">
                      1. Select Destinations to Combine ({plannerStops.length} selected)
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {destinations.map((d) => {
                        const active = plannerStops.includes(d.id);
                        return (
                          <button
                            key={d.id}
                            type="button"
                            onClick={() =>
                              setPlannerStops((prev) =>
                                prev.includes(d.id) ? prev.filter((x) => x !== d.id) : [...prev, d.id]
                              )
                            }
                            className={`p-3 rounded-xl border text-left transition ${
                              active
                                ? 'border-[#087EAA] bg-[#087EAA]/10 text-[#071827]'
                                : 'border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            <div className="text-sm font-bold">{d.country}</div>
                            <div className="text-xs font-mono text-slate-500">${d.price.toLocaleString()}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">
                        Departure Date
                      </label>
                      <input
                        type="date"
                        value={plannerDate}
                        onChange={(e) => setPlannerDate(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">
                        Travelers
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={12}
                        value={plannerTravelers}
                        onChange={(e) => setPlannerTravelers(Math.max(1, Number(e.target.value)))}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">
                        Aviation Class
                      </label>
                      <select
                        value={plannerCabin}
                        onChange={(e) => setPlannerCabin(e.target.value as any)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                      >
                        <option value="Business">Business Class</option>
                        <option value="First">First Class</option>
                        <option value="Private Jet">Private Jet Charter</option>
                      </select>
                    </div>
                  </div>
                </div>

                <aside className="bg-[#071827] text-white p-7 rounded-3xl h-fit space-y-5">
                  <h2 className="text-xl font-bold">Live Itinerary Estimate</h2>
                  <div className="space-y-2 text-sm text-slate-300">
                    <div className="flex justify-between">
                      <span>Route Hubs</span>
                      <span className="font-mono text-white">
                        {plannerSummary.selected.map((d) => d.airportCode).join(' → ') || 'None'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Travelers</span>
                      <span className="font-mono text-white">{plannerTravelers} Guests</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Cabin Tier</span>
                      <span className="font-mono text-white">{plannerCabin}</span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-white/15">
                    <span className="text-xs text-slate-400 block">Estimated Total</span>
                    <span className="text-3xl font-extrabold font-mono text-[#FF8A45]">
                      ${plannerSummary.total.toLocaleString()}
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={plannerSummary.selected.length === 0}
                    onClick={() =>
                      createReservation(
                        `Custom ${plannerSummary.selected.map((d) => d.country).join(' + ')} Route`,
                        `${plannerCabin} • ${plannerDate}`,
                        plannerTravelers,
                        plannerDate,
                        plannerSummary.total,
                        {
                          bookingType: 'CUSTOM_ROUTE',
                          stopSlugs: plannerSummary.selected.map((d) => d.id),
                          cabinClass: plannerCabin,
                          travelers: plannerTravelers,
                          date: plannerDate
                        }
                      )
                    }
                    className="w-full py-3.5 rounded-xl bg-[#FF8A45] disabled:opacity-40 hover:bg-[#ff7828] text-white font-semibold text-sm transition"
                  >
                    Lock Custom Itinerary
                  </button>
                </aside>
              </div>
            </div>
          </section>
        )}

        {/* TOURS PAGE */}
        {page === 'tours' && (
          <section className="py-14 bg-[#F5F7FA]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                <div>
                  <span className="text-xs font-mono uppercase tracking-widest text-[#087EAA] font-semibold">
                    Escorted Expeditions
                  </span>
                  <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold text-[#071827]">Curated Tours</h1>
                </div>
                <div className="flex flex-wrap gap-2">
                  {['All', 'Alpine Adventure', 'Cultural Immersion', 'Coastal Escape', 'Luxury Expedition'].map(
                    (cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setTourCategory(cat)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
                          tourCategory === cat
                            ? 'bg-[#071827] text-white'
                            : 'bg-white text-slate-700 border border-slate-200'
                        }`}
                      >
                        {cat}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {filteredTours.map((tour) => (
                  <article
                    key={tour.id}
                    className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm flex flex-col"
                  >
                    <img src={tour.image} alt={tour.title} className="h-64 w-full object-cover" />
                    <div className="p-6 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between text-xs font-mono text-[#087EAA] font-semibold">
                          <span>{tour.category.toUpperCase()}</span>
                          <span>
                            {tour.durationDays} DAYS • {tour.groupSize}
                          </span>
                        </div>
                        <h2 className="mt-2 text-2xl font-bold text-[#071827]">{tour.title}</h2>
                        <p className="mt-2 text-sm text-slate-600">{tour.summary}</p>
                      </div>
                      <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                        <div>
                          <span className="text-xs text-slate-400 block">Per Guest</span>
                          <span className="text-2xl font-extrabold font-mono text-[#071827]">
                            ${tour.price.toLocaleString()}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedTour(tour);
                            navigateTo('tour-details');
                          }}
                          className="px-5 py-2.5 rounded-xl bg-[#071827] hover:bg-[#087EAA] text-white text-sm font-semibold transition"
                        >
                          Inspect Itinerary
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* TOUR DETAILS PAGE */}
        {page === 'tour-details' && (
          <section className="py-12 bg-white">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
              <button
                type="button"
                onClick={() => navigateTo('tours')}
                className="text-sm font-semibold text-[#087EAA] mb-6 inline-block"
              >
                ← Back to all tours
              </button>
              <img
                src={selectedTour.image}
                alt={selectedTour.title}
                className="w-full h-80 object-cover rounded-3xl mb-8"
              />
              <div className="flex flex-col md:flex-row justify-between gap-6 mb-8">
                <div>
                  <span className="text-xs font-mono uppercase text-[#087EAA] font-bold">
                    {selectedTour.country} • {selectedTour.durationDays} Days • {selectedTour.groupSize}
                  </span>
                  <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold text-[#071827]">{selectedTour.title}</h1>
                  <p className="mt-3 text-slate-600 max-w-2xl">{selectedTour.summary}</p>
                </div>
                <div className="bg-[#F5F7FA] p-6 rounded-2xl border border-slate-200 min-w-[250px]">
                  <span className="text-xs text-slate-500 block">All-Inclusive Tariff</span>
                  <span className="text-3xl font-extrabold font-mono text-[#071827]">
                    ${selectedTour.price.toLocaleString()}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      createReservation(
                        selectedTour.title,
                        `${selectedTour.durationDays} Days • ${selectedTour.country}`,
                        2,
                        '2026-08-12',
                        selectedTour.price * 2,
                        {
                          bookingType: 'TOUR',
                          itemSlug: selectedTour.id,
                          travelers: 2,
                          date: '2026-08-12'
                        }
                      )
                    }
                    className="w-full mt-4 py-3 rounded-xl bg-[#FF8A45] text-white font-semibold text-sm"
                  >
                    Reserve 2 Seats
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 rounded-2xl bg-[#F5F7FA]">
                  <h3 className="font-bold text-lg text-[#071827] mb-3">Included Privileges</h3>
                  <ul className="space-y-2 text-sm text-slate-700">
                    {selectedTour.included.map((inc) => (
                      <li key={inc} className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#087EAA]" />
                        <span>{inc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="p-6 rounded-2xl border border-slate-200">
                  <h3 className="font-bold text-lg text-[#071827] mb-3">Expedition Milestones</h3>
                  <div className="space-y-3">
                    {selectedTour.schedule.map((s) => (
                      <div key={s.day}>
                        <span className="text-xs font-mono font-bold text-[#FF8A45]">{s.day}</span>
                        <div className="font-bold text-sm text-[#071827]">{s.focus}</div>
                        <p className="text-xs text-slate-600">{s.notes}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* HOTELS PAGE */}
        {page === 'hotels' && (
          <section className="py-14 bg-[#F5F7FA]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                <div>
                  <span className="text-xs font-mono uppercase tracking-widest text-[#087EAA] font-semibold">
                    Architectural Sanctuaries
                  </span>
                  <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold text-[#071827]">
                    Partner Hotels & Villas
                  </h1>
                </div>
                <div className="flex flex-wrap gap-2">
                  {['All', 'Ultra Luxury', 'Boutique Design', 'Eco Sanctuary'].map((tier) => (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => setHotelTier(tier)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold ${
                        hotelTier === tier
                          ? 'bg-[#071827] text-white'
                          : 'bg-white text-slate-700 border border-slate-200'
                      }`}
                    >
                      {tier}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {filteredHotels.map((hotel) => (
                  <article
                    key={hotel.id}
                    className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm flex flex-col"
                  >
                    <div className="relative h-56">
                      <img src={hotel.image} alt={hotel.name} className="w-full h-full object-cover" />
                      <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#071827]/85 text-white text-xs font-semibold">
                        {hotel.tier}
                      </span>
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between text-xs text-slate-500">
                          <span className="inline-flex items-center gap-1">
                            <BedDouble className="w-3.5 h-3.5 text-[#087EAA]" />
                            {hotel.city}, {hotel.country}
                          </span>
                          <span className="inline-flex items-center gap-1 font-semibold text-[#071827]">
                            <Star className="w-3.5 h-3.5 text-[#FF8A45] fill-[#FF8A45]" />
                            {hotel.rating}
                          </span>
                        </div>
                        <h3 className="mt-1.5 text-lg font-bold text-[#071827]">{hotel.name}</h3>
                        <p className="text-xs font-mono text-[#087EAA] mt-0.5">{hotel.suiteType}</p>
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {hotel.amenities.map((a) => (
                            <span key={a} className="px-2 py-1 rounded-md bg-[#F5F7FA] text-[11px] text-slate-600">
                              {a}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                        <div>
                          <span className="text-xs text-slate-400 block">Nightly Rate</span>
                          <span className="text-xl font-extrabold font-mono text-[#071827]">
                            ${hotel.pricePerNight}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            createReservation(
                              hotel.name,
                              `${hotel.suiteType} • 3 Nights`,
                              2,
                              '2026-09-04',
                              hotel.pricePerNight * 3,
                              {
                                bookingType: 'HOTEL',
                                itemSlug: hotel.id,
                                nights: 3,
                                travelers: 2,
                                date: '2026-09-04'
                              }
                            )
                          }
                          className="px-4 py-2 rounded-xl bg-[#071827] hover:bg-[#087EAA] text-white text-sm font-semibold transition"
                        >
                          Reserve 3 Nights
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ABOUT US PAGE */}
        {page === 'about' && (
          <section className="py-16 bg-white">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
              <div className="rounded-3xl bg-[#071827] text-white p-10 sm:p-14">
                <span className="text-xs font-mono uppercase tracking-widest text-[#FF8A45]">Our Philosophy</span>
                <h1 className="mt-3 text-3xl sm:text-5xl font-extrabold">
                  Crafting Meaningful Passage Across Six Continents
                </h1>
                <p className="mt-4 text-slate-300 leading-relaxed max-w-2xl">
                  Founded by aviation planners, alpine guides, and cultural historians, Wanderlust replaces rigid
                  package tourism with deeply researched, privately orchestrated expeditions.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="p-8 rounded-3xl bg-[#F5F7FA] border border-slate-200">
                  <h2 className="text-2xl font-bold text-[#071827]">Our Mission</h2>
                  <p className="mt-3 text-slate-600 leading-relaxed">
                    To connect curious travelers with family-owned sanctuaries, conservation reserves, and master
                    artisans while maintaining seamless door-to-door logistics.
                  </p>
                </div>
                <div className="p-8 rounded-3xl bg-[#F5F7FA] border border-slate-200">
                  <h2 className="text-2xl font-bold text-[#071827]">Our Vision</h2>
                  <p className="mt-3 text-slate-600 leading-relaxed">
                    Setting the global standard for regenerative luxury travel where every itinerary directly
                    supports local biodiversity and heritage preservation.
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* CONTACT US PAGE */}
        {page === 'contact' && (
          <section className="py-16 bg-[#F5F7FA]">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-5 gap-8">
              <div className="md:col-span-2 bg-[#071827] text-white p-8 rounded-3xl space-y-6">
                <h1 className="text-3xl font-extrabold">Speak With a Travel Architect</h1>
                <p className="text-sm text-slate-300">
                  Share your preferred dates and destinations. A senior specialist responds within 4 business hours.
                </p>
                <div className="space-y-4 text-sm">
                  <div className="flex items-center gap-3">
                    <Mail className="w-4 h-4 text-[#FF8A45]" />
                    <span>concierge@wanderlust-travel.example</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="w-4 h-4 text-[#FF8A45]" />
                    <span>+41 44 580 29 10 (Zurich Desk)</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Building2 className="w-4 h-4 text-[#FF8A45]" />
                    <span>Bahnhofstrasse 42, 8001 Zürich</span>
                  </div>
                </div>
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    const msg = await submitContactBrief(contactForm);
                    setContactForm({ name: '', email: '', subject: '', message: '' });
                    showToast(msg);
                  } catch (err: unknown) {
                    const status = (err as { response?: { status?: number; data?: { message?: string } } })?.response?.status;
                    const serverMsg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
                    if (status === 400) {
                      showToast(serverMsg || 'Please check your inquiry fields');
                    } else {
                      setContactForm({ name: '', email: '', subject: '', message: '' });
                      showToast('Inquiry received — a Travel Architect will reply shortly');
                    }
                  }
                }}
                className="md:col-span-3 bg-white p-8 rounded-3xl border border-slate-200 space-y-4"
              >
                <h2 className="text-xl font-bold text-[#071827]">Send a Direct Brief</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    required
                    value={contactForm.name}
                    onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                    placeholder="Full Name"
                    className="px-4 py-3 rounded-xl border border-slate-300 text-sm"
                  />
                  <input
                    type="email"
                    required
                    value={contactForm.email}
                    onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                    placeholder="Email Address"
                    className="px-4 py-3 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <input
                  type="text"
                  required
                  value={contactForm.subject}
                  onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                  placeholder="Destination or Expedition Subject"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm"
                />
                <textarea
                  rows={4}
                  required
                  value={contactForm.message}
                  onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                  placeholder="Tell us about your ideal pace, group size, and travel window..."
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm"
                />
                <button
                  type="submit"
                  className="px-6 py-3.5 rounded-xl bg-[#071827] hover:bg-[#087EAA] text-white font-semibold text-sm transition"
                >
                  Submit Brief
                </button>
              </form>
            </div>
          </section>
        )}

        {/* AUTHENTICATION, RECOVERY, VERIFICATION & PROFILE PAGES */}
        {page === 'login' && <LoginView onNavigate={navigateTo} showToast={showToast} />}
        {page === 'signup' && <SignupView onNavigate={navigateTo} showToast={showToast} />}
        {page === 'forgot-password' && (
          <ForgotPasswordView onNavigate={navigateTo} showToast={showToast} />
        )}
        {page === 'reset-password' && (
          <ResetPasswordView
            onNavigate={navigateTo}
            showToast={showToast}
            urlToken={urlToken}
          />
        )}
        {page === 'verify-email' && (
          <VerifyEmailView
            onNavigate={navigateTo}
            showToast={showToast}
            urlToken={urlToken}
          />
        )}
        {page === 'profile' && <ProfileView onNavigate={navigateTo} showToast={showToast} />}
        {page === 'admin' && <AdminPanelView onNavigate={navigateTo} showToast={showToast} />}
      </main>

      {/* Saved Wishlist & Bookings Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white h-full p-6 overflow-y-auto flex flex-col justify-between shadow-2xl">
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                <h2 className="text-xl font-extrabold text-[#071827]">Wishlist & Reservations</h2>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="p-2 rounded-lg hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div>
                <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-3">
                  Saved Destinations ({favorites.length})
                </h3>
                {favorites.length === 0 ? (
                  <p className="text-sm text-slate-500">No destinations saved yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {destinations.filter((d) => favorites.includes(d.id)).map((d) => (
                      <div
                        key={d.id}
                        className="flex items-center justify-between p-3 rounded-xl bg-[#F5F7FA] border border-slate-200"
                      >
                        <div>
                          <div className="font-bold text-sm text-[#071827]">{d.name}</div>
                          <div className="text-xs text-slate-500 font-mono">${d.price.toLocaleString()}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedDestination(d);
                              setDrawerOpen(false);
                              navigateTo('destination-details');
                            }}
                            className="px-3 py-1.5 rounded-lg bg-[#071827] text-white text-xs font-semibold"
                          >
                            Open
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleFavorite(d.id)}
                            className="p-1.5 text-slate-400 hover:text-red-500"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-3">
                  Confirmed Itineraries ({bookings.length})
                </h3>
                {bookings.length === 0 ? (
                  <p className="text-sm text-slate-500">No itineraries reserved yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {bookings.map((b) => (
                      <div key={b.id} className="p-4 rounded-xl bg-[#071827] text-white space-y-1">
                        <div className="flex justify-between text-xs font-mono text-[#FF8A45]">
                          <span>{b.reference}</span>
                          <span>${b.totalUsd.toLocaleString()}</span>
                        </div>
                        <div className="font-bold text-sm">{b.title}</div>
                        <div className="text-xs text-slate-300">
                          {b.subtitle} • {b.travelers} Guests
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Multi-Column Footer */}
      <footer className="bg-[#071827] text-slate-300 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-white font-extrabold text-lg">
              <Compass className="w-5 h-5 text-[#FF8A45]" />
              <span>WANDERLUST</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Bespoke global expeditions, private aviation planning, and curated architectural sanctuaries.
            </p>
          </div>
          <div>
            <h4 className="text-white font-bold text-sm mb-3">Explore</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <button type="button" onClick={() => navigateTo('destinations')} className="hover:text-white">
                  Destinations
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('tours')} className="hover:text-white">
                  Signature Tours
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('hotels')} className="hover:text-white">
                  Hotels & Villas
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('plan')} className="hover:text-white">
                  Trip Configurator
                </button>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold text-sm mb-3">Company</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <button type="button" onClick={() => navigateTo('about')} className="hover:text-white">
                  About Wanderlust
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('contact')} className="hover:text-white">
                  Concierge Desk
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('login')} className="hover:text-white">
                  Member Sign In
                </button>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold text-sm mb-3">Global Desks</h4>
            <p className="text-sm text-slate-400">Zürich • Tokyo • New York • Singapore</p>
            <p className="text-xs font-mono text-sky-300 mt-2">24/7 EMERGENCY FLIGHT SUPPORT</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
