import React, { createContext, useContext, useEffect, useState } from 'react';
import type {
  AppState,
  AvailabilityStatus,
  ApprovalStatus,
  CropListing,
  EnquiryStatus,
  MarketPrice,
  Order,
  OrderStatus,
  PaymentMethod,
  PriceUnit,
  User,
  UserRole,
} from '../types';
import { DEMO_PASSWORD_HASH, SEED_STATE } from '../data/seedData';

const STORAGE_KEY = 'farmerconnect_state_v2';
const LEGACY_STORAGE_KEYS = ['farmerconnect_state_v1'];
const LAST_EMAIL_KEY = 'farmerconnect_last_email';
const SEED_EMAILS = new Set(SEED_STATE.users.map((u) => u.email.toLowerCase()));

async function sha256(text: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(text);
    const buf = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return text === 'password' ? DEMO_PASSWORD_HASH : `plain_${text}`;
}

export function formatWhatsAppUrl(phone: string, cropName: string): string {
  const digits = phone.replace(/\D/g, '');
  const full = digits.length === 10 ? `91${digits}` : digits;
  const text = encodeURIComponent(
    `Hello, I saw your listing for ${cropName} on FarmerConnect and would like to enquire.`
  );
  return `https://wa.me/${full}?text=${text}`;
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(amount);
}

interface RegisterPayload {
  name: string;
  email: string;
  phone: string;
  password: string;
  address: string;
  role: 'farmer' | 'buyer';
  village?: string;
  district?: string;
  state?: string;
  location?: string;
}

interface CropPayload {
  crop_name: string;
  category: string;
  quantity: number;
  unit: PriceUnit;
  price: number;
  image: string | null;
  location: string;
  district: string;
  description: string;
  availability_status?: AvailabilityStatus;
}

interface StoreContextValue {
  state: AppState;
  currentUser: User | null;
  lastEmail: string;
  toast: string | null;
  notify: (msg: string) => void;
  login: (email: string, password: string, expectedRole?: UserRole) => Promise<{ ok: boolean; error?: string; user?: User }>;
  logout: () => void;
  register: (payload: RegisterPayload) => Promise<{ ok: boolean; error?: string; code?: 'email_exists'; user?: User }>;
  addCrop: (payload: CropPayload) => { ok: boolean; error?: string };
  updateCrop: (cropId: number, payload: Partial<CropPayload>) => void;
  deleteCrop: (cropId: number) => void;
  setCropApproval: (cropId: number, status: ApprovalStatus) => void;
  toggleUserStatus: (userId: number) => void;
  addCategory: (name: string) => void;
  deleteCategory: (categoryId: number) => void;
  addMarketPrice: (entry: Omit<MarketPrice, 'price_id'>) => void;
  deleteMarketPrice: (priceId: number) => void;
  sendEnquiry: (cropId: number, message: string) => { ok: boolean; error?: string };
  updateEnquiryStatus: (enquiryId: number, status: EnquiryStatus) => void;
  placeOrder: (payload: {
    cropId: number;
    quantity: number;
    deliveryAddress: string;
    paymentMethod: PaymentMethod;
  }) => { ok: boolean; error?: string; order?: Order };
  updateOrderStatus: (orderId: number, status: OrderStatus) => void;
  updateFarmerProfile: (payload: { phone: string; address: string; village: string; district: string; state: string }) => void;
  compareIds: number[];
  toggleCompare: (cropId: number) => void;
  clearCompare: () => void;
  resetDemoData: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function mergeCustomAccounts(base: AppState, source: AppState): AppState {
  const existingEmails = new Set(base.users.map((u) => u.email.toLowerCase()));
  const customUsers = (source.users ?? []).filter(
    (u) => !SEED_EMAILS.has(u.email.toLowerCase()) && !existingEmails.has(u.email.toLowerCase())
  );
  if (customUsers.length === 0) return base;

  const users = [...base.users];
  const farmers = [...base.farmers];
  const buyers = [...base.buyers];

  let nextUserId = Math.max(0, ...users.map((u) => u.user_id)) + 1;
  let nextFarmerId = Math.max(0, ...farmers.map((f) => f.farmer_id)) + 1;
  let nextBuyerId = Math.max(0, ...buyers.map((b) => b.buyer_id)) + 1;

  for (const oldUser of customUsers) {
    const newUid = nextUserId++;
    users.push({ ...oldUser, user_id: newUid });
    if (oldUser.role === 'farmer') {
      const oldFarmer = (source.farmers ?? []).find((f) => f.user_id === oldUser.user_id);
      if (oldFarmer) {
        farmers.push({ ...oldFarmer, farmer_id: nextFarmerId++, user_id: newUid });
      }
    } else if (oldUser.role === 'buyer') {
      const oldBuyer = (source.buyers ?? []).find((b) => b.user_id === oldUser.user_id);
      if (oldBuyer) {
        buyers.push({ ...oldBuyer, buyer_id: nextBuyerId++, user_id: newUid });
      }
    }
  }

  return { ...base, users, farmers, buyers };
}

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    let current: AppState = SEED_STATE;
    if (raw) {
      const parsed = JSON.parse(raw) as AppState;
      if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.crops)) {
        current = {
          ...parsed,
          orders: Array.isArray(parsed.orders) ? parsed.orders : [],
        };
      }
    }
    // Migrate any user-registered accounts from legacy storage keys so buyers never lose accounts
    for (const legacyKey of LEGACY_STORAGE_KEYS) {
      const legacyRaw = localStorage.getItem(legacyKey);
      if (legacyRaw) {
        const legacyParsed = JSON.parse(legacyRaw) as AppState;
        if (legacyParsed && Array.isArray(legacyParsed.users)) {
          current = mergeCustomAccounts(current, legacyParsed);
        }
      }
    }
    return current;
  } catch {
    return SEED_STATE;
  }
}

