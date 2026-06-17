import { Router } from 'express';
import { getDb, generateId } from '../db/mockDb.js';
import { format } from 'date-fns';

const router = Router();

router.get('/', (req, res) => {
  const { ownerId, groomerId, status, limit, offset } = req.query;
  const db = getDb();

  let orders = [...db.orders];

  if (ownerId) {
    orders = orders.filter(o => o.ownerId === ownerId);
  }
  if (groomerId) {
    orders = orders.filter(o => o.groomerId === groomerId);
  }
  if (status) {
    orders = orders.filter(o => o.status === status);
  }

  orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const limitNum = parseInt(limit as string) || 20;
  const offsetNum = parseInt(offset as string) || 0;
  const pagedOrders = orders.slice(offsetNum, offsetNum + limitNum);

  const result = pagedOrders.map(o => {
    const groomer = db.groomers.find(g => g.id === o.groomerId);
    const pet = db.pets.find(p => p.id === o.petId);
    return {
      ...o,
      groomerName: groomer?.name || '',
      groomerAvatar: groomer?.avatar || '',
      petName: pet?.name || '',
      petAvatar: pet?.avatar || ''
    };
  });

  res.json(result);
});

router.post('/', (req, res) => {
  const { ownerId, groomerId, petId, serviceIds, totalPrice, scheduledDate, scheduledTime, recurringId } = req.body;
  const db = getDb();

  const slots = db.scheduleSlots.filter(s => s.groomerId === groomerId && s.date === scheduledDate);
  const matchingSlot = slots.find(s => s.startTime <= scheduledTime && s.endTime > scheduledTime);

  if (!matchingSlot || !matchingSlot.available) {
    return res.status(400).json({ error: '该时间段已被预约，请选择其他时间' });
  }

  const id = generateId('order');
  const now = new Date().toISOString();

  const order = {
    id,
    ownerId,
    groomerId,
    petId,
    serviceIds,
    totalPrice,
    scheduledDate,
    scheduledTime,
    status: 'confirmed' as const,
    checkInTime: undefined,
    checkOutTime: undefined,
    beforePhotos: [] as string[],
    afterPhotos: [] as string[],
    suppliesUsed: [] as any[],
    petStatusNotes: '',
    recurringId: recurringId || undefined,
    createdAt: now
  };

  db.orders.push(order);
  matchingSlot.available = false;

  const groomer = db.groomers.find(g => g.id === groomerId);
  const pet = db.pets.find(p => p.id === petId);

  const result = {
    ...order,
    groomerName: groomer?.name || '',
    groomerAvatar: groomer?.avatar || '',
    petName: pet?.name || '',
    petAvatar: pet?.avatar || ''
  };

  res.status(201).json(result);
});

router.get('/:id', (req, res) => {
  const { id } = req.params;
  const db = getDb();

  const order = db.orders.find(o => o.id === id);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }

  const groomer = db.groomers.find(g => g.id === order.groomerId);
  const pet = db.pets.find(p => p.id === order.petId);
  const services = db.services.filter(s => order.serviceIds.includes(s.id));

  const result = {
    ...order,
    groomerName: groomer?.name || '',
    groomerAvatar: groomer?.avatar || '',
    petName: pet?.name || '',
    petAvatar: pet?.avatar || '',
    petBreed: pet?.breed || '',
    petSize: pet?.size || '',
    petCoatType: pet?.coatType || '',
    petHealthNotes: pet?.healthNotes || '',
    services
  };

  res.json(result);
});

router.put('/:id/checkin', (req, res) => {
  const { id } = req.params;
  const db = getDb();
  const now = new Date().toISOString();

  const orderIndex = db.orders.findIndex(o => o.id === id);
  if (orderIndex === -1) {
    return res.status(404).json({ error: 'Order not found' });
  }

  const order = db.orders[orderIndex];
  if (order.status !== 'confirmed') {
    return res.status(400).json({ error: '订单状态不正确' });
  }

  db.orders[orderIndex] = {
    ...order,
    status: 'in_progress',
    checkInTime: now
  };

  res.json(db.orders[orderIndex]);
});

router.put('/:id/complete', (req, res) => {
  const { id } = req.params;
  const { beforePhotos, afterPhotos, suppliesUsed, petStatusNotes } = req.body;
  const db = getDb();
  const now = new Date().toISOString();

  const orderIndex = db.orders.findIndex(o => o.id === id);
  if (orderIndex === -1) {
    return res.status(404).json({ error: 'Order not found' });
  }

  const order = db.orders[orderIndex];
  if (order.status !== 'in_progress') {
    return res.status(400).json({ error: '订单状态不正确' });
  }

  db.orders[orderIndex] = {
    ...order,
    status: 'completed',
    checkOutTime: now,
    beforePhotos: beforePhotos || [],
    afterPhotos: afterPhotos || [],
    suppliesUsed: suppliesUsed || [],
    petStatusNotes: petStatusNotes || ''
  };

  const services = db.services.filter(s => order.serviceIds.includes(s.id));
  const recordId = generateId('record');
  
  const petRecord = {
    id: recordId,
    petId: order.petId,
    orderId: id,
    services: services.map(s => s.name),
    supplies: suppliesUsed || [],
    notes: petStatusNotes || '',
    date: new Date().toISOString().split('T')[0]
  };

  db.petRecords.push(petRecord);

  res.json(db.orders[orderIndex]);
});

router.put('/:id/confirm', (req, res) => {
  const { id } = req.params;
  const db = getDb();

  const orderIndex = db.orders.findIndex(o => o.id === id);
  if (orderIndex === -1) {
    return res.status(404).json({ error: 'Order not found' });
  }

  const order = db.orders[orderIndex];
  if (order.status !== 'completed') {
    return res.status(400).json({ error: '订单状态不正确' });
  }

  db.orders[orderIndex] = {
    ...order,
    status: 'paid'
  };

  res.json(db.orders[orderIndex]);
});

router.put('/:id/cancel', (req, res) => {
  const { id } = req.params;
  const db = getDb();

  const orderIndex = db.orders.findIndex(o => o.id === id);
  if (orderIndex === -1) {
    return res.status(404).json({ error: 'Order not found' });
  }

  const order = db.orders[orderIndex];
  if (!['pending', 'confirmed'].includes(order.status)) {
    return res.status(400).json({ error: '订单状态不允许取消' });
  }

  db.orders[orderIndex] = {
    ...order,
    status: 'cancelled'
  };

  const slot = db.scheduleSlots.find(
    s => s.groomerId === order.groomerId && s.date === order.scheduledDate && s.startTime === order.scheduledTime
  );
  if (slot) {
    slot.available = true;
  }

  res.json(db.orders[orderIndex]);
});

export default router;
