import React, { useState, useEffect, useCallback } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  FiHome, 
  FiLayers, 
  FiUsers, 
  FiUserCheck,
  FiShoppingBag, 
  FiTruck, 
  FiDollarSign, 
  FiSettings, 
  FiTag,
  FiLifeBuoy,
  FiLogOut,
  FiBell,
  FiSearch,
  FiMenu,
  FiX
} from 'react-icons/fi';
import Swal from 'sweetalert2';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { adminPanelApi } from '../services/api';

export default function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [headerSearch, setHeaderSearch] = useState('');
  const [searchMenuOpen, setSearchMenuOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [alertsData, setAlertsData] = useState({
    totalAlerts: 0,
    alerts: {
      pendingVendorsCount: 0,
      openTicketsCount: 0,
      pendingQuotesCount: 0,
      pendingPayoutDriversCount: 0,
      newOrdersCount: 0,
    },
  });
  const navigate = useNavigate();
  const { admin, logout } = useAuth();
  const { setLanguage, t, isEnglish } = useLanguage();

  const fetchAlerts = useCallback(async () => {
    try {
      const res = await adminPanelApi.getAlerts();
      if (res?.success) {
        setAlertsData({
          totalAlerts: Number(res.totalAlerts || 0),
          alerts: res.alerts || {},
        });
      }
    } catch (_) {}
  }, []);

  useEffect(() => {
    fetchAlerts();
    const timer = setInterval(fetchAlerts, 30000);
    return () => clearInterval(timer);
  }, [fetchAlerts]);

  const handleGlobalSearchNavigate = (targetPath) => {
    const q = headerSearch.trim();
    setSearchMenuOpen(false);
    navigate(q ? `${targetPath}?search=${encodeURIComponent(q)}` : targetPath);
  };

  const handleLogout = () => {
    Swal.fire({
      title: t('logoutConfirmTitle'),
      text: t('logoutConfirmText'),
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#0052CC',
      cancelButtonColor: '#64748b',
      confirmButtonText: t('logoutConfirmBtn'),
      cancelButtonText: t('cancel')
    }).then((result) => {
      if (result.isConfirmed) {
        logout();
        toast.success(t('logoutSuccess'));
        navigate('/login');
      }
    });
  };

  const navLinks = [
    { to: '/', label: t('navDashboard'), icon: FiHome },
    { to: '/customers', label: t('navCustomers') || 'Customers / Builders', icon: FiUserCheck },
    { to: '/vendors', label: t('navVendors'), icon: FiUsers },
    { to: '/orders', label: t('navOrders'), icon: FiShoppingBag },
    { to: '/categories', label: t('navCategories'), icon: FiLayers },
    { to: '/bulk-offers', label: isEnglish ? 'Bulk Offers & Quotes' : 'बल्क ऑफ़र्स & कोट्स', icon: FiTag },
    { to: '/delivery-agents', label: t('navDrivers'), icon: FiTruck },
    { to: '/tickets', label: isEnglish ? 'Support & Tickets' : 'सपोर्ट और टिकट्स', icon: FiLifeBuoy },
    { to: '/commissions', label: t('navCommissions'), icon: FiDollarSign },
    { to: '/settings', label: t('navSettings'), icon: FiSettings },
  ];

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-['Plus_Jakarta_Sans',sans-serif]">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm lg:hidden transition-opacity"
        />
      )}

      {/* Sidebar with ContractBazar Deep Navy Theme */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-50
        w-72 bg-[#06132D] text-slate-100 flex flex-col justify-between
        transition-transform duration-300 ease-in-out shrink-0 border-r border-blue-950/80
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Brand Header with Real ContractBazar Logo */}
        <div>
          <div className="h-16 flex items-center justify-between px-6 border-b border-blue-950/80">
            <div className="flex items-center gap-3">
              <img
                src="/logo.png"
                alt="ContractBazar"
                className="w-10 h-10 object-contain rounded-xl shadow-md"
              />
              <div>
                <h1 className="font-extrabold text-base tracking-tight text-white leading-tight">
                  Contract<span className="text-[#FFC107]">Bazar</span>
                </h1>
                <p className="text-[10px] text-slate-400 font-medium">{t('superAdminPortal')}</p>
              </div>
            </div>
            <button 
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-slate-400 hover:text-white"
            >
              <FiX size={20} />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1.5 overflow-y-auto max-h-[calc(100vh-140px)]">
            <p className="px-4 text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">{t('mainMenu')}</p>
            {navLinks.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) => `flex items-center gap-3.5 px-4 py-3 rounded-xl font-medium text-sm transition-all duration-200 ${
                    isActive 
                      ? 'bg-primary text-white shadow-lg shadow-primary/30 font-semibold' 
                      : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                  }`}
                >
                  <Icon size={19} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer User Info */}
        <div className="p-4 border-t border-blue-950/80 m-3 rounded-2xl bg-slate-900/70">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center font-bold text-white text-sm border-2 border-[#FFC107]">
                {admin?.name ? admin.name.substring(0, 2).toUpperCase() : 'AD'}
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-bold text-white leading-tight truncate">
                  {admin?.name || 'Admin'}
                </p>
                <p className="text-[10px] text-slate-400 truncate">
                  {admin?.email || 'admin@contractbazar.com'}
                </p>
              </div>
            </div>
            <button 
              onClick={handleLogout}
              title={t('logout')}
              className="p-2 text-slate-400 hover:text-red-400 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <FiLogOut size={18} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Top Navbar Header */}
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100"
            >
              <FiMenu size={22} />
            </button>
            <div className="relative hidden sm:block w-72">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const q = headerSearch.trim();
                  if (!q) return;
                  if (/^TKT/i.test(q)) {
                    handleGlobalSearchNavigate('/tickets');
                  } else if (/^ORD/i.test(q)) {
                    handleGlobalSearchNavigate('/orders');
                  } else {
                    setSearchMenuOpen(true);
                  }
                }}
              >
                <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
                <input
                  type="text"
                  value={headerSearch}
                  onChange={(e) => {
                    setHeaderSearch(e.target.value);
                    setSearchMenuOpen(e.target.value.trim().length > 0);
                  }}
                  onFocus={() => {
                    if (headerSearch.trim()) setSearchMenuOpen(true);
                  }}
                  placeholder={isEnglish ? "Search order, vendor, ticket..." : "सर्च आर्डर, वेंडर, टिकट..."}
                  className="w-full bg-slate-100 pl-10 pr-4 py-2 text-xs rounded-xl border border-transparent focus:bg-white focus:border-primary focus:outline-none transition-all"
                />
              </form>

              {searchMenuOpen && headerSearch.trim() && (
                <div className="absolute left-0 right-0 top-11 bg-white border border-slate-200 rounded-xl shadow-xl z-50 p-1.5 text-xs">
                  <div className="px-2.5 py-1 text-[10px] font-bold uppercase text-slate-400">
                    {isEnglish ? `Search "${headerSearch.trim()}" in:` : `"${headerSearch.trim()}" यहाँ खोजें:`}
                  </div>
                  {[
                    { label: isEnglish ? 'Orders' : 'ऑर्डर्स', path: '/orders' },
                    { label: isEnglish ? 'Vendors / Bhattha' : 'वेंडर्स / भट्ठा', path: '/vendors' },
                    { label: isEnglish ? 'Customers / Builders' : 'कस्टमर्स', path: '/customers' },
                    { label: isEnglish ? 'Delivery Drivers' : 'डिलीवरी ड्राइवर्स', path: '/delivery-agents' },
                    { label: isEnglish ? 'Support Tickets' : 'सपोर्ट टिकट्स', path: '/tickets' },
                  ].map((opt) => (
                    <button
                      key={opt.path}
                      type="button"
                      onClick={() => handleGlobalSearchNavigate(opt.path)}
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 font-semibold text-slate-700 flex items-center justify-between cursor-pointer"
                    >
                      <span>{opt.label}</span>
                      <span className="text-[10px] text-primary font-bold">Go →</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            {/* Language Switcher Pill Toggle in Header */}
            <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 shadow-inner">
              <button
                onClick={() => setLanguage('en')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                  isEnglish
                    ? 'bg-white text-primary shadow-sm font-extrabold border border-slate-200/80'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
                title="Switch to English"
              >
                <span>English</span>
              </button>
              <button
                onClick={() => setLanguage('hi')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                  !isEnglish
                    ? 'bg-primary text-white shadow-sm font-extrabold'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
                title="Switch to Hindi (हिंदी)"
              >
                <span>हिंदी</span>
              </button>
            </div>

            <div className="h-6 w-px bg-slate-200 hidden sm:block"></div>

            {/* Live Notification Bell */}
            <div className="relative">
              <button
                onClick={() => {
                  setAlertsOpen((prev) => !prev);
                  fetchAlerts();
                }}
                className="relative p-2 text-slate-600 hover:text-slate-900 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <FiBell size={19} />
                {alertsData.totalAlerts > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 bg-red-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-white">
                    {alertsData.totalAlerts > 99 ? '99+' : alertsData.totalAlerts}
                  </span>
                )}
              </button>

              {alertsOpen && (
                <div className="absolute right-0 top-12 w-72 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 p-3 text-xs">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
                    <span className="font-extrabold text-slate-900">
                      {isEnglish ? 'Live Action Alerts' : 'लाइव सिस्टम अलर्ट्स'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setAlertsOpen(false)}
                      className="text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      <FiX size={15} />
                    </button>
                  </div>

                  {alertsData.totalAlerts === 0 ? (
                    <p className="py-4 text-center text-slate-400 font-medium">
                      {isEnglish ? 'All caught up! No pending actions.' : 'कोई पेंडिंग एक्शन नहीं है।'}
                    </p>
                  ) : (
                    <div className="space-y-1.5">
                      {[
                        {
                          count: alertsData.alerts?.pendingVendorsCount || 0,
                          label: isEnglish ? 'Pending Vendor KYCs' : 'पेंडिंग वेंडर KYC',
                          to: '/vendors',
                          badgeClass: 'bg-amber-100 text-amber-800',
                        },
                        {
                          count: alertsData.alerts?.openTicketsCount || 0,
                          label: isEnglish ? 'Open Support Tickets' : 'ओपन सपोर्ट टिकट्स',
                          to: '/tickets',
                          badgeClass: 'bg-red-100 text-red-700',
                        },
                        {
                          count: alertsData.alerts?.pendingQuotesCount || 0,
                          label: isEnglish ? 'Pending Bulk Quotes' : 'पेंडिंग बल्क कोट्स',
                          to: '/bulk-offers',
                          badgeClass: 'bg-purple-100 text-purple-700',
                        },
                        {
                          count: alertsData.alerts?.pendingPayoutDriversCount || 0,
                          label: isEnglish ? 'Driver Payout Requests' : 'ड्राइवर पेआउट अनुरोध',
                          to: '/delivery-agents',
                          badgeClass: 'bg-emerald-100 text-emerald-700',
                        },
                        {
                          count: alertsData.alerts?.newOrdersCount || 0,
                          label: isEnglish ? 'New Incoming Orders' : 'नए ऑर्डर्स',
                          to: '/orders',
                          badgeClass: 'bg-blue-100 text-blue-700',
                        },
                      ]
                        .filter((item) => item.count > 0)
                        .map((item) => (
                          <button
                            key={item.to}
                            type="button"
                            onClick={() => {
                              setAlertsOpen(false);
                              navigate(item.to);
                            }}
                            className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl hover:bg-slate-50 text-slate-700 font-semibold cursor-pointer"
                          >
                            <span>{item.label}</span>
                            <span className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold ${item.badgeClass}`}>
                              {item.count}
                            </span>
                          </button>
                        ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="h-6 w-px bg-slate-200 hidden sm:block"></div>

            {/* Live System Indicator */}
            <div className="hidden sm:flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-xs font-semibold text-slate-700">{t('liveSystem')}</span>
            </div>
          </div>
        </header>

        {/* Page View Body */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 bg-slate-50">
          {children}
        </main>
      </div>
    </div>
  );
}
