import { Router } from 'express';
import { getDb, generateId } from '../db/mockDb.js';

const router = Router();

router.post('/', (req, res) => {
  const { orderId, ownerId, groomerId, rating, comment } = req.body;
  const db = getDb();

  const existing = db.reviews.find(r => r.orderId === orderId);
  if (existing) {
    return res.status(400).json({ error: '该订单已评价' });
  }

  const id = generateId('rev');
  const now = new Date().toISOString();

  const review = {
    id,
    orderId,
    ownerId,
    groomerId,
    rating,
    comment: comment || '',
    createdAt: now
  };

  db.reviews.push(review);

  const groomerIndex = db.groomers.findIndex(g => g.id === groomerId);
  if (groomerIndex !== -1) {
    const groomer = db.groomers[groomerIndex];
    const groomerReviews = db.reviews.filter(r => r.groomerId === groomerId);
    const avgRating = groomerReviews.length > 0
      ? Math.round((groomerReviews.reduce((sum, r) => sum + r.rating, 0) / groomerReviews.length) * 10) / 10
      : 0;

    let badReviewCount = groomer.badReviewCount;
    if (rating <= 2) {
      badReviewCount += 1;
    }

    const newStatus = badReviewCount >= 3 ? 'suspended' : groomer.status;

    db.groomers[groomerIndex] = {
      ...groomer,
      rating: avgRating,
      reviewCount: groomerReviews.length,
      badReviewCount,
      status: newStatus
    };
  }

  res.status(201).json({
    review,
    notification: rating <= 2 ? '系统已通知洗护师改进服务质量' : null,
    groomerSuspended: rating <= 2 && db.groomers.find(g => g.id === groomerId)?.badReviewCount! >= 3
  });
});

export default router;
