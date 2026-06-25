import { create } from 'zustand';

const useStore = create((set) => ({
  // Cart State
  cart: [],
  addToCart: (item) => set((state) => {
    const existing = state.cart.find(i => i.id === item.id);
    if (existing) {
      return { cart: state.cart.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i) };
    }
    return { cart: [...state.cart, { ...item, quantity: 1 }] };
  }),
  removeFromCart: (itemId) => set((state) => ({
    cart: state.cart.filter(i => i.id !== itemId)
  })),
  updateQuantity: (itemId, quantity) => set((state) => ({
    cart: quantity === 0 
      ? state.cart.filter(i => i.id !== itemId)
      : state.cart.map(i => i.id === itemId ? { ...i, quantity } : i)
  })),
  clearCart: () => set({ cart: [] }),
  
  // Table info (for QR code scan)
  tableNumber: null,
  setTableNumber: (num) => set({ tableNumber: num }),

  // Order state (current active order for customer)
  currentOrder: null,
  setCurrentOrder: (order) => set({ currentOrder: order }),

  // Auth State (for Admin/Kitchen)
  user: null,
  setUser: (user) => set({ user }),

  // Multi-vendor public state
  currentRestaurant: null,
  setCurrentRestaurant: (restaurant) => set({ currentRestaurant: restaurant }),

  // Admin/Restaurant Profile state
  restaurantProfile: { id: 'default-restaurant-id', name: 'KFC' }, // Used for admin dashboard actions
  setRestaurantProfile: (profile) => set({ restaurantProfile: profile }),

  // Global Admin Search and Manual Refresh
  adminSearchQuery: '',
  setAdminSearchQuery: (query) => set({ adminSearchQuery: query }),
  refreshTrigger: 0,
  triggerRefresh: () => set((state) => ({ refreshTrigger: state.refreshTrigger + 1 })),
}));

export default useStore;
