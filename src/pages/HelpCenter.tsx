import { useNavigate } from 'react-router-dom';
import { ArrowLeft, MessageCircle, Phone, Mail, ChevronRight, BookOpen, HelpCircle, FileText, Shield } from 'lucide-react';

export default function HelpCenter() {
  const navigate = useNavigate();

  const faqs = [
    { q: '如何预约洗护服务？', a: '首页填写宠物信息后，系统会推荐合适的洗护师，选择洗护师后即可预约。' },
    { q: '定期预约怎么使用？', a: '预约时开启定期预约开关，设置频率，系统会自动提醒您下次预约时间。' },
    { q: '如何取消预约？', a: '在订单详情页点击取消按钮即可取消，建议提前24小时取消。' },
    { q: '对服务不满意怎么办？', a: '可以在订单完成后进行评价，差评会通知洗护师改进。多次差评的洗护师将被下架。' },
    { q: '洗护师迟到怎么办？', a: '如洗护师超过预约时间30分钟未到，可联系客服处理。' },
  ];

  const contactItems = [
    { icon: Phone, label: '客服电话', value: '400-888-6666', color: 'bg-primary-100 text-primary-600' },
    { icon: Mail, label: '邮箱', value: 'help@chongxi.com', color: 'bg-blue-100 text-blue-600' },
    { icon: MessageCircle, label: '在线客服', value: '9:00-21:00', color: 'bg-secondary-100 text-secondary-600' },
  ];

  const guideItems = [
    { icon: BookOpen, label: '新手指南', desc: '快速了解平台功能' },
    { icon: FileText, label: '服务协议', desc: '了解服务条款和规则' },
    { icon: Shield, label: '隐私政策', desc: '了解我们如何保护您的信息' },
  ];

  return (
    <div className="pt-20 pb-24 md:pb-8">
      <div className="container mx-auto px-4 py-6 max-w-2xl">
        <div className="flex items-center gap-4 mb-6">
          <button onClick={() => navigate(-1)} className="w-10 h-10 rounded-full bg-white shadow-soft flex items-center justify-center text-gray-600 hover:bg-gray-50">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xl font-bold text-gray-800" style={{ fontFamily: 'Nunito, sans-serif' }}>帮助中心</h1>
        </div>

        <div className="card p-5 mb-6 bg-gradient-to-r from-primary-400 to-primary-500 text-white">
          <div className="flex items-center gap-3 mb-3">
            <HelpCircle className="w-8 h-8" />
            <h2 className="text-lg font-bold" style={{ fontFamily: 'Nunito, sans-serif' }}>有什么可以帮您？</h2>
          </div>
          <p className="text-sm text-white/80">常见问题可查看下方FAQ，也可联系客服获取帮助</p>
        </div>

        <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3 px-1">联系方式</h2>
        <div className="card overflow-hidden divide-y divide-gray-100 mb-6">
          {contactItems.map(item => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="flex items-center gap-4 p-4">
                <div className={`w-10 h-10 rounded-xl ${item.color} flex items-center justify-center`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-700">{item.label}</p>
                  <p className="text-sm text-gray-500">{item.value}</p>
                </div>
              </div>
            );
          })}
        </div>

        <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3 px-1">使用指南</h2>
        <div className="card overflow-hidden divide-y divide-gray-100 mb-6">
          {guideItems.map(item => {
            const Icon = item.icon;
            return (
              <button key={item.label} className="w-full flex items-center gap-4 p-4 hover:bg-cream-50 transition-colors text-left">
                <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-gray-500">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-700">{item.label}</p>
                  <p className="text-xs text-gray-400">{item.desc}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-300" />
              </button>
            );
          })}
        </div>

        <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3 px-1">常见问题</h2>
        <div className="space-y-3">
          {faqs.map((faq, index) => (
            <details key={index} className="card overflow-hidden group">
              <summary className="flex items-center justify-between p-4 cursor-pointer hover:bg-cream-50 transition-colors font-medium text-gray-700">
                {faq.q}
                <ChevronRight className="w-4 h-4 text-gray-300 group-open:rotate-90 transition-transform" />
              </summary>
              <div className="px-4 pb-4 text-sm text-gray-500 border-t border-gray-100 pt-3">
                {faq.a}
              </div>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
}
