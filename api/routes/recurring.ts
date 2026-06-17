import { Router } from 'express';
import { getDb, generateId } from '../db/mockDb.js';
import { addWeeks, format } from 'date-fns';

const router = Router();

router.get('/', (req, res) => {
  const { ownerId, status } = req.query;
  const db = getDb();

  let bookings = [...db.recurringBookings];

  if (ownerId) {
    bookings = bookings.filter(b => b.ownerId === ownerId);
  }
  if (status) {
    bookings = bookings.filter(b => b.status === status);
  }

  bookings.sort((a, b) => a.nextBookingDate.localeCompare(b.nextBookingDate));

  const result = bookings.map(b => {
    const groomer = db.groomers.find(g => g.id === b.groomerId);
    const pet = db.pets.find(p => p.id === b.petId);
    return {
      ...b,
      groomerName: groomer?.name || '',
      groomerAvatar: groomer?.avatar || '',
      petName: pet?.name || '',
      petAvatar: pet?.avatar || ''
    };
  });

  res.json(result);
});

router.post('/', (req, res) => {
  const { ownerId, groomerId, petId, serviceIds, frequencyWeeks, dayOfWeek, timeSlot, startDate } = req.body;
  const db = getDb();
  const id = generateId('recurring');

  const baseDate = startDate ? new Date(startDate) : new Date();
  const nextDate = format(addWeeks(baseDate, frequencyWeeks), 'yyyy-MM-dd');

  const booking = {
    id,
    ownerId,
    groomerId,
    petId,
    serviceIds,
    frequencyWeeks,
    dayOfWeek,
    timeSlot,
    nextBookingDate: nextDate,
    status: 'active' as const
  };

  db.recurringBookings.push(booking);

  const groomer = db.groomers.find(g => g.id === groomerId);
  const pet = db.pets.find(p => p.id === petId);

  const result = {
    ...booking,
    groomerName: groomer?.name || '',
    groomerAvatar: groomer?.avatar || '',
    petName: pet?.name || '',
    petAvatar: pet?.avatar || ''
  };

  res.status(201).json(result);
});

router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { frequencyWeeks, status, dayOfWeek, timeSlot } = req.body;
  const db = getDb();

  const bookingIndex = db.recurringBookings.findIndex(b => b.id === id);
  if (bookingIndex === -1) {
    return res.status(404).json({ error: 'Recurring booking not found' });
  }

  const booking = db.recurringBookings[bookingIndex];
  const updated = { ...booking };

  if (status !== undefined) {
    updated.status = status;
    if (status === 'active') {
      const today = format(new Date(), 'yyyy-MM-dd');
      if (updated.nextBookingDate <= today) {
        const baseDate = new Date(today);
        const targetDay = updated.dayOfWeek;
        const currentDay = baseDate.getDay();
        let diffDays = targetDay - currentDay;
        if (diffDays < 0) diffDays += 7;
        baseDate.setDate(baseDate.getDate() + diffDays);
        if (format(baseDate, 'yyyy-MM-dd') <= today) {
          baseDate.setDate(baseDate.getDate() + 7);
        }
        updated.nextBookingDate = format(baseDate, 'yyyy-MM-dd');
      }
    }
  }
  if (frequencyWeeks !== undefined) updated.frequencyWeeks = frequencyWeeks;
  if (dayOfWeek !== undefined) updated.dayOfWeek = dayOfWeek;
  if (timeSlot !== undefined) updated.timeSlot = timeSlot;

  db.recurringBookings[bookingIndex] = updated;

  const groomer = db.groomers.find(g => g.id === updated.groomerId);
  const pet = db.pets.find(p => p.id === updated.petId);

  const result = {
    ...updated,
    groomerName: groomer?.name || '',
    groomerAvatar: groomer?.avatar || '',
    petName: pet?.name || '',
    petAvatar: pet?.avatar || ''
  };

  res.json(result);
});

router.post('/:id/generate', (req, res) => {
  const { id } = req.params;
  const db = getDb();

  const bookingIndex = db.recurringBookings.findIndex(b => b.id === id);
  if (bookingIndex === -1 || db.recurringBookings[bookingIndex].status !== 'active') {
    return res.status(400).json({ error: '定期预约状态不正确' });
  }

  const booking = db.recurringBookings[bookingIndex];
  const nextDate = booking.nextBookingDate;
  const newNextDate = format(addWeeks(new Date(nextDate), booking.frequencyWeeks), 'yyyy-MM-dd');

  db.recurringBookings[bookingIndex] = {
    ...booking,
    nextBookingDate: newNextDate
  };

  res.json({
    booking: db.recurringBookings[bookingIndex],
    reminder: {
      date: nextDate,
      message: `下次预约时间为 ${nextDate} ${booking.timeSlot}，请确认是否需要预约`
    }
  });
});

export default router;
