'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  LogOut, 
  ShoppingBag, 
  Heart, 
  Settings,
  Edit,
  Plus,
  Package,
  Loader2,
  Trash2,
  Eye,
  Star,
  MessageCircle,
  WhatsApp
} from 'lucide-react';
import { supabase, getCurrentUser } from '@/lib/supabase/client';
import { getListingsBySeller, deleteListing } from '@/lib/api/listings';
import type { Profile, Listing } from '@/types';

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [favorites, setFavorites] = useState<any[]>([]);  // NEW: Favorites
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('listings');
  const [settingsForm, setSettingsForm] = useState({
    full_name: '',
    username: '',
    phone: '',
    bio: '',
  });

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      router.push('/auth/login');
      return;
    }
    setUser(currentUser);
    
    // Fetch profile
    const { data: profileData } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', currentUser.id)
      .single();
    
    if (profileData) {
      setProfile(profileData);
      setSettingsForm({
        full_name: profileData.full_name || '',
        username: profileData.username || '',
        phone: profileData.phone || '',
        bio: profileData.bio || '',
      });
    }

    // Fetch user's listings
    const { data: listingsData } = await getListingsBySeller(currentUser.id);
    setListings(listingsData || []);
    
    // Fetch user's orders (as buyer)
    const { data: ordersData } = await supabase
      .from('orders')
      .select('*, order_items(*, listings(*))')
      .eq('buyer_id', currentUser.id)
      .order('created_at', { ascending: false });
    setOrders(ordersData || []);
    
    // Fetch user's favorites
    const { data: favoritesData } = await supabase
      .from('favorites')
      .select('*, listings(*)')
      .eq('user_id', currentUser.id)
      .order('created_at', { ascending: false });
    setFavorites(favoritesData || []);
    
    setIsLoading(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/');
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const { data, error } = await supabase
      .from('profiles')
      .update({
        full_name: settingsForm.full_name,
        username: settingsForm.username,
        phone: settingsForm.phone,
        bio: settingsForm.bio,
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id)
      .select('*')
      .single();

    if (error) {
      alert('Failed to save settings: ' + error.message);
      return;
    }

    setProfile(data);
    alert('Settings updated');
  };

  // Delete a listing
  const handleDeleteListing = async (listingId: string) => {
    if (!confirm('Are you sure you want to delete this listing? This action cannot be undone.')) {
      return;
    }
    
    try {
      const { success, error } = await deleteListing(listingId);
      if (error) {
        alert('Failed to delete listing: ' + error.message);
        return;
      }
      
      // Remove from local state
      setListings(listings.filter(l => l.id !== listingId));
      alert('Listing deleted successfully!');
    } catch (err) {
      console.error('Delete error:', err);
      alert('Failed to delete listing');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-red-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header - Tunisia Theme */}
      <div className="bg-gradient-to-r from-red-600 via-red-700 to-red-800 text-white py-12 shadow-lg">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center gap-6">
            {/* Avatar */}
            <div className="relative">
              {profile?.avatar_url ? (
                <img 
                  src={profile.avatar_url} 
                  alt={profile.full_name || 'Profile'}
                  className="w-32 h-32 rounded-full object-cover border-4 border-white/30 shadow-xl"
                />
              ) : (
                <div className="w-32 h-32 rounded-full bg-white flex items-center justify-center border-4 border-white/30 shadow-xl">
                  <User className="w-16 h-16 text-red-600" />
                </div>
              )}
              <button className="absolute bottom-0 right-0 bg-white text-red-600 p-2 rounded-full hover:bg-gray-100 transition-colors shadow-lg">
                <Edit className="w-4 h-4" />
              </button>
            </div>

            {/* Info */}
            <div className="text-center md:text-left flex-1">
              <h1 className="text-3xl font-bold">{profile?.full_name || 'Your Name'}</h1>
              <p className="text-white/80">{profile?.username || '@username'}</p>
              <div className="flex flex-wrap justify-center md:justify-start gap-4 mt-4 text-white/80">
                {profile?.phone && (
                  <span className="flex items-center gap-1">
                    <Phone className="w-4 h-4" />
                    {profile.phone}
                  </span>
                )}
                {user?.email && (
                  <span className="flex items-center gap-1">
                    <Mail className="w-4 h-4" />
                    {user.email}
                  </span>
                )}
              </div>
            </div>

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-6 py-3 bg-white/20 hover:bg-white/30 rounded-xl transition-colors backdrop-blur-sm"
            >
              <LogOut className="w-5 h-5" />
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Tabs */}
        <div className="flex gap-4 mb-8 border-b">
          <button
            onClick={() => setActiveTab('listings')}
            className={`flex items-center gap-2 px-6 py-3 font-medium border-b-2 transition-colors ${
              activeTab === 'listings'
                ? 'border-red-500 text-red-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <ShoppingBag className="w-5 h-5" />
            My Listings ({listings.length})
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`flex items-center gap-2 px-6 py-3 font-medium border-b-2 transition-colors ${
              activeTab === 'orders'
                ? 'border-red-500 text-red-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <Package className="w-5 h-5" />
            Orders ({orders.length})
          </button>
          <button
            onClick={() => setActiveTab('favorites')}
            className={`flex items-center gap-2 px-6 py-3 font-medium border-b-2 transition-colors ${
              activeTab === 'favorites'
                ? 'border-red-500 text-red-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <Heart className="w-5 h-5" />
            Favorites
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`flex items-center gap-2 px-6 py-3 font-medium border-b-2 transition-colors ${
              activeTab === 'settings'
                ? 'border-red-500 text-red-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <Settings className="w-5 h-5" />
            Settings
          </button>
        </div>

        {/* Listings Tab */}
        {activeTab === 'listings' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-slate-900">My Listings</h2>
              <Link
                href="/listings/new"
                className="flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-medium transition-colors"
              >
                <Plus className="w-5 h-5" />
                New Listing
              </Link>
            </div>

            {listings.length > 0 ? (
              <div className="grid md:grid-cols-3 gap-6">
                {listings.map((listing) => (
                  <div key={listing.id} className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-shadow">
                    <div className="aspect-video relative">
                      {listing.images && listing.images[0] ? (
                        <img 
                          src={listing.images[0]} 
                          alt={listing.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                          <Package className="w-12 h-12 text-gray-300" />
                        </div>
                      )}
                      {listing.is_sold && (
                        <div className="absolute top-3 left-3 bg-gray-900 text-white px-3 py-1 rounded-full text-sm">
                          Sold
                        </div>
                      )}
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold text-slate-900 mb-1">{listing.title}</h3>
                      <p className="text-xl font-bold text-red-600">{listing.price} {listing.currency || 'TND'}</p>
                      <div className="flex gap-2 mt-4">
                        <Link
                          href={`/listings/${listing.id}`}
                          className="flex-1 text-center py-2 border border-gray-200 rounded-lg hover:border-red-500 hover:text-red-600 transition-colors flex items-center justify-center gap-1"
                        >
                          <Eye className="w-4 h-4" />
                          View
                        </Link>
                        <Link
                          href={`/listings/${listing.id}/edit`}
                          className="flex-1 text-center py-2 border border-gray-200 rounded-lg hover:border-red-500 hover:text-red-600 transition-colors flex items-center justify-center gap-1"
                        >
                          <Edit className="w-4 h-4" />
                          Edit
                        </Link>
                        <button
                          onClick={() => handleDeleteListing(listing.id)}
                          className="px-3 py-2 border border-red-200 text-red-500 rounded-lg hover:bg-red-50 hover:border-red-500 transition-colors"
                          title="Delete listing"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-16 bg-white rounded-2xl">
                <ShoppingBag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-slate-900 mb-2">No listings yet</h3>
                <p className="text-gray-500 mb-6">Start selling by creating your first listing</p>
                <Link
                  href="/listings/new"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-medium transition-colors"
                >
                  <Plus className="w-5 h-5" />
                  Create Listing
                </Link>
              </div>
            )}
          </div>
        )}

        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <div>
            {orders.length > 0 ? (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div key={order.id} className="bg-white rounded-2xl p-6 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <p className="font-semibold text-slate-900">Order #{order.id.slice(0, 8)}</p>
                        <p className="text-sm text-gray-500">{new Date(order.created_at).toLocaleDateString()}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        order.status === 'completed' ? 'bg-green-100 text-green-700' :
                        order.status === 'shipped' ? 'bg-blue-100 text-blue-700' :
                        order.status === 'processing' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </span>
                    </div>
                    
                    {/* Order Tracking Stepper */}
                    <div className="mb-6 p-4 bg-gray-50 rounded-xl">
                      <p className="text-sm font-medium text-gray-700 mb-3">Order Status</p>
                      <div className="flex items-center justify-between">
                        {/* Step 1: Order Placed */}
                        <div className="flex flex-col items-center">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${order.status !== 'pending' ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-400'}`}>
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                          </div>
                          <span className="text-xs mt-1 text-gray-600">Confirmed</span>
                        </div>
                        {/* Line */}
                        <div className={`flex-1 h-1 mx-2 ${order.status === 'processing' || order.status === 'shipped' || order.status === 'completed' ? 'bg-green-500' : 'bg-gray-200'}`} />
                        {/* Step 2: Processing */}
                        <div className="flex flex-col items-center">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${order.status === 'processing' || order.status === 'shipped' || order.status === 'completed' ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-400'}`}>
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                          </div>
                          <span className="text-xs mt-1 text-gray-600">Processing</span>
                        </div>
                        {/* Line */}
                        <div className={`flex-1 h-1 mx-2 ${order.status === 'shipped' || order.status === 'completed' ? 'bg-green-500' : 'bg-gray-200'}`} />
                        {/* Step 3: Shipped */}
                        <div className="flex flex-col items-center">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${order.status === 'shipped' || order.status === 'completed' ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-400'}`}>
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                            </svg>
                          </div>
                          <span className="text-xs mt-1 text-gray-600">Shipped</span>
                        </div>
                        {/* Line */}
                        <div className={`flex-1 h-1 mx-2 ${order.status === 'completed' ? 'bg-green-500' : 'bg-gray-200'}`} />
                        {/* Step 4: Delivered */}
                        <div className="flex flex-col items-center">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${order.status === 'completed' ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-400'}`}>
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                          </div>
                          <span className="text-xs mt-1 text-gray-600">Delivered</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      {order.order_items?.map((item: any) => (
                        <div key={item.id} className="flex items-center gap-4">
                          {item.listings?.images?.[0] ? (
                            <img src={item.listings.images[0]} alt={item.listings.title} className="w-16 h-16 object-cover rounded-lg" />
                          ) : (
                            <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center">
                              <Package className="w-6 h-6 text-gray-400" />
                            </div>
                          )}
                          <div className="flex-1">
                            <p className="font-medium text-slate-900">{item.listings?.title || 'Product'}</p>
                            <p className="text-sm text-gray-500">Qty: {item.quantity} × {item.price} TND</p>
                          </div>
                          <p className="font-bold text-red-600">{item.quantity * item.price} TND</p>
                        </div>
                      ))}
                    </div>
                    <div className="border-t mt-4 pt-4 flex justify-between items-center">
                      <p className="text-gray-500">Total</p>
                      <p className="text-xl font-bold text-slate-900">{order.total_amount} TND</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-16 bg-white rounded-2xl">
                <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-slate-900 mb-2">No orders yet</h3>
                <p className="text-gray-500 mb-6">When you purchase items, they will appear here</p>
                <Link
                  href="/marketplace"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-medium transition-colors"
                >
                  Start Shopping
                </Link>
              </div>
            )}
          </div>
        )}

        {/* Favorites Tab */}
        {activeTab === 'favorites' && (
          <div>
            <h2 className="text-2xl font-bold text-slate-900 mb-6">My Favorites</h2>
            {favorites.length > 0 ? (
              <div className="grid md:grid-cols-3 gap-6">
                {favorites.map((fav) => (
                  <Link
                    key={fav.id}
                    href={`/listings/${fav.listing_id}`}
                    className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all hover:-translate-y-1"
                  >
                    <div className="aspect-video relative">
                      {fav.listings?.images?.[0] ? (
                        <img 
                          src={fav.listings.images[0]} 
                          alt={fav.listings.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                          <Package className="w-12 h-12 text-gray-300" />
                        </div>
                      )}
                      <button
                        onClick={async (e) => {
                          e.preventDefault();
                          await supabase.from('favorites').delete().eq('id', fav.id);
                          setFavorites(favorites.filter(f => f.id !== fav.id));
                        }}
                        className="absolute top-3 right-3 p-2 bg-white rounded-full shadow-lg text-red-500 hover:bg-red-50"
                      >
                        <Heart className="w-4 h-4 fill-current" />
                      </button>
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold text-slate-900 mb-1 line-clamp-1">{fav.listings?.title}</h3>
                      <p className="text-xl font-bold text-red-600">{fav.listings?.price} {fav.listings?.currency || 'TND'}</p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-16 bg-white rounded-2xl">
                <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-slate-900 mb-2">No favorites yet</h3>
                <p className="text-gray-500">Save items you love to find them easily later</p>
                <Link
                  href="/marketplace"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-medium transition-colors mt-4"
                >
                  Browse Marketplace
                </Link>
              </div>
            )}
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="bg-white rounded-2xl p-8">
            <h2 className="text-2xl font-bold text-slate-900 mb-6">Account Settings</h2>
            
            <form onSubmit={handleSaveSettings} className="space-y-6 max-w-xl">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                <input
                  type="text"
                  value={settingsForm.full_name}
                  onChange={(e) => setSettingsForm({ ...settingsForm, full_name: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-yellow-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Username</label>
                <input
                  type="text"
                  value={settingsForm.username}
                  onChange={(e) => setSettingsForm({ ...settingsForm, username: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-yellow-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">WhatsApp Number</label>
                <input
                  type="tel"
                  value={settingsForm.phone}
                  onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-yellow-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Bio</label>
                <textarea
                  rows={4}
                  value={settingsForm.bio}
                  onChange={(e) => setSettingsForm({ ...settingsForm, bio: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-yellow-500 resize-none"
                  placeholder="Tell us about yourself..."
                ></textarea>
              </div>

              <button
                type="submit"
                className="px-8 py-3 bg-yellow-500 hover:bg-yellow-600 text-white rounded-xl font-medium transition-colors"
              >
                Save Changes
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
