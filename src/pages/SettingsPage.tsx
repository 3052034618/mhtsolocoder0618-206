import { useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Bell, Shield, Palette, Globe, Volume2, Info } from 'lucide-react';

export default function SettingsPage() {
  const navigate = useNavigate();

  const sections = [
    {
      title: '账号设置',
      items: [
        { icon: User, label: '个人信息', desc: '修改头像、昵称、手机号' },
        { icon: Shield, label: '隐私安全', desc: '密码修改、登录设备管理' },
      ]
    },
    {
      title: '通知设置',
      items: [
        { icon: Bell, label: '消息推送', desc: '预约提醒、评价提醒' },
        { icon: Volume2, label: '提醒方式', desc: '短信、App推送' },
      ]
    },
    {
      title: '通用设置',
      items: [
        { icon: Palette, label: '外观主题', desc: '浅色模式' },
        { icon: Globe, label: '语言', desc: '简体中文' },
      ]
    },
    {
      title: '关于',
      items: [
        { icon: Info, label: '关于宠洗到家', desc: '版本 1.0.0' },
      ]
    },
  ];

  return (
    <div className="pt-20 pb-24 md:pb-8">
      <div className="container mx-auto px-4 py-6 max-w-2xl">
        <div className="flex items-center gap-4 mb-6">
          <button onClick={() => navigate(-1)} className="w-10 h-10 rounded-full bg-white shadow-soft flex items-center justify-center text-gray-600 hover:bg-gray-50">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xl font-bold text-gray-800" style={{ fontFamily: 'Nunito, sans-serif' }}>设置</h1>
        </div>

        <div className="space-y-6">
          {sections.map(section => (
            <div key={section.title}>
              <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3 px-1">{section.title}</h2>
              <div className="card overflow-hidden divide-y divide-gray-100">
                {section.items.map(item => {
                  const Icon = item.icon;
                  return (
                    <button key={item.label} className="w-full flex items-center gap-4 p-4 hover:bg-cream-50 transition-colors text-left">
                      <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-gray-500">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-gray-700">{item.label}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{item.desc}</p>
                      </div>
                      <span className="text-gray-300 text-lg">›</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
