import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Package,
  Clock,
  ChevronRight,
  RefreshCw,
  Calendar,
  PawPrint,
  ArrowDown,
  Repeat
} from 'lucide-react';
import { api } from '../utils/api';
import { useAppStore } from '../store/useAppStore';
import type { Order } from '../../shared/types';

interface OrderListItem extends Order {
  groomerName: string;
  groomerAvatar: string;
  petName: string;
  petAvatar: string;
}

type TabKey = 'all' | 'pending_service' | 'in_progress' | 'completed';

const tabs: { key: TabKey; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'pending_service', label: '待服务' },
  { key: 'in_progress', label: '进行中' },
  { key: 'completed', label: '已完成' },
];

const statusConfig: Record<string, { label: string; className: string }> = {
  pending: { label: '待确认', className: 'bg-gray-100 text-gray-500' },
  confirmed: { label: '已确认', className: 'bg-blue-100 text-blue-600' },
  in_progress: { label: '进行中', className: 'bg-primary-100 text-primary-700' },
  completed: { label: '已完成', className: 'bg-secondary-100 text-secondary-700' },
  paid: { label: '已付款', className: 'bg-green-100 text-green-700' },
  cancelled: { label: '已取消', className: 'bg-red-100 text-red-500' },
};

export default function OrdersList() {
  const navigate = useNavigate();
  const currentUser = useAppStore(state => state.currentUser);
  const [orders, setOrders] = useState<OrderListItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>('all');
  const [pullDistance, setPullDistance] = useState(0);
  const [isPulling, setIsPulling] = useState(false);
  const [startY, setStartY] = useState(0);

  const loadOrders = useCallback(async (showRefresh = false) => {
    if (!currentUser?.id) return;

    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      let status: string | undefined;
      if (activeTab === 'pending_service') {
        status = 'confirmed';
      } else if (activeTab === 'in_progress') {
        status = 'in_progress';
      } else if (activeTab === 'completed') {
        status = 'completed';
      }

      const data = await api.orders.list({
        ownerId: currentUser.id,
        status,
      });
      setOrders(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [currentUser?.id, activeTab]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleRefresh = () => {
    loadOrders(true);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (window.scrollY === 0) {
      setStartY(e.touches[0].clientY);
      setIsPulling(true);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isPulling) return;
    const currentY = e.touches[0].clientY;
    const distance = Math.min(currentY - startY, 80);
    if (distance > 0) {
      setPullDistance(distance);
    }
  };

  const handleTouchEnd = () => {
    if (pullDistance >= 60) {
      handleRefresh();
    }
    setPullDistance(0);
    setIsPulling(false);
  };

  const formatDate = (dateStr: string, timeStr: string) => {
    const date = new Date(dateStr);
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    const weekDay = weekDays[date.getDay()];
    return `${month}月${day}日 ${weekDay} ${timeStr}`;
  };

  const getFilteredOrders = () => {
    if (activeTab === 'all') return orders;
    if (activeTab === 'pending_service') {
      return orders.filter(o => o.status === 'confirmed' || o.status === 'pending');
    }
    if (activeTab === 'in_progress') {
      return orders.filter(o => o.status === 'in_progress');
    }
    if (activeTab === 'completed') {
      return orders.filter(o => o.status === 'completed' || o.status === 'paid');
    }
    return orders;
  };

  const filteredOrders = getFilteredOrders();

  return (
    <div
      className="pt-20 pb-24 md:pb-8"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* 下拉刷新指示器 */}
      <div
        className="flex justify-center items-center overflow-hidden transition-all"
        style={{ height: pullDistance, marginTop: -pullDistance }}
      >
        <div className={`flex items-center gap-2 text-primary-500 ${pullDistance >= 60 ? 'text-primary-600' : ''}`}>
          <RefreshCw className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''} ${pullDistance >= 60 ? 'rotate-180' : ''} transition-transform`} />
          <span className="text-sm">
            {refreshing ? '刷新中...' : pullDistance >= 60 ? '松开刷新' : '下拉刷新'}
          </span>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 max-w-2xl">
        {/* 页面标题 */}
        <div className="flex items-center justify-between mb-6 animate-fade-in">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
              <Package className="w-5 h-5 text-primary-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-800" style={{ fontFamily: 'Nunito, sans-serif' }}>
              我的订单
            </h1>
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="p-2 rounded-full hover:bg-cream-100 transition-colors active:scale-90"
          >
            <RefreshCw className={`w-5 h-5 text-gray-500 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {/* Tab 切换 */}
        <div className="card p-1.5 mb-6 animate-slide-up" style={{ animationDelay: '0.05s' }}>
          <div className="flex">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex-1 py-2.5 px-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  activeTab === tab.key
                    ? 'bg-gradient-to-r from-primary-400 to-primary-500 text-white shadow-warm'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-cream-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* 订单列表 */}
        {loading && !refreshing ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="card p-5 animate-pulse">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-gray-200 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <div className="h-5 bg-gray-200 rounded w-1/3" />
                    <div className="h-4 bg-gray-200 rounded w-1/2" />
                  </div>
                  <div className="h-6 bg-gray-200 rounded-full w-16" />
                </div>
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <div className="h-4 bg-gray-200 rounded w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredOrders.length > 0 ? (
          <div className="space-y-4">
            {filteredOrders.map((order, index) => {
              const status = statusConfig[order.status] || statusConfig.pending;
              return (
                <div
                  key={order.id}
                  onClick={() => navigate(`/orders/${order.id}`)}
                  className="card p-5 cursor-pointer hover:shadow-soft-lg hover:-translate-y-0.5 transition-all duration-200 animate-slide-up active:scale-[0.98]"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  {/* 顶部：洗护师信息 + 状态 */}
                  <div className="flex items-center gap-4">
                    <img
                      src={order.groomerAvatar}
                      alt={order.groomerName}
                      className="w-14 h-14 rounded-full object-cover border-2 border-primary-100"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-gray-800 truncate">
                          {order.groomerName}
                        </h3>
                        <span className="chip-primary text-xs">洗护师</span>
                      </div>
                      <div className="flex items-center gap-1.5 mt-1 text-sm text-gray-500">
                        <PawPrint className="w-3.5 h-3.5" />
                        <span className="truncate">{order.petName}</span>
                      </div>
                    </div>
                    <span className={`chip text-xs ${status.className} flex-shrink-0`}>
                      {status.label}
                    </span>
                  </div>

                  {order.recurringId && (
                    <div className="flex items-center gap-1.5 mt-2 ml-[4.25rem]">
                      <Repeat className="w-3.5 h-3.5 text-primary-400" />
                      <span className="text-xs text-primary-500 font-medium">定期预约</span>
                    </div>
                  )}

                  {/* 中间：服务信息 */}
                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <Calendar className="w-4 h-4 text-primary-400" />
                        <span>{formatDate(order.scheduledDate, order.scheduledTime)}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-lg font-bold text-primary-600" style={{ fontFamily: 'Nunito, sans-serif' }}>
                          ¥{order.totalPrice}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* 底部箭头 */}
                  <div className="mt-4 flex justify-end">
                    <div className="flex items-center gap-1 text-xs text-gray-400 group-hover:text-primary-500 transition-colors">
                      <span>查看详情</span>
                      <ChevronRight className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* 空状态 */
          <div className="card p-12 text-center animate-fade-in">
            <div className="w-20 h-20 mx-auto mb-4 bg-cream-100 rounded-full flex items-center justify-center">
              <Package className="w-10 h-10 text-primary-300" />
            </div>
            <h3 className="text-lg font-bold text-gray-700 mb-2" style={{ fontFamily: 'Nunito, sans-serif' }}>
              暂无订单
            </h3>
            <p className="text-sm text-gray-400 mb-6">
              {activeTab === 'all'
                ? '您还没有任何订单记录'
                : `您还没有${tabs.find(t => t.key === activeTab)?.label}的订单`}
            </p>
            <button
              onClick={() => navigate('/')}
              className="btn-primary"
            >
              <Clock className="w-5 h-5 mr-2" />
              立即预约
            </button>
          </div>
        )}

        {/* 下拉刷新提示（桌面端） */}
        <div className="hidden md:flex items-center justify-center gap-2 mt-6 text-sm text-gray-400">
          <ArrowDown className="w-4 h-4" />
          <span>点击刷新按钮或下拉刷新订单列表</span>
        </div>
      </div>
    </div>
  );
}
