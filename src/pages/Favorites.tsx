import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Heart, Star, Trash2 } from 'lucide-react';

export default function Favorites() {
  const navigate = useNavigate();

  const favorites = [
    { id: '1', name: '李美容师', rating: 4.9, avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&h=100&fit=crop', specialty: '泰迪 · 比熊 · 金毛' },
    { id: '3', name: '张造型师', rating: 4.8, avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop', specialty: '贵宾 · 雪纳瑞 · 创意造型' },
  ];

  return (
    <div className="pt-20 pb-24 md:pb-8">
      <div className="container mx-auto px-4 py-6 max-w-2xl">
        <div className="flex items-center gap-4 mb-6">
          <button onClick={() => navigate(-1)} className="w-10 h-10 rounded-full bg-white shadow-soft flex items-center justify-center text-gray-600 hover:bg-gray-50">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xl font-bold text-gray-800" style={{ fontFamily: 'Nunito, sans-serif' }}>我的收藏</h1>
        </div>

        <div className="space-y-3">
          {favorites.map(item => (
            <div key={item.id} className="card p-4 flex items-center gap-4 hover:shadow-soft-lg transition-all cursor-pointer" onClick={() => navigate(`/groomer/groomer_00${item.id}`)}>
              <img src={item.avatar} alt={item.name} className="w-14 h-14 rounded-full object-cover" />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-gray-800">{item.name}</h3>
                  <div className="flex items-center gap-1 text-yellow-500">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    <span className="text-sm font-medium">{item.rating}</span>
                  </div>
                </div>
                <p className="text-sm text-gray-500 mt-1">{item.specialty}</p>
              </div>
              <button className="p-2 text-red-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors">
                <Heart className="w-5 h-5 fill-current" />
              </button>
            </div>
          ))}
        </div>

        <div className="mt-6 p-4 bg-cream-50 rounded-xl text-center">
          <p className="text-sm text-gray-500">收藏喜欢的洗护师，方便下次预约</p>
        </div>
      </div>
    </div>
  );
}
