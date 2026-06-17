import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PawPrint, Plus, Weight, Calendar, Sparkles } from 'lucide-react';
import { api } from '../utils/api';
import { useAppStore } from '../store/useAppStore';
import type { Pet } from '../../shared/types';

export default function PetsList() {
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const currentUser = useAppStore(state => state.currentUser);

  useEffect(() => {
    loadPets();
  }, [currentUser?.id]);

  const loadPets = async () => {
    if (!currentUser?.id) return;
    try {
      setLoading(true);
      const data = await api.pets.list(currentUser.id);
      setPets(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-20 pb-8">
        <div className="container mx-auto px-4">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-8 animate-pulse" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="card animate-pulse">
                <div className="h-40 bg-gray-200" />
                <div className="p-5 space-y-3">
                  <div className="h-6 bg-gray-200 rounded w-2/3" />
                  <div className="h-4 bg-gray-200 rounded w-1/2" />
                  <div className="flex gap-3">
                    <div className="h-4 bg-gray-200 rounded w-16" />
                    <div className="h-4 bg-gray-200 rounded w-16" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 pb-8 bg-gradient-to-b from-cream-100 to-cream-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8 animate-fade-in">
          <div>
            <h1 className="text-3xl font-bold text-gray-800" style={{ fontFamily: 'Nunito, sans-serif' }}>
              我的宠物
            </h1>
            <p className="text-gray-500 mt-1">共 {pets.length} 只爱宠</p>
          </div>
          <button className="btn-primary">
            <Plus className="w-5 h-5 mr-2" />
            添加宠物
          </button>
        </div>

        {pets.length === 0 ? (
          <div className="card p-12 text-center animate-fade-in">
            <div className="w-24 h-24 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <PawPrint className="w-12 h-12 text-primary-400" />
            </div>
            <h2 className="text-xl font-bold text-gray-800 mb-2" style={{ fontFamily: 'Nunito, sans-serif' }}>
              还没有宠物档案
            </h2>
            <p className="text-gray-500 mb-6">
              添加您的第一只宠物，开始记录洗护历史
            </p>
            <button className="btn-primary">
              <Plus className="w-5 h-5 mr-2" />
              添加宠物
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {pets.map((pet, index) => (
              <div
                key={pet.id}
                className="animate-slide-up"
                style={{ animationDelay: `${index * 0.08}s` }}
              >
                <Link to={`/pets/${pet.id}`} className="card-hover block">
                  <div className="relative">
                    <img
                      src={pet.avatar}
                      alt={pet.name}
                      className="w-full h-40 object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                    <div className="absolute bottom-3 left-4">
                      <h3 className="text-xl font-bold text-white" style={{ fontFamily: 'Nunito, sans-serif' }}>
                        {pet.name}
                      </h3>
                    </div>
                    <div className="absolute top-3 right-3">
                      <span className="bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-medium text-primary-600">
                        {pet.breed}
                      </span>
                    </div>
                  </div>
                  <div className="p-5">
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4 text-primary-400" />
                        <span>{pet.age}岁</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Weight className="w-4 h-4 text-primary-400" />
                        <span>{pet.weight}kg</span>
                      </div>
                    </div>
                    {pet.healthNotes && (
                      <p className="text-sm text-gray-400 mt-3 line-clamp-2">
                        <Sparkles className="w-3.5 h-3.5 inline mr-1 text-secondary-400" />
                        {pet.healthNotes}
                      </p>
                    )}
                  </div>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