function loadLastEmail(): string {
  try {
    return localStorage.getItem(LAST_EMAIL_KEY) ?? '';
  } catch {
    return '';
  }
}

function saveLastEmail(email: string) {
  try {
    localStorage.setItem(LAST_EMAIL_KEY, email.trim().toLowerCase());
  } catch {
    // ignore storage errors
  }
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(loadState);
  const [lastEmail, setLastEmail] = useState<string>(loadLastEmail);
  const [toast, setToast] = useState<string | null>(null);
  const [compareIds, setCompareIds] = useState<number[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3600);
  };

  const currentUser = state.users.find((u) => u.user_id === state.currentUserId) ?? null;

  const login: StoreContextValue['login'] = async (email, password, expectedRole) => {
    const normalized = email.trim().toLowerCase();
    const user = state.users.find((u) => u.email.toLowerCase() === normalized);
    if (!user) return { ok: false, error: 'No account found with this email. Please register once first.' };
    const hash = await sha256(password);
    if (hash !== user.passwordHash) return { ok: false, error: 'Incorrect password.' };
    if (user.status === 'suspended') return { ok: false, error: 'This account has been suspended by the administrator.' };
    if (expectedRole === 'admin' && user.role !== 'admin') {
      return { ok: false, error: 'This account is not an administrator account.' };
    }
    saveLastEmail(normalized);
    setLastEmail(normalized);
    setState((prev) => ({ ...prev, currentUserId: user.user_id }));
    notify(`Signed in as ${user.name}.`);
    return { ok: true, user };
  };

  const logout = () => {
    setState((prev) => ({ ...prev, currentUserId: null }));
    notify('You have been signed out.');
  };

  const register: StoreContextValue['register'] = async (payload) => {
    const email = payload.email.trim().toLowerCase();
    if (!payload.name.trim() || !email.includes('@') || !payload.phone.trim() || payload.password.length < 6) {
      return { ok: false, error: 'Please complete all fields (password min 6 characters).' };
    }
    if (state.users.some((u) => u.email.toLowerCase() === email)) {
      return {
        ok: false,
        code: 'email_exists',
        error: 'This email is already registered. Please sign in with your email and password.',
      };
    }
    const passwordHash = await sha256(payload.password);
    const today = new Date().toISOString().slice(0, 10);
    const nextUserId = Math.max(0, ...state.users.map((u) => u.user_id)) + 1;
    const newUser: User = {
      user_id: nextUserId,
      name: payload.name.trim(),
      email,
      phone: payload.phone.trim(),
      passwordHash,
      address: payload.address.trim(),
      role: payload.role,
      status: 'active',
      created_at: today,
    };

    setState((prev) => {
      if (payload.role === 'farmer') {
        const nextFarmerId = Math.max(0, ...prev.farmers.map((f) => f.farmer_id)) + 1;
        return {
          ...prev,
          users: [...prev.users, newUser],
          farmers: [
            ...prev.farmers,
            {
              farmer_id: nextFarmerId,
              user_id: nextUserId,
              village: (payload.village || '').trim() || 'Local Village',
              district: (payload.district || '').trim() || 'Mandya',
              state: (payload.state || '').trim() || 'Karnataka',
            },
          ],
          currentUserId: nextUserId,
        };
      }
      const nextBuyerId = Math.max(0, ...prev.buyers.map((b) => b.buyer_id)) + 1;
      return {
        ...prev,
        users: [...prev.users, newUser],
        buyers: [
          ...prev.buyers,
          {
            buyer_id: nextBuyerId,
            user_id: nextUserId,
            location: (payload.location || payload.address).trim(),
            buyer_type: 'Registered Buyer',
          },
        ],
        currentUserId: nextUserId,
      };
    });
    saveLastEmail(email);
    setLastEmail(email);
    notify(`Registration complete, ${payload.name.trim()}! Next time, just sign in with your email and password.`);
    return { ok: true, user: newUser };
  };

  const addCrop: StoreContextValue['addCrop'] = (payload) => {
    if (!currentUser || currentUser.role !== 'farmer') {
      return { ok: false, error: 'Only registered farmers can add crop listings.' };
    }
    const farmer = state.farmers.find((f) => f.user_id === currentUser.user_id);
    if (!farmer) return { ok: false, error: 'Farmer profile not found.' };
    const nextId = Math.max(0, ...state.crops.map((c) => c.crop_id)) + 1;
    const newCrop: CropListing = {
      crop_id: nextId,
      farmer_id: farmer.farmer_id,
      crop_name: payload.crop_name.trim(),
      category: payload.category,
      quantity: payload.quantity,
      unit: payload.unit,
      price: payload.price,
      image: payload.image,
      location: payload.location.trim(),
      district: payload.district.trim(),
      description: payload.description.trim(),
      availability_status: payload.availability_status ?? 'available',
      approval_status: 'pending',
      created_at: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({ ...prev, crops: [newCrop, ...prev.crops] }));
    notify('Crop listing submitted for admin approval.');
    return { ok: true };
  };

  const updateCrop: StoreContextValue['updateCrop'] = (cropId, payload) => {
    setState((prev) => ({
      ...prev,
      crops: prev.crops.map((c) => (c.crop_id === cropId ? { ...c, ...payload } : c)),
    }));
    notify('Crop listing updated.');
  };

  const deleteCrop = (cropId: number) => {
    setState((prev) => ({
      ...prev,
      crops: prev.crops.filter((c) => c.crop_id !== cropId),
      enquiries: prev.enquiries.filter((e) => e.crop_id !== cropId),
    }));
    setCompareIds((prev) => prev.filter((id) => id !== cropId));
    notify('Crop listing removed.');
  };

  const setCropApproval = (cropId: number, status: ApprovalStatus) => {
    setState((prev) => ({
      ...prev,
      crops: prev.crops.map((c) => (c.crop_id === cropId ? { ...c, approval_status: status } : c)),
    }));
    notify(`Listing marked as ${status}.`);
  };

  const toggleUserStatus = (userId: number) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.user_id === userId && u.role !== 'admin'
          ? { ...u, status: u.status === 'active' ? 'suspended' : 'active' }
          : u
      ),
    }));
    notify('User account status updated.');
  };

  const addCategory = (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    if (state.categories.some((c) => c.category_name.toLowerCase() === trimmed.toLowerCase())) {
      notify('Category already exists.');
      return;
    }
    setState((prev) => ({
      ...prev,
      categories: [
        ...prev.categories,
        {
          category_id: Math.max(0, ...prev.categories.map((c) => c.category_id)) + 1,
          category_name: trimmed,
        },
      ],
    }));
    notify(`Added category "${trimmed}".`);
  };

  const deleteCategory = (categoryId: number) => {
    setState((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c.category_id !== categoryId),
    }));
    notify('Category removed.');
  };

  const addMarketPrice = (entry: Omit<MarketPrice, 'price_id'>) => {
    setState((prev) => ({
      ...prev,
      marketPrices: [
        { ...entry, price_id: Math.max(0, ...prev.marketPrices.map((p) => p.price_id)) + 1 },
        ...prev.marketPrices,
      ],
    }));
    notify('Market price record added.');
  };

  const deleteMarketPrice = (priceId: number) => {
    setState((prev) => ({
      ...prev,
      marketPrices: prev.marketPrices.filter((p) => p.price_id !== priceId),
    }));
    notify('Market price record removed.');
  };

  const sendEnquiry: StoreContextValue['sendEnquiry'] = (cropId, message) => {
    if (!currentUser || currentUser.role !== 'buyer') {
      return { ok: false, error: 'Please sign in as a buyer to send an enquiry.' };
    }
    const buyer = state.buyers.find((b) => b.user_id === currentUser.user_id);
    const crop = state.crops.find((c) => c.crop_id === cropId);
    if (!buyer || !crop) return { ok: false, error: 'Crop or buyer profile not found.' };
    if (!message.trim()) return { ok: false, error: 'Please write a short enquiry message.' };
    setState((prev) => ({
      ...prev,
      enquiries: [
        {
          enquiry_id: Math.max(0, ...prev.enquiries.map((e) => e.enquiry_id)) + 1,
          buyer_id: buyer.buyer_id,
          farmer_id: crop.farmer_id,
          crop_id: crop.crop_id,
          message: message.trim(),
          enquiry_status: 'new',
          created_at: new Date().toISOString().slice(0, 10),
        },
        ...prev.enquiries,
      ],
    }));
    notify('Enquiry sent directly to the farmer.');
    return { ok: true };
  };

  const updateEnquiryStatus = (enquiryId: number, status: EnquiryStatus) => {
    setState((prev) => ({
      ...prev,
      enquiries: prev.enquiries.map((e) => (e.enquiry_id === enquiryId ? { ...e, enquiry_status: status } : e)),
    }));
    notify(`Enquiry marked ${status}.`);
  };

  const placeOrder: StoreContextValue['placeOrder'] = (payload) => {
    if (!currentUser || currentUser.role !== 'buyer') {
      return { ok: false, error: 'Please sign in as a buyer to place an order.' };
    }
    const buyer = state.buyers.find((b) => b.user_id === currentUser.user_id);
    const crop = state.crops.find((c) => c.crop_id === payload.cropId);
    if (!buyer || !crop) return { ok: false, error: 'Crop or buyer profile not found.' };
    if (crop.availability_status === 'sold' || crop.quantity <= 0) {
      return { ok: false, error: 'This crop is currently sold out.' };
    }
    const qty = Number(payload.quantity);
    if (!Number.isFinite(qty) || qty <= 0) {
      return { ok: false, error: 'Please enter a valid quantity.' };
    }
    if (qty > crop.quantity) {
      return { ok: false, error: `Only ${crop.quantity} ${crop.unit} available in stock.` };
    }
    const address = payload.deliveryAddress.trim();
    if (!address) {
      return { ok: false, error: 'Please enter a delivery or pickup address.' };
    }

    const nextOrderId = Math.max(0, ...(state.orders ?? []).map((o) => o.order_id)) + 1;
    const newOrder: Order = {
      order_id: nextOrderId,
      crop_id: crop.crop_id,
      buyer_id: buyer.buyer_id,
      farmer_id: crop.farmer_id,
      quantity: qty,
      unit: crop.unit,
      unit_price: crop.price,
      total_amount: Math.round(qty * crop.price * 100) / 100,
      delivery_address: address,
      payment_method: payload.paymentMethod,
      order_status: 'pending',
      created_at: new Date().toISOString().slice(0, 10),
    };

    const remaining = Math.max(0, Math.round((crop.quantity - qty) * 100) / 100);
    const nextStatus: AvailabilityStatus =
      remaining === 0
        ? 'sold'
        : remaining <= (crop.unit === 'kg' ? 50 : 5)
          ? 'low_stock'
          : 'available';

    setState((prev) => ({
      ...prev,
      orders: [newOrder, ...(prev.orders ?? [])],
      crops: prev.crops.map((c) =>
        c.crop_id === crop.crop_id
          ? { ...c, quantity: remaining, availability_status: nextStatus }
          : c
      ),
    }));
    notify(`Order #${nextOrderId} placed for ${qty} ${crop.unit} of ${crop.crop_name}!`);
    return { ok: true, order: newOrder };
  };

  const updateOrderStatus = (orderId: number, status: OrderStatus) => {
    setState((prev) => ({
      ...prev,
      orders: (prev.orders ?? []).map((o) =>
        o.order_id === orderId ? { ...o, order_status: status } : o
      ),
    }));
    notify(`Order #${orderId} marked ${status}.`);
  };

  const updateFarmerProfile: StoreContextValue['updateFarmerProfile'] = (payload) => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.user_id === currentUser.user_id ? { ...u, phone: payload.phone.trim(), address: payload.address.trim() } : u
      ),
      farmers: prev.farmers.map((f) =>
        f.user_id === currentUser.user_id
          ? {
              ...f,
              village: payload.village.trim(),
              district: payload.district.trim(),
              state: payload.state.trim(),
            }
          : f
      ),
    }));
    notify('Farmer profile updated.');
  };

  const toggleCompare = (cropId: number) => {
    setCompareIds((prev) => {
      if (prev.includes(cropId)) return prev.filter((id) => id !== cropId);
      if (prev.length >= 3) {
        notify('You can compare up to 3 crops at once.');
        return prev;
      }
      return [...prev, cropId];
    });
  };

  const clearCompare = () => setCompareIds([]);

  const resetDemoData = () => {
    setState((prev) => {
      const preserved = mergeCustomAccounts(SEED_STATE, prev);
      return { ...preserved, currentUserId: prev.currentUserId };
    });
    setCompareIds([]);
    notify('Sample data reset. Registered accounts were preserved.');
  };

  return (
    <StoreContext.Provider
      value={{
        state,
        currentUser,
        lastEmail,
        toast,
        notify,
        login,
        logout,
        register,
        addCrop,
        updateCrop,
        deleteCrop,
        setCropApproval,
        toggleUserStatus,
        addCategory,
        deleteCategory,
        addMarketPrice,
        deleteMarketPrice,
        sendEnquiry,
        updateEnquiryStatus,
        placeOrder,
        updateOrderStatus,
        updateFarmerProfile,
        compareIds,
        toggleCompare,
        clearCompare,
        resetDemoData,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
