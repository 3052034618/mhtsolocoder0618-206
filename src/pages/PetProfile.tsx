import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  PawPrint,
  Calendar,
  Weight,
  Scissors,
  Pill,
  User,
  FileText,
  Sparkles,
  Clock
} from 'lucide-react';
import { api } from '../utils/api';
import type { Pet, PetRecord, SupplyItem } from '../../shared/types';

interface PetRecordWithInfo extends PetRecord {
  groomerName: string;
  groomerAvatar: string;
  totalPrice: number;
}

export default function PetProfile() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [pet, setPet] = useState<Pet | null>(null);
  const [history, setHistory] = useState<PetRecordWithInfo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    loadPetData(id);
  }, [id]);

  const loadPetData = async (petId: string) => {
    try {
      setLoading(true);
      const [petData, historyData] = await Promise.all([
        api.pets.get(petId),
        api.pets.getHistory(petId)
      ]);
      setPet(petData);
      setHistory(historyData as PetRecordWithInfo[]);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    navigate(-1);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getSupplyIcon = (type: SupplyItem['type']) => {
    switch (type) {
      case 'shampoo':
      case 'conditioner':
        return <Sparkles className="w-3.5 h-3.5" />;
      case 'medicine':
        return <Pill className="w-3.5 h-3.5" />;
      default:
        return <PawPrint className="w-3.5 h-3.5" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-20 pb-8">
        <div className="container mx-auto px-4">
          <button
            onClick={handleBack}
            className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-soft mb-6 animate-pulse"
          >
            <ArrowLeft className="w-5 h-5 text-gray-400" />
          </button>

          <div className="card p-6 mb-6 animate-pulse">
            <div className="flex items-center gap-6">
              <div className="w-24 h-24 bg-gray-200 rounded-2xl" />
              <div className="flex-1 space-y-3">
                <div className="h-8 bg-gray-200 rounded w-1/3" />
                <div className="h-4 bg-gray-200 rounded w-1/4" />
                <div className="flex gap-4">
                  <div className="h-4 bg-gray-200 rounded w-16" />
                  <div className="h-4 bg-gray-200 rounded w-16" />
                </div>
              </div>
            </div>
          </div>

          <div className="card p-6 mb-6 animate-pulse">
            <div className="h-6 bg-gray-200 rounded w-1/4 mb-4" />
            <div className="h-4 bg-gray-200 rounded w-full mb-2" />
            <div className="h-4 bg-gray-200 rounded w-2/3" />
          </div>

          <div className="card p-6 animate-pulse">
            <div className="h-6 bg-gray-200 rounded w-1/4 mb-6" />
            <div className="space-y-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="flex gap-4">
                  <div className="w-3 flex flex-col items-center">
                    <div className="w-3 h-3 bg-gray-200 rounded-full" />
                    <div className="flex-1 w-0.5 bg-gray-200" />
                  </div>
                  <div className="flex-1 space-y-2 pb-6">
                    <div className="h-5 bg-gray-200 rounded w-1/3" />
                    <div className="h-4 bg-gray-200 rounded w-1/4" />
                    <div className="h-20 bg-gray-200 rounded-xl" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!pet) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500">未找到宠物信息</p>
          <button onClick={handleBack} className="btn-primary mt-4">
            返回
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 pb-8 bg-gradient-to-b from-cream-100 to-cream-50">
      <div className="container mx-auto px-4">
        <button
          onClick={handleBack}
          className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-soft mb-6 transition-all hover:shadow-soft-lg hover:scale-105 animate-fade-in"
        >
          <ArrowLeft className="w-5 h-5 text-gray-700" />
        </button>

        <div className="card p-6 mb-6 animate-slide-up">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
            <div className="relative">
              <img
                src={pet.avatar}
                alt={pet.name}
                className="w-28 h-28 rounded-2xl object-cover shadow-soft"
              />
              <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-gradient-to-br from-primary-400 to-primary-500 rounded-full flex items-center justify-center shadow-warm">
                <PawPrint className="w-5 h-5 text-white" />
              </div>
            </div>
            <div className="flex-1 text-center sm:text-left">
              <h1 className="text-3xl font-bold text-gray-800" style={{ fontFamily: 'Nunito, sans-serif' }}>
                {pet.name}
              </h1>
              <p className="text-primary-600 font-medium mt-1">{pet.breed}</p>
              <div className="flex items-center justify-center sm:justify-start gap-4 mt-4">
                <div className="flex items-center gap-1.5 text-gray-500">
                  <Calendar className="w-4 h-4 text-primary-400" />
                  <span className="text-sm">{pet.age}岁</span>
                </div>
                <div className="flex items-center gap-1.5 text-gray-500">
                  <Weight className="w-4 h-4 text-primary-400" />
                  <span className="text-sm">{pet.weight}kg</span>
                </div>
              </div>
              <div className="flex items-center justify-center sm:justify-start gap-2 mt-3">
                <span className="chip-primary text-xs">{pet.size === 'small' ? '小型' : pet.size === 'medium' ? '中型' : pet.size === 'large' ? '大型' : '超大型'}</span>
                <span className="chip-secondary text-xs">
                  {pet.coatType === 'short' ? '短毛' : pet.coatType === 'medium' ? '中毛' : pet.coatType === 'long' ? '长毛' : pet.coatType === 'curly' ? '卷毛' : '无毛'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {pet.healthNotes && (
          <div className="card p-6 mb-6 animate-slide-up" style={{ animationDelay: '0.1s' }}>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 bg-secondary-100 rounded-lg flex items-center justify-center">
                <FileText className="w-4 h-4 text-secondary-500" />
              </div>
              <h2 className="text-lg font-bold text-gray-800" style={{ fontFamily: 'Nunito, sans-serif' }}>
                健康备注
              </h2>
            </div>
            <p className="text-gray-600 leading-relaxed pl-10">
              {pet.healthNotes}
            </p>
          </div>
        )}

        <div className="card p-6 animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <div className="flex items-center gap-2 mb-6">
            <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
              <Clock className="w-4 h-4 text-primary-500" />
            </div>
            <h2 className="text-lg font-bold text-gray-800" style={{ fontFamily: 'Nunito, sans-serif' }}>
              洗护历史
            </h2>
            <span className="text-sm text-gray-400 ml-auto">共 {history.length} 次</span>
          </div>

          {history.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-primary-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <Scissors className="w-8 h-8 text-primary-300" />
              </div>
              <p className="text-gray-400">暂无洗护记录</p>
            </div>
          ) : (
            <div className="relative pl-6">
              <div className="absolute left-3.5 top-2 bottom-2 w-0.5 bg-gradient-to-b from-primary-300 via-primary-200 to-transparent" />

              {history.map((record, index) => (
                <div
                  key={record.id}
                  className="relative mb-8 last:mb-0 animate-slide-up"
                  style={{ animationDelay: `${0.3 + index * 0.1}s` }}
                >
                  <div className="absolute -left-6 top-1 w-7 h-7 bg-gradient-to-br from-primary-400 to-primary-500 rounded-full flex items-center justify-center shadow-warm z-10">
                    <Scissors className="w-3.5 h-3.5 text-white" />
                  </div>

                  <div className="ml-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-primary-500" />
                        <span className="font-semibold text-gray-800">
                          {formatDate(record.date)}
                        </span>
                      </div>
                      <span className="text-lg font-bold text-primary-500">
                        ¥{record.totalPrice}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 mb-3">
                      {record.groomerAvatar ? (
                        <img
                          src={record.groomerAvatar}
                          alt={record.groomerName}
                          className="w-6 h-6 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-6 h-6 bg-gray-200 rounded-full flex items-center justify-center">
                          <User className="w-3 h-3 text-gray-400" />
                        </div>
                      )}
                      <span className="text-sm text-gray-500">
                        {record.groomerName || '未知洗护师'}
                      </span>
                    </div>

                    <div className="bg-cream-50 rounded-xl p-4 border border-cream-200">
                      <div className="mb-3">
                        <div className="flex items-center gap-1.5 mb-2">
                          <Scissors className="w-4 h-4 text-primary-500" />
                          <span className="text-sm font-medium text-gray-700">服务项目</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5 pl-5">
                          {record.services.map((service, idx) => (
                            <span
                              key={idx}
                              className="px-2.5 py-1 bg-primary-100 text-primary-700 rounded-full text-xs font-medium"
                            >
                              {service}
                            </span>
                          ))}
                        </div>
                      </div>

                      {record.supplies && record.supplies.length > 0 && (
                        <div className="mb-3">
                          <div className="flex items-center gap-1.5 mb-2">
                            <Pill className="w-4 h-4 text-secondary-500" />
                            <span className="text-sm font-medium text-gray-700">使用用品</span>
                          </div>
                          <div className="space-y-1.5 pl-5">
                            {record.supplies.map((supply, idx) => (
                              <div key={idx} className="flex items-center gap-2 text-sm text-gray-600">
                                <span className="text-secondary-500">
                                  {getSupplyIcon(supply.type)}
                                </span>
                                <span>{supply.name}</span>
                                {supply.notes && (
                                  <span className="text-gray-400 text-xs">({supply.notes})</span>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {record.notes && (
                        <div>
                          <div className="flex items-center gap-1.5 mb-2">
                            <FileText className="w-4 h-4 text-gray-400" />
                            <span className="text-sm font-medium text-gray-700">备注</span>
                          </div>
                          <p className="text-sm text-gray-500 pl-5">
                            {record.notes}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
