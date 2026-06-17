import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Repeat, Pause, Play, Calendar, Clock, Trash2 } from 'lucide-react';
import { api } from '../utils/api';
import { useAppStore } from '../store/useAppStore';
import type { RecurringBooking } from '../../shared/types';

const weekdayLabels = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

export default function RecurringPage() {
  const navigate = useNavigate();
  const currentUser = useAppStore(state => state.currentUser);
  const [bookings, setBookings] = useState<RecurringBooking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (currentUser) loadBookings();
  }, [currentUser]);

  const loadBookings = async () => {
    try {
      const data = await api.recurring.list({ ownerId: currentUser?.id });
      setBookings(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (id: string, currentStatus: string) => {
    try {
      const newStatus = currentStatus === 'active' ? 'paused' : 'active';
      const updated = await api.recurring.update(id, { status: newStatus });
      setBookings(prev =>
        prev.map(item =>
          item.id === id ? { ...item, ...updated } : item
        )
      );
    } catch (e) {
      console.error(e);
    }
  };

  const handleCancel = async (id: string) => {
    if (!confirm('确定要取消这个定期预约吗？')) return;
    try {
      await api.recurring.update(id, { status: 'cancelled' });
      setBookings(prev => prev.filter(item => item.id !== id));
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="pt-20 pb-24 md:pb-8">
      <div className="container mx-auto px-4 py-6 max-w-2xl">
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-full bg-white shadow-soft flex items-center justify-center text-gray-600 hover:bg-gray-50"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xl font-bold text-gray-800" style={{ fontFamily: 'Nunito, sans-serif' }}>
            定期预约
          </h1>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2].map(i => (
              <div key={i} className="card p-5 animate-pulse">
                <div className="h-6 bg-gray-200 rounded w-1/3 mb-3" />
                <div className="h-4 bg-gray-200 rounded w-2/3 mb-2" />
                <div className="h-4 bg-gray-200 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : bookings.length > 0 ? (
          <div className="space-y-4">
            {bookings.map(booking => (
              <div key={booking.id} className="card p-5">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center">
                    <Repeat className="w-6 h-6 text-primary-500" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-gray-800">
                        每{booking.frequencyWeeks}周
                      </h3>
                      <span className={`chip text-xs ${
                        booking.status === 'active'
                          ? 'bg-secondary-100 text-secondary-700'
                          : booking.status === 'paused'
                          ? 'bg-yellow-100 text-yellow-700'
                          : 'bg-gray-100 text-gray-500'
                      }`}>
                        {booking.status === 'active' ? '进行中' : booking.status === 'paused' ? '已暂停' : '已取消'}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 mt-1">
                      {weekdayLabels[booking.dayOfWeek]} · {booking.timeSlot}
                    </p>
                  </div>
                </div>

                <div className="bg-cream-50 rounded-xl p-4 space-y-2">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Calendar className="w-4 h-4 text-primary-400" />
                    <span>下次预约：{new Date(booking.nextBookingDate).toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Clock className="w-4 h-4 text-primary-400" />
                    <span>预约时段：{booking.timeSlot}</span>
                  </div>
                </div>

                <div className="flex gap-3 mt-4">
                  {booking.status !== 'cancelled' && (
                    <>
                      <button
                        onClick={() => handleToggle(booking.id, booking.status)}
                        className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-medium transition-all ${
                          booking.status === 'active'
                            ? 'bg-yellow-50 text-yellow-700 hover:bg-yellow-100'
                            : 'bg-secondary-50 text-secondary-700 hover:bg-secondary-100'
                        }`}
                      >
                        {booking.status === 'active' ? (
                          <><Pause className="w-4 h-4" />暂停</>
                        ) : (
                          <><Play className="w-4 h-4" />继续</>
                        )}
                      </button>
                      <button
                        onClick={() => handleCancel(booking.id)}
                        className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-medium bg-red-50 text-red-600 hover:bg-red-100 transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                        取消
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <Repeat className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-gray-500 mb-2">暂无定期预约</h3>
            <p className="text-sm text-gray-400 mb-6">预约服务时开启定期预约，系统会自动提醒您</p>
            <button onClick={() => navigate('/')} className="btn-primary">
              去预约服务
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
