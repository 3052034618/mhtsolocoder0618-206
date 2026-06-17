import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Calendar,
  PawPrint,
  Repeat,
  ChevronRight,
  Settings,
  Heart,
  Bell,
  HelpCircle,
  LogOut,
  Pause,
  Play,
  Clock,
  Package,
  Star
} from 'lucide-react';
import { api } from '../utils/api';
import { useAppStore } from '../store/useAppStore';
import type { RecurringBooking } from '../../shared/types';

const menuItems = [
  { icon: Package, label: '我的订单', path: '/orders', color: 'bg-primary-100 text-primary-600' },
  { icon: PawPrint, label: '我的宠物', path: '/pets', color: 'bg-secondary-100 text-secondary-600' },
  { icon: Repeat, label: '定期预约', path: '/recurring', color: 'bg-blue-100 text-blue-600' },
  { icon: Heart, label: '我的收藏', path: '/favorites', color: 'bg-pink-100 text-pink-600' },
  { icon: Bell, label: '消息通知', path: '/notifications', color: 'bg-yellow-100 text-yellow-600' },
  { icon: Settings, label: '设置', path: '/settings', color: 'bg-gray-100 text-gray-600' },
  { icon: HelpCircle, label: '帮助中心', path: '/help', color: 'bg-purple-100 text-purple-600' },
];

const quickActions = [
  { icon: Calendar, label: '立即预约', path: '/', color: 'from-primary-400 to-primary-500' },
  { icon: Star, label: '评价订单', path: '/orders', color: 'from-secondary-400 to-secondary-500' },
];

