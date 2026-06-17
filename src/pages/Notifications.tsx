import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Bell, Check, Clock, Star, Repeat } from 'lucide-react';

export default function Notifications() {
  const navigate = useNavigate();

  const notifications = [
    { id: '1', type: 'order', title: '预约已确认', desc: '李美容师已确认您的预约，将于6月20日 10:00上门服务', time: '2小时前', read: false, icon: Check, color: 'bg-secondary-100 text-secondary-600' },
    { id: '2', type: 'recurring', title: '定期预约提醒', desc: '您每2周的定期预约即将到来，下次预约时间：6月25日', time: '1天前', read: false, icon: Repeat, color: 'bg-primary-100 text-primary-600' },
    { id: '3', type: 'review', title: '评价提醒', desc: '您的服务已完成，请对李美容师的服务进行评价', time: '3天前', read: true, icon: Star, color: 'bg-yellow-100 text-yellow-600' },
    { id: '4', type: 'system', title: '系统通知', desc: '宠洗到家新版本上线，体验更多便捷功能！', time: '5天前', read: true, icon: Bell, color: 'bg-blue-100 text-blue-600' },
  ];

  return (
    <div className="pt-20 pb-24 md:pb-8">
      <div className="container mx-auto px-4 py-6 max-w-2xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate(-1)} className="w-10 h-10 rounded-full bg-white shadow-soft flex items-center justify-center text-gray-600 hover:bg-gray-50">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-xl font-bold text-gray-800" style={{ fontFamily: 'Nunito, sans-serif' }}>消息通知</h1>
          </div>
          <button className="text-sm text-primary-600 font-medium hover:text-primary-700">全部已读</button>
        </div>

        <div className="space-y-3">
          {notifications.map(item => {
            const Icon = item.icon;
            return (
              <div key={item.id} className={`card p-4 ${!item.read ? 'border-l-4 border-l-primary-400' : ''}`}>
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-full ${item.color} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className={`font-semibold ${!item.read ? 'text-gray-800' : 'text-gray-600'}`}>{item.title}</h3>
                      {!item.read && <span className="w-2 h-2 rounded-full bg-primary-500" />}
                    </div>
                    <p className="text-sm text-gray-500 mt-1">{item.desc}</p>
                    <div className="flex items-center gap-1 mt-2 text-xs text-gray-400">
                      <Clock className="w-3 h-3" />
                      <span>{item.time}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
