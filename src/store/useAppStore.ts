import { create } from 'zustand';
import type { Pet, Groomer, Order } from '../../shared/types';

interface AppState {
  currentUser: {
    id: string;
    name: string;
    avatar: string;
    role: 'owner' | 'groomer';
  } | null;

  currentPet: Pet | null;
  pets: Pet[];
  groomers: Groomer[];
  orders: Order[];

  setCurrentUser: (user: any) => void;
  setCurrentPet: (pet: Pet | null) => void;
  setPets: (pets: Pet[]) => void;
  setGroomers: (groomers: Groomer[]) => void;
  setOrders: (orders: Order[]) => void;

  addPet: (pet: Pet) => void;
  updatePet: (pet: Pet) => void;
  addOrder: (order: Order) => void;
  updateOrder: (order: Order) => void;
}

export const useAppStore = create<AppState>((set) => ({
  currentUser: {
    id: 'user_001',
    name: '小明',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop',
    role: 'owner'
  },
  currentPet: null,
  pets: [],
  groomers: [],
  orders: [],

  setCurrentUser: (user) => set({ currentUser: user }),
  setCurrentPet: (pet) => set({ currentPet: pet }),
  setPets: (pets) => set({ pets }),
  setGroomers: (groomers) => set({ groomers }),
  setOrders: (orders) => set({ orders }),

  addPet: (pet) => set((state) => ({ pets: [...state.pets, pet] })),
  updatePet: (pet) => set((state) => ({
    pets: state.pets.map(p => p.id === pet.id ? pet : p)
  })),
  addOrder: (order) => set((state) => ({ orders: [order, ...state.orders] })),
  updateOrder: (order) => set((state) => ({
    orders: state.orders.map(o => o.id === order.id ? order : o)
  }))
}));
