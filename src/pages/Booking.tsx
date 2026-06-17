import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Calendar, Clock, Check, ChevronLeft, PawPrint, RefreshCw, Scissors } from 'lucide-react';
import { api } from '../utils/api';
import { useAppStore } from '../store/useAppStore';
import type { Groomer, ServiceItem, TimeSlot, Pet } from '../../shared/types';

const sizeLabels: Record<string, string> = {
  small: '小型',
  medium: '中型',
  large: '大型',
  extra_large: '超大型'
};

const weekdayLabels = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

export default function Booking() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const currentUser = useAppStore(state => state.currentUser);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [groomer, setGroomer] = useState<Groomer | null>(null);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [pets, setPets] = useState<Pet[]>([]);

  const [selectedPetId, setSelectedPetId] = useState('');
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlotId, setSelectedSlotId] = useState('');
  const [recurringEnabled, setRecurringEnabled] = useState(false);
  const [recurringWeeks, setRecurringWeeks] = useState(2);
  const [showPetDropdown, setShowPetDropdown] = useState(false);

  const dates = useMemo(() => {
    const result = [];
    const today = new Date();
    for (let i = 0; i < 14; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      result.push({
        date: d.toISOString().split('T')[0],
        day: d.getDate(),
        weekday: weekdayLabels[d.getDay()]
      });
    }
    return result;
  }, []);

  const selectedPet = useMemo(() => {
    return pets.find(p => p.id === selectedPetId) || null;
  }, [pets, selectedPetId]);

  const selectedServices = useMemo(() => {
    return services.filter(s => selectedServiceIds.includes(s.id));
  }, [services, selectedServiceIds]);

  const totalPrice = useMemo(() => {
    if (!selectedPet || selectedServices.length === 0) return 0;
    return selectedServices.reduce((sum, service) => {
      const multiplier = service.sizeMultipliers[selectedPet.size] || 1;
      return sum + Math.round(service.basePrice * multiplier);
    }, 0);
  }, [selectedPet, selectedServices]);

  const fullyBookedDates = useMemo(() => {
    const dateMap = new Map<string, TimeSlot[]>();
    slots.forEach(slot => {
      if (!dateMap.has(slot.date)) {
        dateMap.set(slot.date, []);
      }
      dateMap.get(slot.date)!.push(slot);
    });
    const result = new Set<string>();
    dateMap.forEach((daySlots, date) => {
      if (daySlots.every(s => !s.available)) {
        result.add(date);
      }
    });
    return result;
  }, [slots]);

  const daySlots = useMemo(() => {
    if (!selectedDate) return [];
    return slots.filter(s => s.date === selectedDate);
  }, [slots, selectedDate]);

  const selectedSlot = useMemo(() => {
    return slots.find(s => s.id === selectedSlotId) || null;
  }, [slots, selectedSlotId]);

  const canSubmit = selectedPetId && selectedServiceIds.length > 0 && selectedDate && selectedSlotId;

  useEffect(() => {
    if (!id || !currentUser) return;
    loadData();
  }, [id, currentUser]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [groomerData, scheduleData, petsData] = await Promise.all([
        api.groomers.get(id!),
        api.groomers.getSchedule(id!),
        api.pets.list(currentUser!.id)
      ]);
      setGroomer(groomerData);
      setServices(groomerData.services || []);
      setSlots(scheduleData);
      setPets(petsData);
      if (petsData.length > 0) {
        setSelectedPetId(petsData[0].id);
      }
      const availableDate = dates.find(d => !fullyBookedDates.has(d.date));
      if (availableDate) {
        setSelectedDate(availableDate.date);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const toggleService = (serviceId: string) => {
    setSelectedServiceIds(prev =>
      prev.includes(serviceId)
        ? prev.filter(id => id !== serviceId)
        : [...prev, serviceId]
    );
  };

  const handleDateSelect = (date: string) => {
    if (fullyBookedDates.has(date)) return;
    setSelectedDate(date);
    setSelectedSlotId('');
  };

  const handleSlotSelect = (slotId: string) => {
    const slot = slots.find(s => s.id === slotId);
    if (!slot || !slot.available) return;
    setSelectedSlotId(slotId);
  };

  const getServicePrice = (service: ServiceItem) => {
    if (!selectedPet) return service.basePrice;
    const multiplier = service.sizeMultipliers[selectedPet.size] || 1;
    return Math.round(service.basePrice * multiplier);
  };

  const handleSubmit = async () => {
    if (!canSubmit || !id || !currentUser || !selectedSlot) return;
    setSubmitting(true);
    try {
      let recurringId: string | undefined;

      if (recurringEnabled) {
        const d = new Date(selectedDate);
        const recurringData = await api.recurring.create({
          ownerId: currentUser.id,
          groomerId: id,
          petId: selectedPetId,
          serviceIds: selectedServiceIds,
          frequencyWeeks: recurringWeeks,
          dayOfWeek: d.getDay(),
          timeSlot: selectedSlot.startTime,
          startDate: selectedDate
        });
        recurringId = recurringData.id;
      }

      const orderData: any = {
        ownerId: currentUser.id,
        groomerId: id,
        petId: selectedPetId,
        serviceIds: selectedServiceIds,
        totalPrice,
        scheduledDate: selectedDate,
        scheduledTime: selectedSlot.startTime,
        recurringId
      };

      const result = await api.orders.create(orderData);
      navigate(`/orders/${result.id}`);
    } catch (e) {
      console.error(e);
      alert('预约失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="pt-20 pb-28 md:pb-8">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-10 h-10 rounded-full bg-gray-200 animate-pulse" />
            <div className="h-6 bg-gray-200 rounded w-40 animate-pulse" />
          </div>

          <div className="card p-6 mb-6 animate-pulse">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-full bg-gray-200" />
              <div className="flex-1 space-y-2">
                <div className="h-5 bg-gray-200 rounded w-32" />
                <div className="h-4 bg-gray-200 rounded w-24" />
              </div>
            </div>
            <div className="h-4 bg-gray-200 rounded w-full" />
          </div>

          <div className="card p-6 mb-6 animate-pulse">
            <div className="h-5 bg-gray-200 rounded w-24 mb-4" />
            <div className="h-12 bg-gray-200 rounded-xl mb-2" />
          </div>

          <div className="card p-6 mb-6 animate-pulse">
            <div className="h-5 bg-gray-200 rounded w-24 mb-4" />
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="h-20 bg-gray-200 rounded-xl" />
              ))}
            </div>
          </div>

          <div className="card p-6 mb-6 animate-pulse">
            <div className="h-5 bg-gray-200 rounded w-24 mb-4" />
            <div className="flex gap-3 mb-4 overflow-x-auto pb-2">
              {[1, 2, 3, 4, 5, 6, 7].map(i => (
                <div key={i} className="w-16 h-20 bg-gray-200 rounded-xl flex-shrink-0" />
              ))}
            </div>
            <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
              {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                <div key={i} className="h-10 bg-gray-200 rounded-lg" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-20 pb-28 md:pb-8">
      <div className="container mx-auto px-4 max-w-3xl">
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-full bg-white shadow-soft flex items-center justify-center text-gray-600 hover:bg-gray-50 transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xl font-bold text-gray-800" style={{ fontFamily: 'Nunito, sans-serif' }}>
            预约服务
          </h1>
        </div>

        {groomer && (
          <div className="card p-5 mb-6 animate-fade-in">
            <div className="flex items-center gap-4">
              <img
                src={groomer.avatar}
                alt={groomer.name}
                className="w-14 h-14 rounded-full object-cover"
              />
              <div className="flex-1">
                <h2 className="font-bold text-gray-800 text-lg">{groomer.name}</h2>
                <p className="text-sm text-gray-500">{groomer.experienceYears}年经验 · {groomer.specialties.slice(0, 2).join(' · ')}</p>
              </div>
              <div className="flex items-center gap-1 text-primary-500">
                <StarIcon className="w-4 h-4 fill-current" />
                <span className="font-semibold">{groomer.rating}</span>
              </div>
            </div>
          </div>
        )}

        <div className="card p-5 mb-6 animate-fade-in" style={{ animationDelay: '0.1s' }}>
          <div className="flex items-center gap-2 mb-4">
            <PawPrint className="w-5 h-5 text-primary-500" />
            <h3 className="font-bold text-gray-800">选择宠物</h3>
          </div>

          <div className="relative">
            <button
              onClick={() => setShowPetDropdown(!showPetDropdown)}
              className="w-full flex items-center justify-between p-4 rounded-xl border-2 border-gray-200 hover:border-primary-300 transition-colors bg-white"
            >
              {selectedPet ? (
                <div className="flex items-center gap-3">
                  <img src={selectedPet.avatar} alt={selectedPet.name} className="w-10 h-10 rounded-full object-cover" />
                  <div className="text-left">
                    <div className="font-semibold text-gray-800">{selectedPet.name}</div>
                    <div className="text-xs text-gray-500">{sizeLabels[selectedPet.size]} · {selectedPet.breed}</div>
                  </div>
                </div>
              ) : (
                <span className="text-gray-400">请选择宠物</span>
              )}
              <ChevronLeft className={`w-5 h-5 text-gray-400 transition-transform ${showPetDropdown ? '-rotate-90' : 'rotate-90'}`} />
            </button>

            {showPetDropdown && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-soft-lg border border-gray-100 z-10 overflow-hidden">
                {pets.map(pet => (
                  <button
                    key={pet.id}
                    onClick={() => {
                      setSelectedPetId(pet.id);
                      setShowPetDropdown(false);
                    }}
                    className={`w-full flex items-center gap-3 p-4 hover:bg-primary-50 transition-colors ${
                      selectedPetId === pet.id ? 'bg-primary-50' : ''
                    }`}
                  >
                    <img src={pet.avatar} alt={pet.name} className="w-10 h-10 rounded-full object-cover" />
                    <div className="text-left flex-1">
                      <div className="font-semibold text-gray-800">{pet.name}</div>
                      <div className="text-xs text-gray-500">{sizeLabels[pet.size]} · {pet.breed}</div>
                    </div>
                    {selectedPetId === pet.id && (
                      <Check className="w-5 h-5 text-primary-500" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="card p-5 mb-6 animate-fade-in" style={{ animationDelay: '0.2s' }}>
          <div className="flex items-center gap-2 mb-4">
            <Scissors className="w-5 h-5 text-primary-500" />
            <h3 className="font-bold text-gray-800">选择服务</h3>
          </div>

          <div className="space-y-3">
            {services.map(service => {
              const isSelected = selectedServiceIds.includes(service.id);
              const price = getServicePrice(service);
              return (
                <button
                  key={service.id}
                  onClick={() => toggleService(service.id)}
                  className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                    isSelected
                      ? 'border-primary-400 bg-primary-50'
                      : 'border-gray-200 hover:border-gray-300 bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <div className={`w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0 mt-0.5 ${
                        isSelected ? 'bg-primary-500' : 'border-2 border-gray-300'
                      }`}>
                        {isSelected && <Check className="w-4 h-4 text-white" />}
                      </div>
                      <div>
                        <div className={`font-semibold ${isSelected ? 'text-primary-700' : 'text-gray-800'}`}>
                          {service.name}
                        </div>
                        <p className="text-sm text-gray-500 mt-1">{service.description}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <Clock className="w-3.5 h-3.5 text-gray-400" />
                          <span className="text-xs text-gray-400">{service.duration}分钟</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-primary-500">¥{price}</div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="card p-5 mb-6 animate-fade-in" style={{ animationDelay: '0.3s' }}>
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="w-5 h-5 text-primary-500" />
            <h3 className="font-bold text-gray-800">选择日期</h3>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1">
            {dates.map(d => {
              const isFullyBooked = fullyBookedDates.has(d.date);
              const isSelected = selectedDate === d.date;
              return (
                <button
                  key={d.date}
                  onClick={() => handleDateSelect(d.date)}
                  disabled={isFullyBooked}
                  className={`flex-shrink-0 w-16 py-3 rounded-xl text-center transition-all ${
                    isSelected
                      ? 'bg-gradient-to-b from-primary-400 to-primary-500 text-white shadow-warm'
                      : isFullyBooked
                      ? 'bg-gray-100 text-gray-300 cursor-not-allowed'
                      : 'bg-white border border-gray-200 hover:border-primary-300'
                  }`}
                >
                  <div className={`text-xs mb-1 ${isSelected ? 'text-primary-100' : 'text-gray-400'}`}>
                    {d.weekday}
                  </div>
                  <div className={`text-xl font-bold ${isSelected ? 'text-white' : 'text-gray-800'}`}>
                    {d.day}
                  </div>
                </button>
              );
            })}
          </div>

          {selectedDate && daySlots.length > 0 && (
            <div className="mt-6">
              <div className="flex items-center gap-2 mb-3">
                <Clock className="w-4 h-4 text-primary-500" />
                <span className="text-sm font-semibold text-gray-700">可选时段</span>
              </div>
              <div className="grid grid-cols-3 md:grid-cols-4 gap-2">
                {daySlots.map(slot => {
                  const isSelected = selectedSlotId === slot.id;
                  const isDisabled = !slot.available;
                  return (
                    <button
                      key={slot.id}
                      onClick={() => handleSlotSelect(slot.id)}
                      disabled={isDisabled}
                      className={`py-2.5 px-3 rounded-lg text-sm font-medium transition-all ${
                        isSelected
                          ? 'bg-primary-500 text-white'
                          : isDisabled
                          ? 'bg-gray-100 text-gray-300 cursor-not-allowed line-through'
                          : 'bg-white border border-gray-200 text-gray-700 hover:border-primary-400 hover:text-primary-600'
                      }`}
                    >
                      {slot.startTime}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="card p-5 mb-6 animate-fade-in" style={{ animationDelay: '0.4s' }}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <RefreshCw className="w-5 h-5 text-primary-500" />
              <h3 className="font-bold text-gray-800">定期预约</h3>
            </div>
            <button
              onClick={() => setRecurringEnabled(!recurringEnabled)}
              className={`relative w-12 h-7 rounded-full transition-colors ${
                recurringEnabled ? 'bg-primary-500' : 'bg-gray-200'
              }`}
            >
              <div className={`absolute top-0.5 w-6 h-6 rounded-full bg-white shadow transition-transform ${
                recurringEnabled ? 'translate-x-5' : 'translate-x-0.5'
              }`} />
            </button>
          </div>

          {recurringEnabled && (
            <div className="bg-primary-50 rounded-xl p-4 animate-fade-in">
              <p className="text-sm text-primary-700 mb-3">每隔几周预约一次？</p>
              <div className="grid grid-cols-3 gap-2">
                {[2, 3, 4].map(weeks => (
                  <button
                    key={weeks}
                    onClick={() => setRecurringWeeks(weeks)}
                    className={`py-2.5 rounded-lg font-medium transition-all ${
                      recurringWeeks === weeks
                        ? 'bg-primary-500 text-white'
                        : 'bg-white text-gray-700 hover:bg-primary-100'
                    }`}
                  >
                    每{weeks}周
                  </button>
                ))}
              </div>
              <p className="text-xs text-primary-600 mt-3">
                系统将按您选择的频率自动生成预约，您可以随时取消。
              </p>
            </div>
          )}
        </div>

        <div className="fixed bottom-0 left-0 right-0 md:relative md:bottom-auto bg-white border-t border-gray-100 p-4 md:p-0 md:mt-6 md:bg-transparent md:border-0">
          <div className="max-w-3xl mx-auto flex items-center justify-between gap-4">
            <div>
              <div className="text-sm text-gray-500">预计总价</div>
              <div className="text-2xl font-bold text-primary-500">
                ¥{totalPrice}
                {recurringEnabled && (
                  <span className="text-sm font-normal text-gray-400 ml-2">/次</span>
                )}
              </div>
            </div>
            <button
              onClick={handleSubmit}
              disabled={!canSubmit || submitting}
              className={`btn-primary flex-1 md:flex-none md:px-10 ${
                !canSubmit || submitting ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              {submitting ? '提交中...' : '确认预约'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function StarIcon(props: any) {
  return (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </svg>
  );
}
