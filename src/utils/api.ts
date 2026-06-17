import type {
  Groomer, ServiceItem, TimeSlot, Pet, Order,
  Review, RecurringBooking, PetRecord
} from '../../shared/types';

const API_BASE = '/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers
    },
    ...options
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || '请求失败');
  }

  return res.json();
}

export const api = {
  groomers: {
    list: (params?: { minRating?: number; limit?: number; offset?: number }) => {
      const qs = new URLSearchParams();
      if (params?.minRating) qs.set('minRating', String(params.minRating));
      if (params?.limit) qs.set('limit', String(params.limit));
      if (params?.offset) qs.set('offset', String(params.offset));
      return request<Groomer[]>(`/groomers?${qs.toString()}`);
    },

    recommend: (params: { size?: string; coatType?: string; breed?: string }) => {
      return request<(Groomer & { matchScore: number; matchReasons: string[] })[]>(
        '/groomers/recommend',
        {
          method: 'POST',
          body: JSON.stringify(params)
        }
      );
    },

    get: (id: string) => {
      return request<Groomer & { services: ServiceItem[]; reviews: any[]; photos: string[] }>(
        `/groomers/${id}`
      );
    },

    getSchedule: (groomerId: string, date?: string) => {
      const qs = new URLSearchParams();
      if (date) qs.set('date', date);
      return request<TimeSlot[]>(`/groomers/${groomerId}/schedule?${qs.toString()}`);
    },

    getReviews: (groomerId: string, params?: { limit?: number; offset?: number }) => {
      const qs = new URLSearchParams();
      if (params?.limit) qs.set('limit', String(params.limit));
      if (params?.offset) qs.set('offset', String(params.offset));
      return request<{ reviews: any[]; stats: any }>(`/groomers/${groomerId}/reviews?${qs.toString()}`);
    }
  },

  pets: {
    list: (ownerId?: string) => {
      const qs = new URLSearchParams();
      if (ownerId) qs.set('ownerId', ownerId);
      return request<Pet[]>(`/pets?${qs.toString()}`);
    },

    create: (data: Partial<Pet> & { ownerId: string }) => {
      return request<Pet>('/pets', {
        method: 'POST',
        body: JSON.stringify(data)
      });
    },

    get: (id: string) => {
      return request<Pet>(`/pets/${id}`);
    },

    update: (id: string, data: Partial<Pet>) => {
      return request<Pet>(`/pets/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data)
      });
    },

    getHistory: (petId: string) => {
      return request<PetRecord[]>(`/pets/${petId}/history`);
    }
  },

  orders: {
    list: (params?: { ownerId?: string; groomerId?: string; status?: string; limit?: number; offset?: number }) => {
      const qs = new URLSearchParams();
      if (params?.ownerId) qs.set('ownerId', params.ownerId);
      if (params?.groomerId) qs.set('groomerId', params.groomerId);
      if (params?.status) qs.set('status', params.status);
      if (params?.limit) qs.set('limit', String(params.limit));
      if (params?.offset) qs.set('offset', String(params.offset));
      return request<any[]>(`/orders?${qs.toString()}`);
    },

    create: (data: any) => {
      return request<any>('/orders', {
        method: 'POST',
        body: JSON.stringify(data)
      });
    },

    get: (id: string) => {
      return request<any>(`/orders/${id}`);
    },

    checkin: (id: string) => {
      return request<any>(`/orders/${id}/checkin`, {
        method: 'PUT'
      });
    },

    complete: (id: string, data: any) => {
      return request<any>(`/orders/${id}/complete`, {
        method: 'PUT',
        body: JSON.stringify(data)
      });
    },

    confirm: (id: string) => {
      return request<any>(`/orders/${id}/confirm`, {
        method: 'PUT'
      });
    },

    cancel: (id: string) => {
      return request<any>(`/orders/${id}/cancel`, {
        method: 'PUT'
      });
    }
  },

  reviews: {
    create: (data: { orderId: string; ownerId: string; groomerId: string; rating: number; comment?: string }) => {
      return request<any>('/reviews', {
        method: 'POST',
        body: JSON.stringify(data)
      });
    }
  },

  recurring: {
    list: (params?: { ownerId?: string; status?: string }) => {
      const qs = new URLSearchParams();
      if (params?.ownerId) qs.set('ownerId', params.ownerId);
      if (params?.status) qs.set('status', params.status);
      return request<any[]>(`/recurring?${qs.toString()}`);
    },

    create: (data: any) => {
      return request<any>('/recurring', {
        method: 'POST',
        body: JSON.stringify(data)
      });
    },

    update: (id: string, data: any) => {
      return request<any>(`/recurring/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data)
      });
    },

    generate: (id: string) => {
      return request<any>(`/recurring/${id}/generate`, {
        method: 'POST'
      });
    }
  }
};
