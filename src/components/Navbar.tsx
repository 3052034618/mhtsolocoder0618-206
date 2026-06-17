import { Link, useLocation } from 'react-router-dom';
import { Home, Calendar, User, PawPrint } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

export function Navbar() {
  const location = useLocation();
  const currentUser = useAppStore(state => state.currentUser);

  const navItems = [
    { path: '/', label: '首页', icon: Home },
    { path: '/orders', label: '订单', icon: Calendar },
    { path: '/pets', label: '宠物', icon: PawPrint },
    { path: '/profile', label: '我的', icon: User },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-b border-primary-100">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-primary-500 flex items-center justify-center shadow-warm">
              <PawPrint className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-800" style={{ fontFamily: 'Nunito, sans-serif' }}>
              宠洗到家
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {navItems.map(item => (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all duration-200 ${
                  location.pathname === item.path
                    ? 'bg-primary-100 text-primary-600 font-semibold'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <item.icon className="w-4 h-4" />
                <span>{item.label}</span>
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-3">
            {currentUser && (
              <div className="flex items-center gap-2">
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-9 h-9 rounded-full object-cover border-2 border-primary-200"
                />
                <span className="hidden sm:block text-sm font-medium text-gray-700">{currentUser.name}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 safe-area-bottom">
        <div className="flex justify-around py-2">
          {navItems.map(item => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center gap-1 px-4 py-1 ${
                location.pathname === item.path
                  ? 'text-primary-500'
                  : 'text-gray-400'
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="text-xs">{item.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
