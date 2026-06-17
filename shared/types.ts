export interface Pet {
  id: string;
  ownerId: string;
  name: string;
  breed: string;
  size: 'small' | 'medium' | 'large' | 'extra_large';
  coatType: 'short' | 'medium' | 'long' | 'curly' | 'hairless';
  age: number;
  weight: number;
  healthNotes: string;
  avatar: string;
}

export interface Groomer {
  id: string;
  userId: string;
  name: string;
  avatar: string;
  rating: number;
  reviewCount: number;
  experienceYears: number;
  specialties: string[];
  bio: string;
  status: 'active' | 'suspended';
  badReviewCount: number;
}

export interface ServiceItem {
  id: string;
  groomerId: string;
  name: string;
  description: string;
  basePrice: number;
  sizeMultipliers: Record<string, number>;
  duration: number;
}

export interface TimeSlot {
  id: string;
  groomerId: string;
  date: string;
  startTime: string;
  endTime: string;
  available: boolean;
}

export interface Order {
  id: string;
  ownerId: string;
  groomerId: string;
  petId: string;
  totalPrice: number;
  scheduledDate: string;
  scheduledTime: string;
  status: 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'paid' | 'cancelled';
  checkInTime?: string;
  checkOutTime?: string;
  beforePhotos: string[];
  afterPhotos: string[];
  suppliesUsed: SupplyItem[];
  petStatusNotes: string;
  recurringId?: string;
  createdAt: string;
  serviceIds: string[];
}

export interface SupplyItem {
  name: string;
  type: 'shampoo' | 'conditioner' | 'medicine' | 'other';
  notes: string;
}

export interface Review {
  id: string;
  orderId: string;
  ownerId: string;
  groomerId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface RecurringBooking {
  id: string;
  ownerId: string;
  groomerId: string;
  petId: string;
  serviceIds: string[];
  frequencyWeeks: number;
  dayOfWeek: number;
  timeSlot: string;
  nextBookingDate: string;
  status: 'active' | 'paused' | 'cancelled';
}

export interface PetRecord {
  id: string;
  petId: string;
  orderId: string;
  services: string[];
  supplies: SupplyItem[];
  notes: string;
  date: string;
}

export interface User {
  id: string;
  phone: string;
  name: string;
  avatar: string;
  role: 'owner' | 'groomer';
  createdAt: string;
}
