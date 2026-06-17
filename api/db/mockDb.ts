import type {
  User, Pet, Groomer, ServiceItem, TimeSlot,
  Order, Review, RecurringBooking, PetRecord, SupplyItem
} from '../../shared/types.js';
import { randomUUID } from 'crypto';
import { addWeeks, format } from 'date-fns';

export interface Database {
  users: User[];
  pets: Pet[];
  groomers: Groomer[];
  services: ServiceItem[];
  scheduleSlots: TimeSlot[];
  orders: Order[];
  reviews: Review[];
  recurringBookings: RecurringBooking[];
  petRecords: PetRecord[];
}

let db: Database;

export function getDb(): Database {
  if (!db) {
    db = initMockData();
  }
  return db;
}

function initMockData(): Database {
  const users: User[] = [
    {
      id: 'user_001',
      phone: '13800138001',
      name: '小明',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop',
      role: 'owner',
      createdAt: new Date().toISOString()
    },
    {
      id: 'user_002',
      phone: '13800138002',
      name: '小红',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
      role: 'owner',
      createdAt: new Date().toISOString()
    }
  ];

  const pets: Pet[] = [
    {
      id: 'pet_001',
      ownerId: 'user_001',
      name: '豆豆',
      breed: '泰迪',
      size: 'small',
      coatType: 'curly',
      age: 3,
      weight: 4.5,
      healthNotes: '对鸡肉过敏，皮肤敏感',
      avatar: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=200&h=200&fit=crop'
    },
    {
      id: 'pet_002',
      ownerId: 'user_001',
      name: '旺财',
      breed: '金毛',
      size: 'large',
      coatType: 'long',
      age: 5,
      weight: 28.5,
      healthNotes: '健康活泼，喜欢玩水',
      avatar: 'https://images.unsplash.com/photo-1552053831-71594a27632d?w=200&h=200&fit=crop'
    },
    {
      id: 'pet_003',
      ownerId: 'user_002',
      name: '咪咪',
      breed: '布偶猫',
      size: 'medium',
      coatType: 'long',
      age: 2,
      weight: 4.2,
      healthNotes: '胆子较小，需要温柔对待',
      avatar: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=200&h=200&fit=crop'
    }
  ];

  const groomers: Groomer[] = [
    {
      id: 'groomer_001',
      userId: 'guser_001',
      name: '李美容师',
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&h=200&fit=crop',
      rating: 4.9,
      reviewCount: 128,
      experienceYears: 5,
      specialties: ['泰迪', '比熊', '金毛', '长毛犬'],
      bio: '国家高级宠物美容师，擅长各种造型修剪，对长毛犬护理有丰富经验。性格温柔有耐心，深受毛孩子喜爱。',
      status: 'active',
      badReviewCount: 0
    },
    {
      id: 'groomer_002',
      userId: 'guser_002',
      name: '王洗护师',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop',
      rating: 4.7,
      reviewCount: 96,
      experienceYears: 3,
      specialties: ['柯基', '法斗', '短毛犬', '药浴'],
      bio: '专注宠物皮肤护理，持有宠物皮肤科认证证书，对皮肤敏感和皮肤病的宠物有专业护理经验。',
      status: 'active',
      badReviewCount: 0
    },
    {
      id: 'groomer_003',
      userId: 'guser_003',
      name: '张造型师',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop',
      rating: 4.8,
      reviewCount: 156,
      experienceYears: 7,
      specialties: ['贵宾', '雪纳瑞', '造型修剪', '创意造型'],
      bio: '曾获多项宠物美容大赛奖项，擅长创意造型和比赛级美容。让您的爱宠成为街上最靓的仔！',
      status: 'active',
      badReviewCount: 0
    },
    {
      id: 'groomer_004',
      userId: 'guser_004',
      name: '陈护理师',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop',
      rating: 4.6,
      reviewCount: 72,
      experienceYears: 2,
      specialties: ['布偶', '英短', '美短', '猫咪洗护'],
      bio: '专攻猫咪洗护，熟悉猫咪习性，手法轻柔，让猫咪在放松的状态下享受专业护理。',
      status: 'active',
      badReviewCount: 1
    }
  ];

  const services: ServiceItem[] = [
    { id: 'svc_001', groomerId: 'groomer_001', name: '基础洗吹', description: '专业洗浴+吹干+梳毛+指甲修剪+耳道清洁', basePrice: 88, sizeMultipliers: { small: 1, medium: 1.3, large: 1.6, extra_large: 2 }, duration: 60 },
    { id: 'svc_002', groomerId: 'groomer_001', name: '造型修剪', description: '全身造型修剪+基础洗吹，可指定造型', basePrice: 168, sizeMultipliers: { small: 1, medium: 1.4, large: 1.8, extra_large: 2.2 }, duration: 120 },
    { id: 'svc_003', groomerId: 'groomer_001', name: '药浴护理', description: '药用浴液+皮肤护理+基础洗吹', basePrice: 128, sizeMultipliers: { small: 1, medium: 1.3, large: 1.6, extra_large: 2 }, duration: 90 },
    { id: 'svc_004', groomerId: 'groomer_002', name: '基础洗吹', description: '专业洗浴+吹干+梳毛+指甲修剪+耳道清洁', basePrice: 78, sizeMultipliers: { small: 1, medium: 1.2, large: 1.5, extra_large: 1.8 }, duration: 60 },
    { id: 'svc_005', groomerId: 'groomer_002', name: '皮肤药浴', description: '针对皮肤病的专业药浴护理', basePrice: 158, sizeMultipliers: { small: 1, medium: 1.3, large: 1.6, extra_large: 1.9 }, duration: 100 },
    { id: 'svc_006', groomerId: 'groomer_002', name: '深层护理', description: '深层清洁+护毛素+SPA按摩', basePrice: 138, sizeMultipliers: { small: 1, medium: 1.3, large: 1.6, extra_large: 1.9 }, duration: 90 },
    { id: 'svc_007', groomerId: 'groomer_003', name: '精剪造型', description: '比赛级精剪造型，含基础洗吹', basePrice: 268, sizeMultipliers: { small: 1, medium: 1.5, large: 2, extra_large: 2.5 }, duration: 180 },
    { id: 'svc_008', groomerId: 'groomer_003', name: '创意造型', description: '个性创意造型设计，需提前沟通', basePrice: 388, sizeMultipliers: { small: 1, medium: 1.4, large: 1.8, extra_large: 2.2 }, duration: 240 },
    { id: 'svc_009', groomerId: 'groomer_003', name: '基础洗吹', description: '专业洗浴+吹干+梳毛+基础护理', basePrice: 98, sizeMultipliers: { small: 1, medium: 1.3, large: 1.6, extra_large: 2 }, duration: 60 },
    { id: 'svc_010', groomerId: 'groomer_004', name: '猫咪精洗', description: '猫咪专用洗浴+轻柔吹干+梳毛', basePrice: 128, sizeMultipliers: { small: 1, medium: 1.2, large: 1.4, extra_large: 1.6 }, duration: 75 },
    { id: 'svc_011', groomerId: 'groomer_004', name: '猫咪SPA', description: '猫咪芳香SPA+按摩护理', basePrice: 198, sizeMultipliers: { small: 1, medium: 1.2, large: 1.4, extra_large: 1.6 }, duration: 100 },
    { id: 'svc_012', groomerId: 'groomer_004', name: '去毛球护理', description: '专业去毛球+护毛护理', basePrice: 168, sizeMultipliers: { small: 1, medium: 1.2, large: 1.4, extra_large: 1.6 }, duration: 90 }
  ];

  const scheduleSlots: TimeSlot[] = [];
  const today = new Date();
  const timeSlots = [
    { start: '09:00', end: '10:30' },
    { start: '10:30', end: '12:00' },
    { start: '13:00', end: '14:30' },
    { start: '14:30', end: '16:00' },
    { start: '16:00', end: '17:30' },
    { start: '17:30', end: '19:00' }
  ];

  for (let dayOffset = 0; dayOffset < 14; dayOffset++) {
    const date = new Date(today);
    date.setDate(date.getDate() + dayOffset);
    const dateStr = date.toISOString().split('T')[0];
    const isSunday = date.getDay() === 0;

    for (let gi = 0; gi < 4; gi++) {
      const groomerId = `groomer_00${gi + 1}`;
      for (let si = 0; si < timeSlots.length; si++) {
        const slotId = `slot_${groomerId}_${dateStr}_${si}`;
        const available = !isSunday && Math.random() > 0.3;
        scheduleSlots.push({
          id: slotId,
          groomerId,
          date: dateStr,
          startTime: timeSlots[si].start,
          endTime: timeSlots[si].end,
          available
        });
      }
    }
  }

  const orders: Order[] = [
    {
      id: 'order_001',
      ownerId: 'user_001',
      groomerId: 'groomer_001',
      petId: 'pet_001',
      serviceIds: ['svc_001', 'svc_002'],
      totalPrice: 256,
      scheduledDate: format(addWeeks(today, -2), 'yyyy-MM-dd'),
      scheduledTime: '10:00',
      status: 'paid',
      checkInTime: format(addWeeks(today, -2), "yyyy-MM-dd'T'10:05:00'Z'"),
      checkOutTime: format(addWeeks(today, -2), "yyyy-MM-dd'T'11:30:00'Z'"),
      beforePhotos: ['https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400&h=300&fit=crop'],
      afterPhotos: ['https://images.unsplash.com/photo-1537151625747-768eb6cf92b2?w=400&h=300&fit=crop'],
      suppliesUsed: [
        { name: '防过敏洗护液', type: 'shampoo' as const, notes: '低敏配方' },
        { name: '护毛素', type: 'conditioner' as const, notes: '滋润型' }
      ],
      petStatusNotes: '豆豆今天状态很好，全程很配合，皮肤状况良好',
      createdAt: format(addWeeks(today, -3), "yyyy-MM-dd'T'08:00:00'Z'")
    },
    {
      id: 'order_002',
      ownerId: 'user_002',
      groomerId: 'groomer_004',
      petId: 'pet_003',
      serviceIds: ['svc_010'],
      totalPrice: 128,
      scheduledDate: format(addWeeks(today, -1), 'yyyy-MM-dd'),
      scheduledTime: '14:00',
      status: 'completed',
      checkInTime: format(addWeeks(today, -1), "yyyy-MM-dd'T'14:10:00'Z'"),
      checkOutTime: format(addWeeks(today, -1), "yyyy-MM-dd'T'15:25:00'Z'"),
      beforePhotos: ['https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=400&h=300&fit=crop'],
      afterPhotos: ['https://images.unsplash.com/photo-1573865526739-10659fec78a5?w=400&h=300&fit=crop'],
      suppliesUsed: [
        { name: '猫咪专用香波', type: 'shampoo' as const, notes: '温和配方' }
      ],
      petStatusNotes: '咪咪有点紧张，但整体配合良好',
      createdAt: format(addWeeks(today, -2), "yyyy-MM-dd'T'10:00:00'Z'")
    },
    {
      id: 'order_003',
      ownerId: 'user_001',
      groomerId: 'groomer_002',
      petId: 'pet_002',
      serviceIds: ['svc_004', 'svc_006'],
      totalPrice: 348,
      scheduledDate: format(today, 'yyyy-MM-dd'),
      scheduledTime: '13:00',
      status: 'confirmed',
      beforePhotos: [],
      afterPhotos: [],
      suppliesUsed: [],
      petStatusNotes: '',
      createdAt: format(addWeeks(today, -1), "yyyy-MM-dd'T'09:00:00'Z'")
    }
  ];

  const reviews: Review[] = [
    { id: 'rev_001', orderId: 'order_001', ownerId: 'user_001', groomerId: 'groomer_001', rating: 5, comment: '李美容师非常专业，我家宝贝特别享受。造型做得特别好看，下次还约！', createdAt: format(addWeeks(today, -2), "yyyy-MM-dd'T'12:00:00'Z'") },
    { id: 'rev_002', orderId: 'order_old_002', ownerId: 'user_002', groomerId: 'groomer_001', rating: 5, comment: '服务态度很好，手法专业', createdAt: format(addWeeks(today, -4), "yyyy-MM-dd'T'10:30:00'Z'") },
    { id: 'rev_003', orderId: 'order_old_003', ownerId: 'user_002', groomerId: 'groomer_002', rating: 4, comment: '洗护很认真，就是时间有点长。', createdAt: format(addWeeks(today, -5), "yyyy-MM-dd'T'16:00:00'Z'") },
    { id: 'rev_004', orderId: 'order_old_004', ownerId: 'user_001', groomerId: 'groomer_003', rating: 5, comment: '创意造型太可爱了！朋友们都夸好看！', createdAt: format(addWeeks(today, -3), "yyyy-MM-dd'T'11:00:00'Z'") }
  ];

  const petRecords: PetRecord[] = [
    {
      id: 'record_001',
      petId: 'pet_001',
      orderId: 'order_001',
      services: ['基础洗吹', '造型修剪'],
      supplies: [
        { name: '防过敏洗护液', type: 'shampoo' as const, notes: '低敏配方' },
        { name: '护毛素', type: 'conditioner' as const, notes: '滋润型' }
      ],
      notes: '豆豆今天状态很好，全程很配合，皮肤状况良好',
      date: format(addWeeks(today, -2), 'yyyy-MM-dd')
    }
  ];

  const recurringBookings: RecurringBooking[] = [
    {
      id: 'recurring_001',
      ownerId: 'user_001',
      groomerId: 'groomer_001',
      petId: 'pet_001',
      serviceIds: ['svc_001', 'svc_002'],
      frequencyWeeks: 2,
      dayOfWeek: 6,
      timeSlot: '10:00',
      nextBookingDate: format(addWeeks(today, 1), 'yyyy-MM-dd'),
      status: 'active'
    }
  ];

  return {
    users,
    pets,
    groomers,
    services,
    scheduleSlots,
    orders,
    reviews,
    recurringBookings,
    petRecords
  };
}

export function generateId(prefix: string): string {
  return `${prefix}_${randomUUID().slice(0, 8)}`;
}
