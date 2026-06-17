import { Router } from 'express';
import { getDb, generateId } from '../db/mockDb.js';

const router = Router();

router.get('/', (req, res) => {
  const db = getDb();
  const { specialty, minRating, limit, offset } = req.query;

  let groomers = [...db.groomers.filter(g => g.status === 'active')];

  if (minRating) {
    groomers = groomers.filter(g => g.rating >= parseFloat(minRating as string));
  }

  groomers.sort((a, b) => b.rating - a.rating);

  const limitNum = parseInt(limit as string) || 10;
  const offsetNum = parseInt(offset as string) || 0;
  const result = groomers.slice(offsetNum, offsetNum + limitNum);

  res.json(result);
});

router.get('/recommend', (req, res) => {
  const { size, coatType, breed } = req.query;
  const db = getDb();

  const groomers = db.groomers.filter(g => g.status === 'active');

  const result = groomers.map(g => {
    let score = g.rating;
    const matchReasons: string[] = [];

    if (breed && g.specialties.some(s => s.includes(breed as string))) {
      score += 0.5;
      matchReasons.push(`擅长${breed}品种`);
    }
    const coatTypeMap: Record<string, string> = {
      short: '短毛', medium: '中毛', long: '长毛', curly: '卷毛', hairless: '无毛'
    };
    if (coatType && g.specialties.some(s => s.includes(coatTypeMap[coatType as string] || ''))) {
      score += 0.3;
      matchReasons.push(`${coatTypeMap[coatType as string]}犬护理经验丰富`);
    }

    return {
      ...g,
      matchScore: Math.round(Math.min(score, 5) * 10) / 10,
      matchReasons
    };
  });

  result.sort((a, b) => b.matchScore - a.matchScore);

  res.json(result.slice(0, 6));
});

router.post('/recommend', (req, res) => {
  const { size, coatType, breed } = req.body;
  const db = getDb();

  const groomers = db.groomers.filter(g => g.status === 'active');

  const result = groomers.map(g => {
    let score = g.rating;
    const matchReasons: string[] = [];

    if (breed && g.specialties.some(s => s.includes(breed as string))) {
      score += 0.5;
      matchReasons.push(`擅长${breed}品种`);
    }
    const coatTypeMap: Record<string, string> = {
      short: '短毛', medium: '中毛', long: '长毛', curly: '卷毛', hairless: '无毛'
    };
    if (coatType && g.specialties.some(s => s.includes(coatTypeMap[coatType as string] || ''))) {
      score += 0.3;
      matchReasons.push(`${coatTypeMap[coatType as string]}护理经验丰富`);
    }

    return {
      ...g,
      matchScore: Math.round(Math.min(score, 5) * 10) / 10,
      matchReasons
    };
  });

  result.sort((a, b) => b.matchScore - a.matchScore);

  res.json(result.slice(0, 6));
});

router.get('/:id', (req, res) => {
  const { id } = req.params;
  const db = getDb();

  const groomer = db.groomers.find(g => g.id === id);
  if (!groomer) {
    return res.status(404).json({ error: 'Groomer not found' });
  }

  const services = db.services.filter(s => s.groomerId === id);
  const reviews = db.reviews.filter(r => r.groomerId === id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 10);

  const reviewsWithUser = reviews.map(r => {
    const user = db.users.find(u => u.id === r.ownerId);
    return {
      ...r,
      ownerName: user?.name || '匿名用户',
      ownerAvatar: user?.avatar || ''
    };
  });

  const result = {
    ...groomer,
    services,
    reviews: reviewsWithUser,
    photos: [
      'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=400&h=300&fit=crop',
      'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400&h=300&fit=crop',
      'https://images.unsplash.com/photo-1552053831-71594a27632d?w=400&h=300&fit=crop',
      'https://images.unsplash.com/photo-1537151625747-768eb6cf92b2?w=400&h=300&fit=crop',
      'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=400&h=300&fit=crop',
      'https://images.unsplash.com/photo-1477884213360-7e9d7dcc1e48?w=400&h=300&fit=crop'
    ]
  };

  res.json(result);
});

router.get('/:id/schedule', (req, res) => {
  const { id } = req.params;
  const { date } = req.query;
  const db = getDb();

  let slots = db.scheduleSlots.filter(s => s.groomerId === id);

  if (date) {
    slots = slots.filter(s => s.date === date);
  } else {
    const today = new Date().toISOString().split('T')[0];
    slots = slots.filter(s => s.date >= today);
  }

  slots.sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    return a.startTime.localeCompare(b.startTime);
  });

  res.json(slots);
});

router.get('/:id/reviews', (req, res) => {
  const { id } = req.params;
  const { limit = 20, offset = 0 } = req.query;
  const db = getDb();

  const allReviews = db.reviews.filter(r => r.groomerId === id);
  const reviews = allReviews
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(parseInt(offset as string), parseInt(offset as string) + parseInt(limit as string));

  const reviewsWithInfo = reviews.map(r => {
    const user = db.users.find(u => u.id === r.ownerId);
    const order = db.orders.find(o => o.id === r.orderId);
    const pet = order ? db.pets.find(p => p.id === order.petId) : null;
    return {
      ...r,
      ownerName: user?.name || '匿名用户',
      ownerAvatar: user?.avatar || '',
      petName: pet?.name || ''
    };
  });

  const total = allReviews.length;
  const avgRating = total > 0
    ? Math.round((allReviews.reduce((sum, r) => sum + r.rating, 0) / total) * 10) / 10
    : 0;

  const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  allReviews.forEach(r => {
    distribution[r.rating as keyof typeof distribution]++;
  });

  res.json({
    reviews: reviewsWithInfo,
    stats: {
      total,
      avgRating,
      distribution
    }
  });
});

export default router;
