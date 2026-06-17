import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Clock, Award, User, Calendar, ChevronRight } from 'lucide-react';
import { StarRating } from '../components/StarRating';
import { api } from '../utils/api';
import type { Groomer, ServiceItem, Review } from '../../shared/types';

type GroomerDetailData = Groomer & { services: ServiceItem[]; reviews: Review[]; photos: string[] };

export default function GroomerDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [groomer, setGroomer] = useState<GroomerDetailData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    loadGroomerDetail(id);
  }, [id]);

  const loadGroomerDetail = async (groomerId: string) => {
    try {
      setLoading(true);
      const data = await api.groomers.get(groomerId);
      setGroomer(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    navigate(-1);
  };

  if (loading) {
    return (
      <div className="min-h-screen pb-24">
        <div className="relative">
          <div className="h-72 bg-gray-200 animate-pulse" />
          <button
            onClick={handleBack}
            className="absolute top-4 left-4 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-soft"
          >
            <ArrowLeft className="w-5 h-5 text-gray-700" />
          </button>
        </div>
        <div className="container mx-auto px-4 -mt-12 relative z-10">
          <div className="card p-6 animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/3 mb-3" />
            <div className="h-4 bg-gray-200 rounded w-1/4 mb-4" />
            <div className="flex gap-4">
              <div className="h-4 bg-gray-200 rounded w-20" />
              <div className="h-4 bg-gray-200 rounded w-20" />
            </div>
          </div>
        </div>
        <div className="container mx-auto px-4 py-6 space-y-6">
          <div className="card p-6 animate-pulse">
            <div className="h-6 bg-gray-200 rounded w-1/4 mb-4" />
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-20 bg-gray-200 rounded-xl" />
              ))}
            </div>
          </div>
          <div className="card p-6 animate-pulse">
            <div className="h-6 bg-gray-200 rounded w-1/4 mb-4" />
            <div className="h-4 bg-gray-200 rounded w-full mb-2" />
            <div className="h-4 bg-gray-200 rounded w-full mb-2" />
            <div className="h-4 bg-gray-200 rounded w-3/4" />
          </div>
        </div>
      </div>
    );
  }

  if (!groomer) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500">未找到洗护师信息</p>
          <button onClick={handleBack} className="btn-primary mt-4">
            返回
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24">
      <div className="relative">
        <img
          src={groomer.avatar}
          alt={groomer.name}
          className="w-full h-72 object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        <button
          onClick={handleBack}
          className="absolute top-4 left-4 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-soft transition-all hover:bg-white"
        >
          <ArrowLeft className="w-5 h-5 text-gray-700" />
        </button>
      </div>

      <div className="container mx-auto px-4 -mt-16 relative z-10">
        <div className="card p-6 animate-slide-up">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-800" style={{ fontFamily: 'Nunito, sans-serif' }}>
                {groomer.name}
              </h1>
              <div className="flex items-center gap-3 mt-2">
                <StarRating rating={groomer.rating} size="md" showValue />
                <span className="text-sm text-gray-500">
                  {groomer.reviewCount} 条评价
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1.5 bg-primary-100 text-primary-700 px-3 py-2 rounded-xl">
              <Award className="w-5 h-5" />
              <span className="font-semibold">{groomer.experienceYears}年经验</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mt-4">
            {groomer.specialties.map((specialty, index) => (
              <span key={index} className="chip-primary text-sm">
                {specialty}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 space-y-6">
        <section className="card p-6 animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <h2 className="section-title mb-4">服务项目</h2>
          <div className="space-y-3">
            {groomer.services.map((service, index) => (
              <div
                key={service.id}
                className="p-4 rounded-xl bg-cream-50 border border-cream-200 hover:border-primary-200 transition-all"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-800">{service.name}</h3>
                    <p className="text-sm text-gray-500 mt-1">{service.description}</p>
                    <div className="flex items-center gap-1 mt-2 text-gray-400">
                      <Clock className="w-4 h-4" />
                      <span className="text-sm">{service.duration}分钟</span>
                    </div>
                  </div>
                  <div className="text-right ml-4">
                    <div className="text-xl font-bold text-primary-500">
                      ¥{service.basePrice}
                    </div>
                    <div className="text-xs text-gray-400">起</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="card p-6 animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <h2 className="section-title mb-4">洗护师简介</h2>
          <p className="text-gray-600 leading-relaxed">{groomer.bio}</p>
        </section>

        {groomer.photos && groomer.photos.length > 0 && (
          <section className="card p-6 animate-slide-up" style={{ animationDelay: '0.3s' }}>
            <h2 className="section-title mb-4">真实上门照片</h2>
            <div className="grid grid-cols-3 gap-2">
              {groomer.photos.map((photo, index) => (
                <div
                  key={index}
                  className="aspect-square rounded-xl overflow-hidden"
                >
                  <img
                    src={photo}
                    alt={`服务照片 ${index + 1}`}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="card p-6 animate-slide-up" style={{ animationDelay: '0.4s' }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title mb-0">用户评价</h2>
            <span className="text-sm text-gray-500">
              共 {groomer.reviews?.length || 0} 条
            </span>
          </div>
          <div className="space-y-4">
            {groomer.reviews && groomer.reviews.length > 0 ? (
              groomer.reviews.map((review, index) => (
                <div
                  key={review.id}
                  className="pb-4 border-b border-gray-100 last:border-b-0 last:pb-0"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
                      <User className="w-5 h-5 text-primary-500" />
                    </div>
                    <div className="flex-1">
                      <div className="font-medium text-gray-800">
                        宠物主人{index + 1}
                      </div>
                      <StarRating rating={review.rating} size="sm" />
                    </div>
                    <div className="text-xs text-gray-400">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mt-3 pl-13">
                    {review.comment}
                  </p>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-400">暂无评价</p>
              </div>
            )}
          </div>
        </section>
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 p-4 shadow-lg z-50">
        <div className="container mx-auto flex items-center gap-4">
          <div className="flex-1">
            <div className="text-sm text-gray-500">服务起价</div>
            <div className="text-2xl font-bold text-primary-500">
              ¥{groomer.services[0]?.basePrice || 0}
            </div>
          </div>
          <Link
            to={`/booking/${groomer.id}`}
            className="btn-primary flex-1 max-w-xs"
          >
            <Calendar className="w-5 h-5 mr-2" />
            立即预约
            <ChevronRight className="w-5 h-5 ml-1" />
          </Link>
        </div>
      </div>
    </div>
  );
}
