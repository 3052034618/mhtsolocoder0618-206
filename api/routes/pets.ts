import { Router } from 'express';
import { getDb, generateId } from '../db/mockDb.js';

const router = Router();

router.get('/', (req, res) => {
  const { ownerId } = req.query;
  const db = getDb();

  let pets = db.pets;
  if (ownerId) {
    pets = pets.filter(p => p.ownerId === ownerId);
  }

  res.json(pets);
});

router.post('/', (req, res) => {
  const { ownerId, name, breed, size, coatType, age, weight, healthNotes, avatar } = req.body;
  const db = getDb();
  const id = generateId('pet');

  const pet = {
    id,
    ownerId,
    name,
    breed,
    size,
    coatType,
    age: age || 0,
    weight: weight || 0,
    healthNotes: healthNotes || '',
    avatar: avatar || 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=200&h=200&fit=crop'
  };

  db.pets.push(pet);
  res.status(201).json(pet);
});

router.get('/:id', (req, res) => {
  const { id } = req.params;
  const db = getDb();

  const pet = db.pets.find(p => p.id === id);
  if (!pet) {
    return res.status(404).json({ error: 'Pet not found' });
  }

  res.json(pet);
});

router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { name, breed, size, coatType, age, weight, healthNotes, avatar } = req.body;
  const db = getDb();

  const petIndex = db.pets.findIndex(p => p.id === id);
  if (petIndex === -1) {
    return res.status(404).json({ error: 'Pet not found' });
  }

  db.pets[petIndex] = {
    ...db.pets[petIndex],
    name: name || db.pets[petIndex].name,
    breed: breed || db.pets[petIndex].breed,
    size: size || db.pets[petIndex].size,
    coatType: coatType || db.pets[petIndex].coatType,
    age: age ?? db.pets[petIndex].age,
    weight: weight ?? db.pets[petIndex].weight,
    healthNotes: healthNotes ?? db.pets[petIndex].healthNotes,
    avatar: avatar || db.pets[petIndex].avatar
  };

  res.json(db.pets[petIndex]);
});

router.get('/:id/history', (req, res) => {
  const { id } = req.params;
  const db = getDb();

  const records = db.petRecords.filter(r => r.petId === id)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const recordsWithInfo = records.map(r => {
    const order = db.orders.find(o => o.id === r.orderId);
    const groomer = order ? db.groomers.find(g => g.id === order.groomerId) : null;
    return {
      ...r,
      groomerName: groomer?.name || '',
      groomerAvatar: groomer?.avatar || '',
      totalPrice: order?.totalPrice || 0
    };
  });

  res.json(recordsWithInfo);
});

export default router;