export default function Profile() {
  const navigate = useNavigate();
  const currentUser = useAppStore(state => state.currentUser);
  const [recurringBookings, setRecurringBookings] = useState<RecurringBooking[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (currentUser) {
      loadRecurringBookings();
    }
  }, [currentUser]);

  const loadRecurringBookings = async () => {
    try {
      setLoading(true);
      const data = await api.recurring.list({ ownerId: currentUser?.id });
      setRecurringBookings(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleRecurring = async (id: string, currentStatus: string) => {
    try {
      const newStatus = currentStatus === 'active' ? 'paused' : 'active';
      const updated = await api.recurring.update(id, { status: newStatus });
      setRecurringBookings(prev =>
        prev.map(item =>
          item.id === id ? { ...item, ...updated } : item
        )
      );
    } catch (e) {
      console.error(e);
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'long',
    });
  };

  const getDayOfWeekLabel = (day: number) => {
    const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    return days[day];
  };

  const getRoleLabel = (role: string) => {
    return role === 'owner' ? '宠物主人' : '洗护师';
  };

  return (
    <div className="pt-20 pb-24 md:pb-8">
      <div className="container mx-auto px-4 py-6 max-w-2xl">
        {/* 用户信息卡片 */}
        <div className="card p-6 mb-6 bg-gradient-to-r from-primary-400 via-primary-500 to-primary-600 text-white animate-fade-in">
          <div className="flex items-center gap-4">
            <img
              src={currentUser?.avatar}
              alt={currentUser?.name}
              className="w-20 h-20 rounded-full object-cover border-4 border-white/30 shadow-lg"
            />
            <div className="flex-1">
              <h1 className="text-2xl font-bold" style={{ fontFamily: 'Nunito, sans-serif' }}>
                {currentUser?.name}
              </h1>
              <div className="flex items-center gap-2 mt-1">
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-white/20 rounded-full text-sm">
                  <User className="w-3.5 h-3.5" />
                  {getRoleLabel(currentUser?.role || 'owner')}
                </span>
              </div>
            </div>
            <button className="p-2 bg-white/20 rounded-full hover:bg-white/30 transition-colors">
              <Settings className="w-5 h-5" />
            </button>
          </div>

          {/* 快捷统计 */}
          <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-white/20">
            <div className="text-center">
              <p className="text-2xl font-bold" style={{ fontFamily: 'Nunito, sans-serif' }}>12</p>
              <p className="text-sm text-white/80">累计订单</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold" style={{ fontFamily: 'Nunito, sans-serif' }}>3</p>
              <p className="text-sm text-white/80">宠物数量</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold" style={{ fontFamily: 'Nunito, sans-serif' }}>2</p>
              <p className="text-sm text-white/80">定期预约</p>
            </div>
          </div>
        </div>

        {/* 快捷操作 */}
        <div className="grid grid-cols-2 gap-4 mb-6 animate-slide-up" style={{ animationDelay: '0.1s' }}>
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.label}
                onClick={() => navigate(action.path)}
                className={`card p-4 bg-gradient-to-r ${action.color} text-white hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 active:scale-95`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="font-semibold">{action.label}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* 定期预约区域 */}
        <div className="card p-6 mb-6 animate-slide-up" style={{ animationDelay: '0.15s' }}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center">
                <Repeat className="w-4 h-4 text-primary-600" />
              </div>
              <h2 className="text-lg font-bold text-gray-800" style={{ fontFamily: 'Nunito, sans-serif' }}>
                定期预约
              </h2>
            </div>
            <button
              onClick={() => navigate('/recurring')}
              className="text-sm text-primary-600 font-medium flex items-center gap-1 hover:text-primary-700"
            >
              查看全部
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2].map(i => (
                <div key={i} className="h-20 bg-gray-100 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : recurringBookings.length > 0 ? (
            <div className="space-y-3">
              {recurringBookings.slice(0, 3).map((booking) => (
                <div
                  key={booking.id}
                  className="p-4 bg-cream-50 rounded-xl flex items-center gap-4 hover:bg-cream-100 transition-colors"
                >
                  <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0">
                    <Clock className="w-6 h-6 text-primary-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-gray-800 truncate">
                        每{booking.frequencyWeeks}周 · {getDayOfWeekLabel(booking.dayOfWeek)}
                      </p>
                      <span className={`chip text-xs ${
                        booking.status === 'active'
                          ? 'bg-secondary-100 text-secondary-700'
                          : 'bg-gray-100 text-gray-500'
                      }`}>
                        {booking.status === 'active' ? '进行中' : '已暂停'}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 mt-1">
                      {booking.timeSlot} · 下次 {formatDate(booking.nextBookingDate)}
                    </p>
                  </div>
                  <button
                    onClick={() => handleToggleRecurring(booking.id, booking.status)}
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all active:scale-90 ${
                      booking.status === 'active'
                        ? 'bg-orange-100 text-orange-600 hover:bg-orange-200'
                        : 'bg-secondary-100 text-secondary-600 hover:bg-secondary-200'
                    }`}
                  >
                    {booking.status === 'active' ? (
                      <Pause className="w-5 h-5" />
                    ) : (
                      <Play className="w-5 h-5" />
                    )}
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Repeat className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 text-sm">暂无定期预约</p>
              <button
                onClick={() => navigate('/')}
                className="mt-3 text-primary-600 text-sm font-medium hover:text-primary-700"
              >
                去创建定期预约
              </button>
            </div>
          )}
        </div>

        {/* 功能菜单列表 */}
        <div className="card overflow-hidden animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <div className="p-6 pb-4">
            <h2 className="text-lg font-bold text-gray-800" style={{ fontFamily: 'Nunito, sans-serif' }}>
              功能菜单
            </h2>
          </div>
          <div className="divide-y divide-gray-100">
            {menuItems.map((item, index) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  onClick={() => navigate(item.path)}
                  className="w-full flex items-center gap-4 px-6 py-4 hover:bg-cream-50 transition-all duration-200 active:bg-cream-100 group"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <div className={`w-10 h-10 rounded-xl ${item.color} flex items-center justify-center transition-transform group-hover:scale-110`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="flex-1 text-left font-medium text-gray-700">
                    {item.label}
                  </span>
                  <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-primary-400 group-hover:translate-x-1 transition-all" />
                </button>
              );
            })}
          </div>
        </div>

        {/* 退出登录按钮 */}
        <button className="w-full mt-6 py-4 text-gray-500 font-medium flex items-center justify-center gap-2 hover:text-red-500 transition-colors animate-slide-up" style={{ animationDelay: '0.25s' }}>
          <LogOut className="w-5 h-5" />
          退出登录
        </button>
      </div>
    </div>
  );
}
