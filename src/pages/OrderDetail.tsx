import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  Check,
  Clock,
  Camera,
  Star,
  MapPin,
  Calendar,
  User,
  PawPrint,
  Package,
  FileText,
  Sparkles,
  ChevronRight,
  Upload,
  MessageSquare,
  CreditCard,
  Loader2
} from 'lucide-react';
import { api } from '../utils/api';
import { useAppStore } from '../store/useAppStore';
import { StarRating } from '../components/StarRating';
import type { Order, ServiceItem, SupplyItem } from '../../shared/types';

interface OrderDetailData extends Order {
  groomerName: string;
  groomerAvatar: string;
  groomerRating: number;
  petName: string;
  petAvatar: string;
  petBreed: string;
  petSize: string;
  petCoatType: string;
  petHealthNotes: string;
  services: ServiceItem[];
}

const statusSteps = [
  { key: 'pending', label: '待确认', icon: Clock },
  { key: 'confirmed', label: '已确认', icon: Check },
  { key: 'in_progress', label: '进行中', icon: Sparkles },
  { key: 'completed', label: '已完成', icon: Check },
  { key: 'paid', label: '已付款', icon: CreditCard },
];

export default function OrderDetail() {
  const { id } = useParams<{ id: string }>();
  const currentUser = useAppStore(state => state.currentUser);
  const updateOrder = useAppStore(state => state.updateOrder);

  const [order, setOrder] = useState<OrderDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const [activePhotoTab, setActivePhotoTab] = useState<'before' | 'after'>('before');

  const isGroomer = currentUser?.role === 'groomer';
  const isOwner = currentUser?.role === 'owner';

  useEffect(() => {
    if (id) {
      loadOrderDetail();
    }
  }, [id]);

  const loadOrderDetail = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await api.orders.get(id!);
      setOrder(data);
    } catch (e: any) {
      setError(e.message || '加载订单详情失败');
    } finally {
      setLoading(false);
    }
  };

  const getCurrentStepIndex = () => {
    if (!order) return -1;
    const statusIndex = statusSteps.findIndex(s => s.key === order.status);
    return statusIndex;
  };

  const handleCheckin = async () => {
    if (!order || actionLoading) return;
    try {
      setActionLoading(true);
      const updated = await api.orders.checkin(order.id);
      setOrder({ ...order, ...updated });
      updateOrder(updated);
    } catch (e: any) {
      setError(e.message || '签到失败');
    } finally {
      setActionLoading(false);
    }
  };

  const handleComplete = async () => {
    if (!order || actionLoading) return;
    try {
      setActionLoading(true);
      const mockBeforePhotos = [
        'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=400&h=300&fit=crop',
        'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=400&h=300&fit=crop',
      ];
      const mockAfterPhotos = [
        'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400&h=300&fit=crop',
        'https://images.unsplash.com/photo-1596492784531-6e6eb5ea9993?w=400&h=300&fit=crop',
      ];
      const mockSupplies: SupplyItem[] = [
        { name: '燕麦沐浴露', type: 'shampoo', notes: '温和配方，适合敏感肌肤' },
        { name: '滋养护毛素', type: 'conditioner', notes: '柔顺毛发，减少打结' },
        { name: '宠物香水', type: 'other', notes: '清新花香' },
      ];
      const mockNotes = '宠物状态良好，洗护过程配合度高。毛发浓密，已彻底清洗并吹干。指甲已修剪，耳朵已清洁。建议下次洗护间隔2-3周。';

      const updated = await api.orders.complete(order.id, {
        beforePhotos: mockBeforePhotos,
        afterPhotos: mockAfterPhotos,
        suppliesUsed: mockSupplies,
        petStatusNotes: mockNotes,
      });
      setOrder({ ...order, ...updated });
      updateOrder(updated);
    } catch (e: any) {
      setError(e.message || '完成服务失败');
    } finally {
      setActionLoading(false);
    }
  };

  const handleConfirmPayment = async () => {
    if (!order || actionLoading) return;
    try {
      setActionLoading(true);
      const updated = await api.orders.confirm(order.id);
      setOrder({ ...order, ...updated });
      updateOrder(updated);
    } catch (e: any) {
      setError(e.message || '确认付款失败');
    } finally {
      setActionLoading(false);
    }
  };

  const handleSubmitReview = async () => {
    if (!order || actionLoading) return;
    try {
      setActionLoading(true);
      await api.reviews.create({
        orderId: order.id,
        ownerId: order.ownerId,
        groomerId: order.groomerId,
        rating,
        comment: reviewText,
      });
      setReviewSubmitted(true);
    } catch (e: any) {
      setError(e.message || '提交评价失败');
    } finally {
      setActionLoading(false);
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatDateTime = (dateStr: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleString('zh-CN', {
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="pt-20 pb-24 md:pb-8">
        <div className="container mx-auto px-4 py-6 max-w-3xl">
          <div className="space-y-6 animate-pulse">
            <div className="card p-6">
              <div className="h-8 bg-gray-200 rounded w-1/3 mb-6" />
              <div className="h-4 bg-gray-200 rounded w-full mb-4" />
              <div className="h-4 bg-gray-200 rounded w-5/6" />
            </div>
            <div className="card p-6">
              <div className="h-6 bg-gray-200 rounded w-1/4 mb-4" />
              <div className="flex justify-between">
                {[1, 2, 3, 4, 5].map(i => (
                  <div key={i} className="flex flex-col items-center">
                    <div className="w-10 h-10 bg-gray-200 rounded-full mb-2" />
                    <div className="h-4 bg-gray-200 rounded w-12" />
                  </div>
                ))}
              </div>
            </div>
            <div className="card p-6">
              <div className="h-6 bg-gray-200 rounded w-1/4 mb-4" />
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-gray-200 rounded-full" />
                <div className="flex-1 space-y-2">
                  <div className="h-5 bg-gray-200 rounded w-1/3" />
                  <div className="h-4 bg-gray-200 rounded w-1/4" />
                </div>
              </div>
            </div>
            <div className="card p-6">
              <div className="h-6 bg-gray-200 rounded w-1/4 mb-4" />
              <div className="space-y-3">
                {[1, 2, 3].map(i => (
                  <div key={i} className="flex justify-between">
                    <div className="h-5 bg-gray-200 rounded w-1/3" />
                    <div className="h-5 bg-gray-200 rounded w-1/6" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error && !order) {
    return (
      <div className="pt-20 pb-24 md:pb-8">
        <div className="container mx-auto px-4 py-12 text-center">
          <div className="text-6xl mb-4">😿</div>
          <p className="text-gray-500 mb-4">{error}</p>
          <button onClick={loadOrderDetail} className="btn-primary">
            重试
          </button>
        </div>
      </div>
    );
  }

  if (!order) {
    return null;
  }

  const currentStepIndex = getCurrentStepIndex();

  return (
    <div className="pt-20 pb-24 md:pb-8">
      <div className="container mx-auto px-4 py-6 max-w-3xl">
        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-4 text-sm">
            {error}
          </div>
        )}

        {/* 订单状态与步骤条 */}
        <div className="card p-6 mb-6 animate-fade-in">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-xl font-bold text-gray-800" style={{ fontFamily: 'Nunito, sans-serif' }}>
                订单详情
              </h1>
              <p className="text-sm text-gray-400 mt-1">订单号：{order.id}</p>
            </div>
            <span className={`chip ${
              order.status === 'paid' ? 'chip-secondary' :
              order.status === 'completed' ? 'chip-primary' :
              order.status === 'cancelled' ? 'bg-gray-100 text-gray-500' :
              'chip-primary'
            }`}>
              {statusSteps.find(s => s.key === order.status)?.label || order.status}
            </span>
          </div>

          {/* 步骤条 */}
          <div className="relative">
            <div className="flex justify-between">
              {statusSteps.map((step, index) => {
                const Icon = step.icon;
                const isActive = index <= currentStepIndex;
                const isCurrent = index === currentStepIndex;

                return (
                  <div key={step.key} className="flex flex-col items-center relative z-10">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${
                        isActive
                          ? 'bg-gradient-to-br from-primary-400 to-primary-500 text-white shadow-warm'
                          : 'bg-gray-100 text-gray-400'
                      } ${isCurrent ? 'ring-4 ring-primary-100 scale-110' : ''}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span
                      className={`text-xs mt-2 font-medium ${
                        isActive ? 'text-primary-600' : 'text-gray-400'
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="absolute top-5 left-0 right-0 h-0.5 -translate-y-1/2">
              <div
                className="h-full bg-gradient-to-r from-primary-400 to-primary-500 transition-all duration-500"
                style={{
                  width: `${currentStepIndex >= 0 ? (currentStepIndex / (statusSteps.length - 1)) * 100 : 0}%`,
                }}
              />
            </div>
            <div className="absolute top-5 left-0 right-0 h-0.5 -translate-y-1/2 bg-gray-100 -z-0" />
          </div>

          {/* 时间信息 */}
          <div className="mt-6 pt-6 border-t border-gray-100 grid grid-cols-2 gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary-50 flex items-center justify-center">
                <Calendar className="w-5 h-5 text-primary-500" />
              </div>
              <div>
                <p className="text-xs text-gray-400">预约时间</p>
                <p className="text-sm font-medium text-gray-700">
                  {order.scheduledDate} {order.scheduledTime}
                </p>
              </div>
            </div>
            {order.checkInTime && (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-secondary-50 flex items-center justify-center">
                  <Check className="w-5 h-5 text-secondary-500" />
                </div>
                <div>
                  <p className="text-xs text-gray-400">签到时间</p>
                  <p className="text-sm font-medium text-gray-700">
                    {formatDateTime(order.checkInTime)}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 洗护师信息卡片 */}
        <div className="card p-6 mb-6 animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <h2 className="text-lg font-bold text-gray-800 mb-4" style={{ fontFamily: 'Nunito, sans-serif' }}>
            洗护师
          </h2>
          <div className="flex items-center gap-4">
            <img
              src={order.groomerAvatar}
              alt={order.groomerName}
              className="w-16 h-16 rounded-full object-cover border-2 border-primary-100"
            />
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-gray-800">{order.groomerName}</h3>
                <span className="chip-primary text-xs">认证洗护师</span>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <StarRating rating={order.groomerRating || 4.8} size="sm" showValue />
                <span className="text-xs text-gray-400">评价</span>
              </div>
            </div>
            <button className="btn-ghost !p-2">
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </button>
          </div>
        </div>

        {/* 宠物信息卡片 */}
        <div className="card p-6 mb-6 animate-slide-up" style={{ animationDelay: '0.15s' }}>
          <h2 className="text-lg font-bold text-gray-800 mb-4" style={{ fontFamily: 'Nunito, sans-serif' }}>
            宠物信息
          </h2>
          <div className="flex items-center gap-4">
            <div className="relative">
              <img
                src={order.petAvatar}
                alt={order.petName}
                className="w-16 h-16 rounded-full object-cover border-2 border-primary-100"
              />
              <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-primary-400 rounded-full flex items-center justify-center">
                <PawPrint className="w-3.5 h-3.5 text-white" />
              </div>
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-gray-800">{order.petName}</h3>
              <p className="text-sm text-gray-500 mt-0.5">{order.petBreed}</p>
              <div className="flex gap-2 mt-2">
                <span className="chip bg-cream-100 text-primary-600 text-xs">
                  {order.petSize === 'small' ? '小型' :
                   order.petSize === 'medium' ? '中型' :
                   order.petSize === 'large' ? '大型' : '超大型'}
                </span>
                <span className="chip bg-cream-100 text-primary-600 text-xs">
                  {order.petCoatType === 'short' ? '短毛' :
                   order.petCoatType === 'medium' ? '中毛' :
                   order.petCoatType === 'long' ? '长毛' :
                   order.petCoatType === 'curly' ? '卷毛' : '无毛'}
                </span>
              </div>
            </div>
          </div>
          {order.petHealthNotes && (
            <div className="mt-4 p-3 bg-cream-50 rounded-xl">
              <p className="text-xs text-gray-400 mb-1">健康备注</p>
              <p className="text-sm text-gray-600">{order.petHealthNotes}</p>
            </div>
          )}
        </div>

        {/* 服务项目列表 */}
        <div className="card p-6 mb-6 animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <div className="flex items-center gap-2 mb-4">
            <Package className="w-5 h-5 text-primary-500" />
            <h2 className="text-lg font-bold text-gray-800" style={{ fontFamily: 'Nunito, sans-serif' }}>
              服务项目
            </h2>
          </div>
          <div className="space-y-3">
            {order.services?.map((service) => (
              <div
                key={service.id}
                className="flex items-center justify-between p-3 bg-cream-50 rounded-xl"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-primary-500" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">{service.name}</p>
                    <p className="text-xs text-gray-400">{service.description}</p>
                  </div>
                </div>
                <span className="font-bold text-primary-600">
                  ¥{service.basePrice}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center">
            <span className="text-gray-500">总计</span>
            <span className="text-2xl font-bold text-primary-600" style={{ fontFamily: 'Nunito, sans-serif' }}>
              ¥{order.totalPrice}
            </span>
          </div>
        </div>

        {/* 打卡签到区域（洗护师视角） */}
        {isGroomer && order.status === 'confirmed' && (
          <div className="card p-6 mb-6 bg-gradient-to-r from-primary-50 to-cream-50 animate-slide-up" style={{ animationDelay: '0.25s' }}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center">
                <MapPin className="w-6 h-6 text-primary-500" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-800" style={{ fontFamily: 'Nunito, sans-serif' }}>
                  到达预约地点
                </h2>
                <p className="text-sm text-gray-500">请在到达后点击签到，开始服务</p>
              </div>
            </div>
            <button
              onClick={handleCheckin}
              disabled={actionLoading}
              className="w-full btn-primary"
            >
              {actionLoading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  签到中...
                </>
              ) : (
                <>
                  <MapPin className="w-5 h-5 mr-2" />
                  立即签到
                </>
              )}
            </button>
          </div>
        )}

        {/* 完成服务按钮（洗护师视角） */}
        {isGroomer && order.status === 'in_progress' && (
          <div className="card p-6 mb-6 bg-gradient-to-r from-secondary-50 to-cream-50 animate-slide-up">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-secondary-100 flex items-center justify-center">
                <Check className="w-6 h-6 text-secondary-500" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-800" style={{ fontFamily: 'Nunito, sans-serif' }}>
                  完成服务
                </h2>
                <p className="text-sm text-gray-500">服务完成后点击确认，将自动上传照片和记录</p>
              </div>
            </div>
            <button
              onClick={handleComplete}
              disabled={actionLoading}
              className="w-full btn bg-gradient-to-r from-secondary-400 to-secondary-500 text-white shadow-warm hover:from-secondary-500 hover:to-secondary-600"
            >
              {actionLoading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  提交中...
                </>
              ) : (
                <>
                  <Check className="w-5 h-5 mr-2" />
                  完成服务
                </>
              )}
            </button>
          </div>
        )}

        {/* 对比照片区域 */}
        {(order.status === 'completed' || order.status === 'paid') && (order.beforePhotos?.length > 0 || order.afterPhotos?.length > 0) && (
          <div className="card p-6 mb-6 animate-slide-up" style={{ animationDelay: '0.3s' }}>
            <div className="flex items-center gap-2 mb-4">
              <Camera className="w-5 h-5 text-primary-500" />
              <h2 className="text-lg font-bold text-gray-800" style={{ fontFamily: 'Nunito, sans-serif' }}>
                洗护对比
              </h2>
            </div>

            {/* 照片标签切换 */}
            <div className="flex gap-2 mb-4">
              <button
                onClick={() => setActivePhotoTab('before')}
                className={`flex-1 py-2.5 rounded-xl font-medium transition-all ${
                  activePhotoTab === 'before'
                    ? 'bg-primary-500 text-white shadow-warm'
                    : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                }`}
              >
                洗护前
              </button>
              <button
                onClick={() => setActivePhotoTab('after')}
                className={`flex-1 py-2.5 rounded-xl font-medium transition-all ${
                  activePhotoTab === 'after'
                    ? 'bg-primary-500 text-white shadow-warm'
                    : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                }`}
              >
                洗护后
              </button>
            </div>

            {/* 照片网格 */}
            <div className="grid grid-cols-2 gap-3">
              {(activePhotoTab === 'before' ? order.beforePhotos : order.afterPhotos)?.map((photo, index) => (
                <div
                  key={index}
                  className="aspect-square rounded-xl overflow-hidden bg-gray-100"
                >
                  <img
                    src={photo}
                    alt={`${activePhotoTab === 'before' ? '洗护前' : '洗护后'} ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>

            {/* 上传按钮（洗护师视角） */}
            {isGroomer && order.status === 'in_progress' && (
              <button className="w-full mt-4 btn-secondary">
                <Upload className="w-5 h-5 mr-2" />
                上传照片
              </button>
            )}
          </div>
        )}

        {/* 用品记录 */}
        {(order.status === 'completed' || order.status === 'paid') && order.suppliesUsed?.length > 0 && (
          <div className="card p-6 mb-6 animate-slide-up" style={{ animationDelay: '0.35s' }}>
            <div className="flex items-center gap-2 mb-4">
              <Package className="w-5 h-5 text-primary-500" />
              <h2 className="text-lg font-bold text-gray-800" style={{ fontFamily: 'Nunito, sans-serif' }}>
                用品记录
              </h2>
            </div>
            <div className="space-y-3">
              {order.suppliesUsed.map((supply, index) => (
                <div
                  key={index}
                  className="flex items-start gap-3 p-3 bg-cream-50 rounded-xl"
                >
                  <div className={`w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center ${
                    supply.type === 'shampoo' ? 'bg-blue-100' :
                    supply.type === 'conditioner' ? 'bg-purple-100' :
                    supply.type === 'medicine' ? 'bg-red-100' :
                    'bg-green-100'
                  }`}>
                    <Sparkles className={`w-5 h-5 ${
                      supply.type === 'shampoo' ? 'text-blue-500' :
                      supply.type === 'conditioner' ? 'text-purple-500' :
                      supply.type === 'medicine' ? 'text-red-500' :
                      'text-green-500'
                    }`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-800">{supply.name}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{supply.notes}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 宠物状态备注 */}
        {(order.status === 'completed' || order.status === 'paid') && order.petStatusNotes && (
          <div className="card p-6 mb-6 animate-slide-up" style={{ animationDelay: '0.4s' }}>
            <div className="flex items-center gap-2 mb-4">
              <FileText className="w-5 h-5 text-primary-500" />
              <h2 className="text-lg font-bold text-gray-800" style={{ fontFamily: 'Nunito, sans-serif' }}>
                宠物状态备注
              </h2>
            </div>
            <div className="p-4 bg-cream-50 rounded-xl">
              <p className="text-sm text-gray-600 leading-relaxed">
                {order.petStatusNotes}
              </p>
            </div>
          </div>
        )}

        {/* 确认付款按钮（宠主视角） */}
        {isOwner && order.status === 'completed' && (
          <div className="card p-6 mb-6 bg-gradient-to-r from-primary-50 to-cream-50 animate-slide-up">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center">
                <CreditCard className="w-6 h-6 text-primary-500" />
              </div>
              <div className="flex-1">
                <h2 className="text-lg font-bold text-gray-800" style={{ fontFamily: 'Nunito, sans-serif' }}>
                  确认付款
                </h2>
                <p className="text-sm text-gray-500">服务已完成，请确认付款</p>
              </div>
              <span className="text-xl font-bold text-primary-600" style={{ fontFamily: 'Nunito, sans-serif' }}>
                ¥{order.totalPrice}
              </span>
            </div>
            <button
              onClick={handleConfirmPayment}
              disabled={actionLoading}
              className="w-full btn-primary"
            >
              {actionLoading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  处理中...
                </>
              ) : (
                <>
                  <CreditCard className="w-5 h-5 mr-2" />
                  确认付款
                </>
              )}
            </button>
          </div>
        )}

        {/* 评价功能 */}
        {isOwner && order.status === 'paid' && !reviewSubmitted && (
          <div className="card p-6 mb-6 animate-slide-up" style={{ animationDelay: '0.45s' }}>
            <div className="flex items-center gap-2 mb-4">
              <MessageSquare className="w-5 h-5 text-primary-500" />
              <h2 className="text-lg font-bold text-gray-800" style={{ fontFamily: 'Nunito, sans-serif' }}>
                服务评价
              </h2>
            </div>

            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-3">请为本次服务打分</p>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setRating(star)}
                    className="transition-transform hover:scale-110 active:scale-95"
                  >
                    <Star
                      className={`w-8 h-8 ${
                        star <= rating
                          ? 'text-yellow-400 fill-yellow-400'
                          : 'text-gray-300'
                      }`}
                    />
                  </button>
                ))}
                <span className="ml-2 text-lg font-bold text-gray-700">
                  {rating}分
                </span>
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm text-gray-600 mb-2">评价内容（可选）</label>
              <textarea
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="分享您的服务体验..."
                className="input min-h-[100px] resize-none"
              />
            </div>

            <button
              onClick={handleSubmitReview}
              disabled={actionLoading}
              className="w-full btn-primary"
            >
              {actionLoading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  提交中...
                </>
              ) : (
                '提交评价'
              )}
            </button>
          </div>
        )}

        {reviewSubmitted && (
          <div className="card p-6 mb-6 bg-secondary-50 text-center animate-fade-in">
            <div className="text-5xl mb-3">🎉</div>
            <h3 className="text-lg font-bold text-gray-800 mb-1" style={{ fontFamily: 'Nunito, sans-serif' }}>
              感谢您的评价！
            </h3>
            <p className="text-sm text-gray-500">您的反馈对我们很重要</p>
          </div>
        )}
      </div>
    </div>
  );
}
