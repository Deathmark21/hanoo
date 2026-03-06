'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { 
  Search, 
  Menu, 
  X, 
  ShoppingBag, 
  User, 
  MapPin,
  ArrowRight,
  Plus,
  LogIn,
  Truck,
  Shield,
  CreditCard,
  Headphones,
  Package,
  Zap,
  TrendingUp,
  Home,
  Car,
  Laptop,
  Shirt,
  Baby,
  Dumbbell,
  Briefcase,
  Sofa,
  Gem,
  Watch
} from 'lucide-react';
import { supabase, getCurrentUser } from '@/lib/supabase/client';
import { getListings } from '@/lib/api/listings';
import type { ListingWithSeller } from '@/types';

export default function HomePage() {
  const [user, setUser] = useState<any>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [listings, setListings] = useState<ListingWithSeller[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<ListingWithSeller[]>([]);
  const [showSearch, setShowSearch] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    checkUser();
    fetchListings();
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSearch(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const search = async () => {
      if (searchQuery.length < 2) {
        setSearchResults([]);
        return;
      }
      const { data } = await supabase
        .from('listings')
        .select('*')
        .ilike('title', `%${searchQuery}%`)
        .eq('is_active', true)
        .eq('is_sold', false)
        .limit(5);
      setSearchResults(data || []);
    };
    const timer = setTimeout(search, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const checkUser = async () => {
    const currentUser = await getCurrentUser();
    setUser(currentUser);
  };

  const fetchListings = async () => {
    const { data } = await getListings();
    const houseListings = data.filter((listing) => {
      const slug = (listing.category_slug || '').toLowerCase();
      const name = (listing.category_name || '').toLowerCase();
      return slug.includes('real-estate') || name.includes('immobilier') || name.includes('house') || name.includes('apartment');
    });
    const nonHouseListings = data.filter((listing) => !houseListings.some((house) => house.id === listing.id));
    setListings([...houseListings, ...nonHouseListings].slice(0, 12));
    setIsLoading(false);
  };

  const categories = [
    { name: 'Electronics', slug: 'electronics-phones', icon: Laptop, color: 'bg-blue-500', count: 1250 },
    { name: 'Vehicles', slug: 'vehicles', icon: Car, color: 'bg-green-500', count: 890 },
    { name: 'Real Estate', slug: 'real-estate', icon: Home, color: 'bg-amber-500', count: 567 },
    { name: 'Fashion', slug: 'fashion-clothing', icon: Shirt, color: 'bg-pink-500', count: 2340 },
    { name: 'Home & Furniture', slug: 'home-furniture', icon: Sofa, color: 'bg-orange-500', count: 780 },
    { name: 'Sports', slug: 'sports-leisure', icon: Dumbbell, color: 'bg-purple-500', count: 450 },
    { name: 'Jobs', slug: 'jobs', icon: Briefcase, color: 'bg-indigo-500', count: 320 },
    { name: 'Beauty', slug: 'beauty', icon: Gem, color: 'bg-rose-500', count: 670 },
    { name: 'Baby & Kids', slug: 'baby-kids', icon: Baby, color: 'bg-yellow-500', count: 410 },
    { name: 'Watches', slug: 'watches-jewelry', icon: Watch, color: 'bg-cyan-500', count: 290 },
  ];

  return (
    <div className="min-h-screen bg-stone-50">
      <div className="bg-gradient-to-r from-emerald-800 via-emerald-700 to-amber-600 text-white py-2 text-center text-sm font-medium">
       HanoutTN local focus: Moulares and Redeyef
      </div>

      <header className="bg-white shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between gap-4">
            <Link href="/" className="flex items-center gap-2 shrink-0">
              <div className="w-12 h-12 bg-gradient-to-br from-red-600 to-red-700 rounded-xl flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-xl">H</span>
              </div>
              <div className="hidden sm:block">
                <span className="text-2xl font-bold text-gray-900">Hanout<span className="text-red-600">TN</span></span>
                <p className="text-xs text-gray-500 -mt-1">Marketplace Tunisia</p>
              </div>
            </Link>

            <div className="flex-1 max-w-2xl relative" ref={searchRef}>
              <div className="flex">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setShowSearch(true);
                    }}
                    onFocus={() => setShowSearch(true)}
                    placeholder="Rechercher un produit, voiture, appartement..."
                    className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-l-xl focus:border-red-500 focus:outline-none transition-colors"
                  />
                </div>
                <button className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-r-xl font-semibold transition-colors">
                  Rechercher
                </button>
              </div>
              
              {showSearch && searchResults.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border overflow-hidden z-50">
                  {searchResults.map((result) => (
                    <Link
                      key={result.id}
                      href={`/listings/${result.id}`}
                      onClick={() => setShowSearch(false)}
                      className="flex items-center gap-3 p-3 hover:bg-red-50 transition-colors border-b"
                    >
                      {result.images?.[0] && (
                        <img src={result.images[0]} alt={result.title} className="w-12 h-12 object-cover rounded" />
                      )}
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{result.title}</p>
                        <p className="text-sm text-red-600 font-bold">{result.price} {result.currency}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-3">
              <Link href="/cart" className="relative p-2 hover:bg-gray-100 rounded-xl transition-colors">
                <ShoppingBag className="w-6 h-6 text-gray-700" />
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-600 text-white text-xs rounded-full flex items-center justify-center">0</span>
              </Link>
              
              {user ? (
                <Link href="/profile" className="flex items-center gap-2 p-2 hover:bg-gray-100 rounded-xl transition-colors">
                  <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                    <User className="w-5 h-5 text-red-600" />
                  </div>
                </Link>
              ) : (
                <Link href="/auth/login" className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl font-medium transition-colors">
                  <LogIn className="w-4 h-4" />
                  <span className="hidden sm:inline">Connexion</span>
                </Link>
              )}
              
              <button 
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 hover:bg-gray-100 rounded-xl"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>

          <nav className={`md:flex items-center gap-4 mt-4 pt-4 border-t ${mobileMenuOpen ? 'flex flex-col' : 'hidden'}`}>
            <Link href="/" className="text-red-600 font-semibold">Accueil</Link>
            <Link href="/marketplace" className="text-gray-700 hover:text-red-600 font-medium">Tous les produits</Link>
            <Link href="/marketplace?category=vehicles" className="text-gray-700 hover:text-red-600 font-medium">Voitures</Link>
            <Link href="/marketplace?category=real-estate" className="text-gray-700 hover:text-red-600 font-medium">Immobilier</Link>
            <Link href="/marketplace?category=electronics-phones" className="text-gray-700 hover:text-red-600 font-medium">Electronique</Link>
            <Link href="/marketplace?category=fashion-clothing" className="text-gray-700 hover:text-red-600 font-medium">Mode</Link>
            
            <Link href="/listings/new" className="ml-auto bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white px-5 py-2 rounded-full font-semibold transition-all shadow-lg flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Vendre
            </Link>
          </nav>
        </div>
      </header>

      <div className="bg-white shadow-md py-4">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            <span className="text-gray-500 text-sm whitespace-nowrap">Categories:</span>
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/marketplace?category=${cat.slug}`}
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-red-50 rounded-full text-sm font-medium whitespace-nowrap transition-colors"
              >
                <cat.icon className="w-4 h-4 text-red-600" />
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <section className="relative bg-gradient-to-br from-emerald-900 via-emerald-800 to-amber-700 text-white overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1920')] bg-cover bg-center opacity-10"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-red-800/90 to-transparent"></div>
        <div className="max-w-7xl mx-auto px-4 py-20 relative">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur px-4 py-1 rounded-full text-sm mb-4">
              <Zap className="w-4 h-4" />
              <span>Marketplace local Gafsa</span>
            </div>
            <h1 className="text-5xl md:text-6xl font-bold mb-4 animate-fade-in">
              Buy and Sell in <br/>
              <span className="text-amber-200">Moulares and Redeyef</span>
            </h1>
            <p className="text-xl text-red-100 mb-8">
              Fast local marketplace for Gafsa basin residents. Start with nearby offers in Moulares and Redeyef, then expand to all Tunisia.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/marketplace" className="bg-white text-red-700 px-8 py-4 rounded-full font-bold text-lg hover:bg-gray-100 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1">
                Explorer
              </Link>
              <Link href="/listings/new" className="bg-transparent border-2 border-white text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-white/10 transition-all">
                Vendre un article
              </Link>
              <Link href="/marketplace?search=Moulares" className="bg-amber-500 text-stone-900 px-6 py-4 rounded-full font-bold text-lg hover:bg-amber-400 transition-all">
                Browse Moulares
              </Link>
              <Link href="/marketplace?search=Redeyef" className="bg-amber-100 text-stone-900 px-6 py-4 rounded-full font-bold text-lg hover:bg-white transition-all">
                Browse Redeyef
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-10 bg-white border-b">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Latest Houses & New Products</h2>
              <p className="text-gray-500">From Supabase live data, houses shown first</p>
            </div>
            <Link href="/marketplace" className="text-red-600 font-semibold hover:underline">
              View all
            </Link>
          </div>
          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="bg-gray-100 rounded-xl h-56 animate-pulse"></div>
              ))}
            </div>
          ) : listings.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {listings.slice(0, 4).map((listing) => (
                <article
                  key={listing.id}
                  className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all overflow-hidden"
                >
                  <div className="h-36 bg-gray-200">
                    <Link href={`/listings/${listing.id}`} className="block h-full">
                      {listing.images?.[0] ? (
                        <img src={listing.images[0]} alt={listing.title} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Package className="w-8 h-8 text-gray-300" />
                        </div>
                      )}
                    </Link>
                  </div>
                  <div className="p-3">
                    <Link href={`/listings/${listing.id}`} className="font-semibold text-sm line-clamp-2 text-gray-900 hover:underline">
                      {listing.title}
                    </Link>
                    <p className="text-red-600 font-bold mt-1">{listing.price} {listing.currency}</p>
                    <div className="flex gap-2 mt-3">
                      <Link
                        href={`/listings/${listing.id}`}
                        className="flex-1 text-center text-xs px-2 py-2 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800"
                      >
                        View
                      </Link>
                      {listing.seller_id && (
                        <Link
                          href={`/messages?userId=${listing.seller_id}&listingId=${listing.id}`}
                          className="flex-1 text-center text-xs px-2 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white"
                        >
                          Message
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="text-gray-500">No products yet. Add your first real listing.</div>
          )}
        </div>
      </section>

      <div className="bg-gray-900 text-white py-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-red-600 rounded-full flex items-center justify-center">
                <Shield className="w-7 h-7" />
              </div>
              <div>
                <p className="font-bold">Paiement Securise</p>
                <p className="text-sm text-gray-400">100% securise</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-red-600 rounded-full flex items-center justify-center">
                <Truck className="w-7 h-7" />
              </div>
              <div>
                <p className="font-bold">Livraison</p>
                <p className="text-sm text-gray-400">Partout en Tunisie</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-red-600 rounded-full flex items-center justify-center">
                <Headphones className="w-7 h-7" />
              </div>
              <div>
                <p className="font-bold">Support 24/7</p>
                <p className="text-sm text-gray-400">Always here to help</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-red-600 rounded-full flex items-center justify-center">
                <CreditCard className="w-7 h-7" />
              </div>
              <div>
                <p className="font-bold">Multi-paiement</p>
                <p className="text-sm text-gray-400">Cartes, D17, Payme</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-gray-900">Categories Populaires</h2>
            <p className="text-gray-500 mt-2">Parcourez par categorie</p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {categories.map((cat, index) => (
              <Link
                key={cat.slug}
                href={`/marketplace?category=${cat.slug}`}
                className="group p-6 bg-gray-50 rounded-2xl hover:bg-red-50 transition-all transform hover:-translate-y-1 hover:shadow-lg"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className={`w-14 h-14 ${cat.color} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <cat.icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">{cat.name}</h3>
                <p className="text-sm text-gray-500">{cat.count.toLocaleString()} annonces</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-3xl font-bold text-gray-900">More Recent Listings</h2>
                <p className="text-gray-500">Continue browsing the latest inventory</p>
              </div>
            </div>
            <Link href="/marketplace" className="flex items-center gap-2 text-red-600 font-semibold hover:underline">
              Voir tout <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          
          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white rounded-xl h-72 animate-pulse"></div>
              ))}
            </div>
          ) : listings.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {listings.map((listing) => (
                <Link
                  key={listing.id}
                  href={`/listings/${listing.id}`}
                  className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all transform hover:-translate-y-1 overflow-hidden group"
                >
                  <div className="relative h-40 bg-gray-200 overflow-hidden">
                    {listing.images?.[0] ? (
                      <img 
                        src={listing.images[0]} 
                        alt={listing.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                        <Package className="w-10 h-10 text-gray-300" />
                      </div>
                    )}
                    {listing.is_sold && (
                      <div className="absolute top-2 left-2 bg-gray-600 text-white px-2 py-1 rounded text-xs font-bold">Vendu</div>
                    )}
                  </div>
                  <div className="p-3">
                    <h3 className="font-medium text-gray-900 text-sm line-clamp-2 mb-1">{listing.title}</h3>
                    <p className="text-lg font-bold text-red-600">{listing.price} {listing.currency}</p>
                    <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                      <MapPin className="w-3 h-3" />
                      {listing.address || 'Tunisie'}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">Aucun produit pour le moment</p>
              <Link href="/listings/new" className="inline-block mt-4 bg-red-600 text-white px-6 py-2 rounded-full font-semibold hover:bg-red-700">
                Soyez le premier a vendre
              </Link>
            </div>
          )}
        </div>
      </section>

      <section className="py-16 bg-gradient-to-r from-red-600 to-red-700 text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-4">Commencez a vendre sur HanoutTN</h2>
          <p className="text-xl text-red-100 mb-8">
            Rejoignez des milliers de vendeurs en Tunisie. C'est gratuit et facile
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/listings/new" className="bg-white text-red-700 px-8 py-4 rounded-full font-bold text-lg hover:bg-gray-100 transition-all shadow-lg">
              Creer une annonce
            </Link>
            <Link href="/auth/signup" className="bg-transparent border-2 border-white text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-white/10 transition-all">
              Creer un compte
            </Link>
          </div>
        </div>
      </section>

      <footer className="bg-gray-900 text-gray-400 py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
            <div>
              <h3 className="text-white font-bold text-lg mb-4">HanoutTN</h3>
              <p className="text-sm">Le plus grand marketplace en Tunisie. Achetez et vendez facilement.</p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Categories</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/marketplace?category=electronics-phones" className="hover:text-white">Electronique</Link></li>
                <li><Link href="/marketplace?category=vehicles" className="hover:text-white">Voitures</Link></li>
                <li><Link href="/marketplace?category=real-estate" className="hover:text-white">Immobilier</Link></li>
                <li><Link href="/marketplace?category=fashion-clothing" className="hover:text-white">Mode</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Aide</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/contact" className="hover:text-white">Contact</Link></li>
                <li><Link href="/about" className="hover:text-white">A propos</Link></li>
                <li><Link href="#" className="hover:text-white">FAQ</Link></li>
                <li><Link href="#" className="hover:text-white">Conditions</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Contact</h4>
              <div className="space-y-2 text-sm">
                <p>Gafsa, Tunisie</p>
                <p>contact@hanouttn.tn</p>
                <p>+216 12 345 678</p>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center">
            <p>2024 HanoutTN. Tous droits reserves.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
