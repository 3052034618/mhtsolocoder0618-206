import { useState, useEffect } from 'react';
import { PawPrint, Search, Sparkles } from 'lucide-react';
import { GroomerCard } from '../components/GroomerCard';
import { api } from '../utils/api';
import { useAppStore } from '../store/useAppStore';
import type { Groomer } from '../../shared/types';

const sizeOptions = [
  { value: 'small', label: '小型', desc: '<10kg' },
  { value: 'medium', label: '中型', desc: '10-25kg' },
  { value: 'large', label: '大型', desc: '25-40kg' },
  { value: 'extra_large', label: '超大型', desc: '>40kg' },
];

const coatTypeOptions = [
  { value: 'short', label: '短毛' },
  { value: 'medium', label: '中毛' },
  { value: 'long', label: '长毛' },
  { value: 'curly', label: '卷毛' },
  { value: 'hairless', label: '无毛' },
];

const commonBreeds = ['泰迪', '金毛', '比熊', '柯基', '法斗', '布偶', '英短', '雪纳瑞'];

export default function Home() {
  const [breed, setBreed] = useState('');
  const [size, setSize] = useState('');
  const [coatType, setCoatType] = useState('');
  const [groomers, setGroomers] = useState<(Groomer & { matchScore?: number; matchReasons?: string[] })[]>([]);
  const [loading, setLoading] = useState(false);
  const [recommended, setRecommended] = useState<Groomer[]>([]);

  const currentUser = useAppStore(state => state.currentUser);

  useEffect(() => {
    loadRecommended();
  }, []);

  const loadRecommended = async () => {
    try {
      const data = await api.groomers.list({ limit: 6 });
      setRecommended(data);
    } catch (e) {
      console.error(e);
    }
  };

  const handleRecommend = async () => {
    if (!breed && !size && !coatType) {
      setGroomers(recommended);
      return;
    }
    
    setLoading(true);
    try {
      const data = await api.groomers.recommend({ breed, size, coatType });
      setGroomers(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      handleRecommend();
    }, 300);
    return () => clearTimeout(timer);
  }, [breed, size, coatType]);

  return (
    <div className="pt-20 pb-24 md:pb-8">
      {/* Hero Section */}
      <section className="container mx-auto px-4 py-8 md:py-12">
        <div className="text-center max-w-2xl mx-auto mb-10 animate-fade-in">
          <div className="inline-flex items-center gap-2 bg-primary-100 text-primary-700 px-4 py-2 rounded-full text-sm font-medium mb-4">
            <Sparkles className="w-4 h-4" />
            专业洗护师上门服务
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4" style={{ fontFamily: 'Nunito, sans-serif' }}>
            让爱宠在家享受
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-500 to-primary-600"> 专业洗护</span>
          </h1>
          <p className="text-gray-500 text-lg">
            填写宠物信息，智能匹配最适合的洗护师，上门服务更省心
          </p>
        </div>

        {/* Pet Info Form */}
        <div className="max-w-4xl mx-auto animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <div className="card p-6 md:p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center">
                <PawPrint className="w-6 h-6 text-primary-500" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-800" style={{ fontFamily: 'Nunito, sans-serif' }}>
                  告诉我们爱宠的信息
                </h2>
                <p className="text-sm text-gray-500">为您推荐最合适的洗护师</p>
              </div>
            </div>

            <div className="space-y-6">
              {/* Breed */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  宠物品种
                </label>
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={breed}
                    onChange={(e) => setBreed(e.target.value)}
                    placeholder="输入品种，如：泰迪、金毛、布偶..."
                    className="input pl-12"
                  />
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  {commonBreeds.map(b => (
                    <button
                      key={b}
                      onClick={() => setBreed(breed === b ? '' : b)}
                      className={`px-3 py-1.5 rounded-full text-sm transition-all ${
                        breed === b
                          ? 'bg-primary-500 text-white'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {b}
                    </button>
                  ))}
                </div>
              </div>

              {/* Size */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  体型大小
                </label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {sizeOptions.map(option => (
                    <button
                      key={option.value}
                      onClick={() => setSize(size === option.value ? '' : option.value)}
                      className={`p-4 rounded-xl border-2 transition-all text-center ${
                        size === option.value
                          ? 'border-primary-400 bg-primary-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className={`font-semibold ${size === option.value ? 'text-primary-600' : 'text-gray-700'}`}>
                        {option.label}
                      </div>
                      <div className="text-xs text-gray-400 mt-1">{option.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Coat Type */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  被毛类型
                </label>
                <div className="flex flex-wrap gap-2">
                  {coatTypeOptions.map(option => (
                    <button
                      key={option.value}
                      onClick={() => setCoatType(coatType === option.value ? '' : option.value)}
                      className={`px-5 py-2.5 rounded-full transition-all font-medium ${
                        coatType === option.value
                          ? 'bg-primary-500 text-white shadow-warm'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Groomer Recommendations */}
      <section className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="section-title mb-0">
            {breed || size || coatType ? '为您推荐' : '人气洗护师'}
          </h2>
          {loading && <span className="text-sm text-gray-400">匹配中...</span>}
        </div>

        {groomers.length > 0 || loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {loading
              ? [1, 2, 3].map(i => (
                  <div key={i} className="card animate-pulse">
                    <div className="h-48 bg-gray-200" />
                    <div className="p-5 space-y-3">
                      <div className="h-6 bg-gray-200 rounded w-3/4" />
                      <div className="h-4 bg-gray-200 rounded w-1/2" />
                      <div className="h-4 bg-gray-200 rounded w-full" />
                      <div className="h-4 bg-gray-200 rounded w-2/3" />
                    </div>
                  </div>
                ))
              : groomers.map((groomer, index) => (
                  <div key={groomer.id} style={{ animationDelay: `${index * 0.1}s` }} className="animate-slide-up">
                    <GroomerCard groomer={groomer} />
                  </div>
                ))
            }
          </div>
        ) : (
          <div className="text-center py-12">
            <PawPrint className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">填写宠物信息，为您智能匹配</p>
          </div>
        )}
      </section>

      {/* Features */}
      <section className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: '🏠', title: '上门服务', desc: '专业洗护师上门，爱宠不用出门' },
            { icon: '⭐', title: '真实评价', desc: '所有评价来自真实服务订单' },
            { icon: '📋', title: '健康档案', desc: '记录每次洗护，呵护爱宠健康' },
          ].map((feature, index) => (
            <div key={index} className="card p-6 text-center">
              <div className="text-4xl mb-4">{feature.icon}</div>
              <h3 className="text-lg font-bold text-gray-800 mb-2" style={{ fontFamily: 'Nunito, sans-serif' }}>
                {feature.title}
              </h3>
              <p className="text-gray-500 text-sm">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
