'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  X,
  MapPin,
  Loader2,
  Image as ImageIcon,
  DollarSign,
  Tag,
  FileText,
  Package,
} from 'lucide-react';
import { getCurrentUser } from '@/lib/supabase/client';
import { createListing } from '@/lib/api/listings';
import { getCategories } from '@/lib/api/categories';
import type { ListingCondition, Category, GeoPoint } from '@/types';

interface ListingFormProps {
  userId?: string;
  onSuccess?: () => void;
}

const CONDITIONS: { value: ListingCondition; label: string; description: string }[] = [
  { value: 'new', label: 'New', description: 'Brand new, never used' },
  { value: 'like-new', label: 'Like New', description: 'Used once or twice' },
  { value: 'good', label: 'Good', description: 'Minor wear, works perfectly' },
  { value: 'fair', label: 'Fair', description: 'Visible wear, still works' },
  { value: 'poor', label: 'Poor', description: 'May need repairs' },
];

const MAIN_PLACES: { name: string; location: GeoPoint }[] = [
  { name: 'Moulares, Gafsa', location: { lat: 34.204, lng: 8.273 } },
  { name: 'Redeyef, Gafsa', location: { lat: 34.382, lng: 8.156 } },
];

export default function ListingForm({ userId, onSuccess }: ListingFormProps) {
  const router = useRouter();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [currency, setCurrency] = useState('TND');
  const [condition, setCondition] = useState<ListingCondition>('good');
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [images, setImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [address, setAddress] = useState('Moulares, Gafsa');
  const [location, setLocation] = useState<GeoPoint | null>(MAIN_PLACES[0].location);

  const [categories, setCategories] = useState<Category[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const completionSteps = [
    images.length > 0,
    title.trim().length > 3,
    !!price && parseFloat(price) > 0,
    !!categoryId,
    address.trim().length > 2,
  ];
  const completion = Math.round((completionSteps.filter(Boolean).length / completionSteps.length) * 100);

  useEffect(() => {
    const fetchCategories = async () => {
      const { data } = await getCategories();
      setCategories(data);
    };
    fetchCategories();
  }, []);

  const handleImageSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files || []);
      if (files.length + images.length > 5) {
        setError('Maximum 5 images allowed');
        return;
      }

      const newPreviews = files.map((file) => URL.createObjectURL(file));
      setImagePreviews((prev) => [...prev, ...newPreviews]);
      setImages((prev) => [...prev, ...files]);
    },
    [images]
  );

  const removeImage = useCallback((index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const setMainPlace = (placeName: string) => {
    const selected = MAIN_PLACES.find((place) => place.name === placeName);
    if (!selected) {
      return;
    }
    setAddress(selected.name);
    setLocation(selected.location);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      if (!title.trim()) {
        throw new Error('Title is required');
      }
      if (!price || parseFloat(price) <= 0) {
        throw new Error('Valid price is required');
      }
      if (images.length === 0) {
        throw new Error('At least one image is required');
      }

      let sellerId = userId;
      if (!sellerId) {
        const user = await getCurrentUser();
        if (!user) {
          router.push('/auth/login?redirect=/listings/new');
          return;
        }
        sellerId = user.id;
      }

      const { data: listing, error: createError } = await createListing(
        {
          seller_id: sellerId,
          title: title.trim(),
          description: description.trim() || undefined,
          price: parseFloat(price),
          currency,
          condition,
          category_id: categoryId || undefined,
          location: location ? `POINT(${location.lng} ${location.lat})` : undefined,
          address: address.trim() || undefined,
        },
        images
      );

      if (createError) {
        throw createError;
      }

      if (onSuccess) {
        onSuccess();
      } else {
        router.push(`/listings/${listing?.id}`);
      }
    } catch (err) {
      console.error('Error creating listing:', err);
      setError(err instanceof Error ? err.message : 'Failed to create listing');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenLocationPicker = () => {
    const defaultCoords = MAIN_PLACES[0].location;

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
          setAddress('Current Location');
        },
        () => {
          setLocation(defaultCoords);
          setAddress(MAIN_PLACES[0].name);
        }
      );
    } else {
      setLocation(defaultCoords);
      setAddress(MAIN_PLACES[0].name);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">{error}</div>}

      <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-4">
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm font-medium text-emerald-900">Listing completion</p>
          <span className="text-sm font-bold text-emerald-800">{completion}%</span>
        </div>
        <div className="h-2 bg-emerald-100 rounded-full overflow-hidden">
          <div className="h-full bg-emerald-700 transition-all" style={{ width: `${completion}%` }} />
        </div>
        <p className="text-xs text-emerald-800 mt-2">Tip: add clear photos + exact location to get faster messages.</p>
      </div>

      <div className="space-y-2 rounded-xl border bg-white p-4">
        <label className="block text-sm font-medium text-gray-700">
          Photos <span className="text-red-500">*</span>
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {imagePreviews.map((preview, index) => (
            <div key={index} className="relative aspect-square rounded-lg overflow-hidden border">
              <img src={preview} alt={`Preview ${index + 1}`} className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => removeImage(index)}
                className="absolute top-2 right-2 bg-black/50 hover:bg-black/70 text-white rounded-full p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
          {images.length < 5 && (
            <label className="aspect-square rounded-lg border-2 border-dashed border-amber-300 hover:border-amber-400 flex flex-col items-center justify-center cursor-pointer transition-colors">
              <input type="file" accept="image/*" multiple onChange={handleImageSelect} className="hidden" />
              <ImageIcon className="w-8 h-8 text-gray-400" />
              <span className="text-xs text-gray-500 mt-1">Add Photo</span>
            </label>
          )}
        </div>
        <p className="text-sm text-gray-500">Add up to 5 photos. First photo will be the cover.</p>
      </div>

      <div className="space-y-2 rounded-xl border bg-white p-4">
        <label htmlFor="title" className="block text-sm font-medium text-gray-700">
          Title <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What are you selling?"
            maxLength={100}
            required
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-600 focus:border-transparent"
          />
        </div>
        <label htmlFor="price" className="block text-sm font-medium text-gray-700">
          Price <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="number"
            id="price"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="0.00"
            min="0"
            step="0.01"
            required
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-600 focus:border-transparent"
          />
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-amber-50 border border-amber-100 rounded py-1 px-2 text-sm"
          >
            <option value="TND">TND (DT)</option>
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
            <option value="GBP">GBP</option>
          </select>
        </div>
        <label htmlFor="category" className="block text-sm font-medium text-gray-700">
          Category
        </label>
        <select
          id="category"
          value={categoryId || ''}
          onChange={(e) => setCategoryId(e.target.value ? Number(e.target.value) : null)}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-600 focus:border-transparent"
        >
          <option value="">Select a category</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.parent_id ? '-- ' : ''}
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2 rounded-xl border bg-white p-4">
        <label className="block text-sm font-medium text-gray-700">
          Condition <span className="text-red-500">*</span>
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
          {CONDITIONS.map((cond) => (
            <button
              key={cond.value}
              type="button"
              onClick={() => setCondition(cond.value)}
              className={`p-3 rounded-lg border text-left transition-all ${
                condition === cond.value
                  ? 'border-emerald-600 bg-emerald-50 ring-2 ring-emerald-600'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="font-medium text-sm">{cond.label}</div>
              <div className="text-xs text-gray-500">{cond.description}</div>
            </button>
          ))}
        </div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700">
          Description
        </label>
        <div className="relative">
          <FileText className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe your item..."
            rows={4}
            maxLength={2000}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-600 focus:border-transparent resize-none"
          />
        </div>
      </div>

      <div className="space-y-2 rounded-xl border bg-white p-4">
        <label htmlFor="address" className="block text-sm font-medium text-gray-700">
          Location
        </label>
        <div className="flex flex-wrap gap-2 mb-2">
          {MAIN_PLACES.map((place) => (
            <button
              key={place.name}
              type="button"
              onClick={() => setMainPlace(place.name)}
              className="px-3 py-1.5 text-xs rounded-full bg-amber-100 text-amber-900 hover:bg-amber-200"
            >
              {place.name}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              id="address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Moulares or Redeyef - enter your address"
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-600 focus:border-transparent"
            />
          </div>
          <button
            type="button"
            onClick={handleOpenLocationPicker}
            className="px-4 py-3 bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center gap-2 transition-colors"
          >
            <MapPin className="w-5 h-5" />
            <span className="hidden sm:inline">Use GPS</span>
          </button>
        </div>
        {location && (
          <p className="text-sm text-emerald-700">
            Location set: {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
          </p>
        )}
      </div>

      <div className="pt-4">
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-4 bg-emerald-700 hover:bg-emerald-800 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Creating Listing...
            </>
          ) : (
            <>
              <Package className="w-5 h-5" />
              Create Listing
            </>
          )}
        </button>
      </div>
    </form>
  );
}
