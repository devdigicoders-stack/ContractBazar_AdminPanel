import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Badge,
  Skeleton,
  Stack,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  useDisclosure,
  Switch,
  Tooltip,
} from '@chakra-ui/react';
import {
  FiUsers,
  FiSearch,
  FiPhone,
  FiMail,
  FiMapPin,
  FiShoppingBag,
  FiCheckCircle,
  FiXCircle,
  FiEye,
  FiTrash2,
  FiRefreshCw,
  FiBriefcase,
  FiCalendar,
  FiChevronLeft,
  FiChevronRight,
  FiCopy,
  FiExternalLink,
  FiDollarSign,
  FiShield,
  FiClock,
} from 'react-icons/fi';
import Swal from 'sweetalert2';
import toast from 'react-hot-toast';
import { adminPanelApi } from '../services/api';
import { useLanguage } from '../context/LanguageContext';

export default function Customers() {
  const { t, isEnglish } = useLanguage();
  const [searchParams] = useSearchParams();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');

  useEffect(() => {
    const q = searchParams.get('search');
    if (q !== null) setSearchTerm(q);
  }, [searchParams]);
  const [userTypeFilter, setUserTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);
  const itemsPerPage = 8;

  // 360 Detail Modal state
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerOrders, setCustomerOrders] = useState([]);
  const [modalLoading, setModalLoading] = useState(false);
  const [customerStats, setCustomerStats] = useState({
    totalOrders: 0,
    deliveredOrders: 0,
    pendingOrders: 0,
    cancelledOrders: 0,
    totalSpend: 0,
  });

  // Fetch all customers from live backend
  const fetchCustomers = useCallback(async (isSilent = false) => {
    try {
      if (!isSilent) setLoading(true);
      else setRefreshing(true);

      const res = await adminPanelApi.getCustomers({
        search: searchTerm,
        userType: userTypeFilter,
        status: statusFilter,
      });

      if (res.success) {
        setCustomers(res.customers || []);
      }
    } catch (err) {
      console.error('Failed to load customers:', err);
      toast.error(
        (isEnglish ? 'Failed to load customers: ' : 'ग्राहक डेटा लोड करने में त्रुटि: ') +
          (err.message || 'Server error')
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [searchTerm, userTypeFilter, statusFilter, isEnglish]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  // Handle Search Submit
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchCustomers();
  };

  // View Customer 360 Detail Modal
  const handleViewDetail = async (customer) => {
    setSelectedCustomer(customer);
    onOpen();
    setModalLoading(true);
    try {
      const res = await adminPanelApi.getCustomerDetail360(customer._id);
      if (res.success) {
        setSelectedCustomer(res.customer || customer);
        setCustomerOrders(res.orders || []);
        setCustomerStats(
          res.stats || {
            totalOrders: 0,
            deliveredOrders: 0,
            pendingOrders: 0,
            cancelledOrders: 0,
            totalSpend: 0,
          }
        );
      }
    } catch (err) {
      console.error('Failed to fetch customer 360 detail:', err);
      toast.error(isEnglish ? 'Failed to fetch customer orders' : 'ग्राहक ऑर्डर्स लोड नहीं हो सके');
    } finally {
      setModalLoading(false);
    }
  };

  // Toggle Customer Active Status
  const handleToggleStatus = (customer) => {
    const nextStatus = !customer.isActive;
    const actionText = nextStatus
      ? isEnglish
        ? 'Activate'
        : 'सक्रिय करें'
      : isEnglish
      ? 'Deactivate'
      : 'निष्क्रिय करें';

    Swal.fire({
      title: `${actionText} ${customer.fullName || 'Customer'}?`,
      text: isEnglish
        ? `Are you sure you want to ${actionText.toLowerCase()} this customer account?`
        : `क्या आप इस ग्राहक खाते को ${actionText} करना चाहते हैं?`,
      icon: nextStatus ? 'question' : 'warning',
      showCancelButton: true,
      confirmButtonColor: nextStatus ? '#0052CC' : '#ef4444',
      cancelButtonColor: '#64748b',
      confirmButtonText: isEnglish ? `Yes, ${actionText}` : `हाँ, ${actionText}`,
      cancelButtonText: isEnglish ? 'Cancel' : 'रद्द करें',
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const res = await adminPanelApi.updateCustomerStatus(customer._id, {
            isActive: nextStatus,
          });
          if (res.success) {
            toast.success(
              isEnglish
                ? `Customer account ${nextStatus ? 'activated' : 'deactivated'}`
                : `ग्राहक खाता ${nextStatus ? 'सक्रिय' : 'निष्क्रिय'} कर दिया गया`
            );
            fetchCustomers(true);
          }
        } catch (err) {
          toast.error(err.message || 'Failed to update customer status');
        }
      }
    });
  };

  // Delete Customer
  const handleDeleteCustomer = (customer) => {
    Swal.fire({
      title: isEnglish ? 'Delete Customer?' : 'ग्राहक खाता हटाएं?',
      text: isEnglish
        ? `Are you sure you want to delete ${customer.fullName}? This cannot be undone.`
        : `क्या आप वाकई ${customer.fullName} को हटाना चाहते हैं? यह क्रिया पूर्ववत नहीं की जा सकती।`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#64748b',
      confirmButtonText: isEnglish ? 'Yes, Delete' : 'हाँ, हटाएं',
      cancelButtonText: isEnglish ? 'Cancel' : 'रद्द करें',
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const res = await adminPanelApi.deleteCustomer(customer._id);
          if (res.success) {
            toast.success(isEnglish ? 'Customer removed' : 'ग्राहक को हटा दिया गया');
            fetchCustomers(true);
          }
        } catch (err) {
          toast.error(err.message || 'Failed to delete customer');
        }
      }
    });
  };

  // Copy mobile number
  const handleCopyPhone = (phone) => {
    navigator.clipboard.writeText(phone);
    toast.success(isEnglish ? 'Mobile number copied!' : 'मोबाइल नंबर कॉपी किया गया!');
  };

  // Aggregate KPI stats
  const aggregateStats = useMemo(() => {
    let total = customers.length;
    let active = 0;
    let totalSites = 0;
    let totalOrders = 0;

    customers.forEach((c) => {
      if (c.isActive) active++;
      totalSites += (c.savedAddresses && c.savedAddresses.length) || 0;
      totalOrders += c.ordersCount || 0;
    });

    return { total, active, totalSites, totalOrders };
  }, [customers]);

  // Pagination
  const totalPages = Math.ceil(customers.length / itemsPerPage) || 1;
  const paginatedCustomers = useMemo(() => {
    const startIndex = (page - 1) * itemsPerPage;
    return customers.slice(startIndex, startIndex + itemsPerPage);
  }, [customers, page, itemsPerPage]);

  return (
    <div className="space-y-6">
      {/* Header & Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0052CC]">
            <FiShield className="w-3.5 h-3.5" />
            <span>{isEnglish ? 'Customer Management' : 'ग्राहक एवं बिल्डर्स प्रबंधन'}</span>
          </div>
          <h1 className="text-2xl font-black text-[#001161] tracking-tight">
            {isEnglish ? 'Customers & Builders' : 'ग्राहक और निर्माण ठेकेदार'}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {isEnglish
              ? 'Real-time database of registered buyers, site locations, and order history from Customer App.'
              : 'ग्राहक ऐप से पंजीकृत खरीदार, साइट पते और उनके ऑर्डर का लाइव डेटाबेस।'}
          </p>
        </div>

        {/* Live Refresh Button */}
        <button
          onClick={() => fetchCustomers(true)}
          disabled={refreshing}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 hover:border-slate-300 shadow-sm transition-all"
        >
          <FiRefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-[#0052CC]' : ''}`} />
          <span>{refreshing ? (isEnglish ? 'Syncing...' : 'रिफ्रेश हो रहा है...') : (isEnglish ? 'Sync Live Data' : 'लाइव सिंक करें')}</span>
        </button>
      </div>

      {/* KPI Stat Cards (Royal Blue / Gold Theme) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Registered */}
        <div className="bg-white rounded-2xl p-4 border border-blue-100 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                {isEnglish ? 'Total Customers' : 'कुल पंजीकृत ग्राहक'}
              </p>
              <h3 className="text-2xl font-black text-[#001161] mt-1">{aggregateStats.total}</h3>
              <p className="text-[11px] text-blue-600 font-medium mt-0.5">
                {isEnglish ? 'Logged in via Customer App' : 'ग्राहक ऐप से जुड़े'}
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-blue-50 text-[#0052CC] flex items-center justify-center text-lg font-bold">
              <FiUsers className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Card 2: Active Accounts */}
        <div className="bg-white rounded-2xl p-4 border border-emerald-100 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                {isEnglish ? 'Active Buyers' : 'सक्रिय ग्राहक'}
              </p>
              <h3 className="text-2xl font-black text-emerald-700 mt-1">{aggregateStats.active}</h3>
              <p className="text-[11px] text-emerald-600 font-medium mt-0.5">
                {isEnglish ? 'Ready to place orders' : 'आर्डर देने के लिए तैयार'}
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-lg font-bold">
              <FiCheckCircle className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Card 3: Construction Sites */}
        <div className="bg-white rounded-2xl p-4 border border-amber-100 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                {isEnglish ? 'Site Addresses' : 'कंस्ट्रक्शन साइट पते'}
              </p>
              <h3 className="text-2xl font-black text-amber-700 mt-1">{aggregateStats.totalSites}</h3>
              <p className="text-[11px] text-amber-600 font-medium mt-0.5">
                {isEnglish ? 'Saved delivery locations' : 'सहेजे गए डिलीवरी पते'}
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center text-lg font-bold">
              <FiMapPin className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Card 4: Total Orders Placed */}
        <div className="bg-white rounded-2xl p-4 border border-indigo-100 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                {isEnglish ? 'Orders Placed' : 'कुल ऑर्डर दर्ज'}
              </p>
              <h3 className="text-2xl font-black text-indigo-700 mt-1">{aggregateStats.totalOrders}</h3>
              <p className="text-[11px] text-indigo-600 font-medium mt-0.5">
                {isEnglish ? 'Lifetime buyer orders' : 'ग्राहकों के कुल ऑर्डर'}
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center text-lg font-bold">
              <FiShoppingBag className="w-5 h-5" />
            </div>
          </div>
        </div>
      </div>

      {/* Search, Filter Bar and Customer Table Container */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Filters and Search Row */}
        <div className="p-4 border-b border-slate-200 bg-slate-50/70 flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Search Form */}
          <form onSubmit={handleSearchSubmit} className="flex-1 max-w-md relative">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={
                isEnglish
                  ? 'Search by name, mobile, company, address...'
                  : 'नाम, मोबाइल, कंपनी या पते से खोजें...'
              }
              className="w-full pl-9 pr-20 py-2 bg-white rounded-xl border border-slate-200 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0052CC] focus:border-transparent transition-all shadow-inner"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm('');
                  setPage(1);
                }}
                className="absolute right-12 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
              >
                ✕
              </button>
            )}
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 px-2.5 py-1 bg-[#0052CC] text-white rounded-lg text-[11px] font-bold hover:bg-[#003d99] transition-all"
            >
              {isEnglish ? 'Search' : 'खोजें'}
            </button>
          </form>

          {/* User Type & Status Dropdowns */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* User Type */}
            <select
              value={userTypeFilter}
              onChange={(e) => {
                setUserTypeFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 bg-white rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
            >
              <option value="All">{isEnglish ? 'All Buyer Types' : 'सभी ग्राहक श्रेणियां'}</option>
              <option value="Contractor">{isEnglish ? 'Contractor' : 'ठेकेदार (Contractor)'}</option>
              <option value="Individual Home Builder">{isEnglish ? 'Home Builder' : 'व्यक्तिगत मकान निर्माता'}</option>
              <option value="Architect">{isEnglish ? 'Architect' : 'आर्किटेक्ट (Architect)'}</option>
              <option value="Engineer">{isEnglish ? 'Engineer' : 'इंजीनियर (Engineer)'}</option>
            </select>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 bg-white rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
            >
              <option value="All">{isEnglish ? 'All Status' : 'सभी स्थितियां'}</option>
              <option value="Active">{isEnglish ? 'Active Only' : 'केवल सक्रिय'}</option>
              <option value="Inactive">{isEnglish ? 'Inactive Only' : 'केवल निष्क्रिय'}</option>
            </select>
          </div>
        </div>

        {/* Dynamic Customers Table */}
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-6">
              <Stack spacing={4}>
                <Skeleton height="35px" rounded="lg" />
                <Skeleton height="35px" rounded="lg" />
                <Skeleton height="35px" rounded="lg" />
                <Skeleton height="35px" rounded="lg" />
                <Skeleton height="35px" rounded="lg" />
              </Stack>
            </div>
          ) : customers.length === 0 ? (
            <div className="py-16 text-center">
              <div className="w-16 h-16 rounded-2xl bg-blue-50 text-[#0052CC] mx-auto flex items-center justify-center text-2xl font-bold mb-3 shadow-inner">
                <FiUsers className="w-8 h-8" />
              </div>
              <h3 className="text-base font-bold text-slate-800">
                {isEnglish ? 'No Customers Found' : 'कोई ग्राहक नहीं मिला'}
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
                {searchTerm || userTypeFilter !== 'All' || statusFilter !== 'All'
                  ? isEnglish
                    ? 'No customer matched your search and filter criteria. Try resetting filters.'
                    : 'खोज और फ़िल्टर से कोई मेल नहीं मिला। कृपया फ़िल्टर रीसेट करें।'
                  : isEnglish
                  ? 'Customers who log in or register via the Customer App will appear here in real time.'
                  : 'ग्राहक ऐप में लॉगिन या रजिस्टर करने वाले सभी ग्राहक यहाँ रियल-टाइम में दिखाई देंगे।'}
              </p>
            </div>
          ) : (
            <Table variant="simple" size="sm">
              <Thead bg="#F8FAFC">
                <Tr>
                  <Th color="#475569" fontSize="11px" fontWeight="700" textTransform="uppercase" py={3.5}>
                    {isEnglish ? 'Customer / Buyer' : 'ग्राहक / खरीदार'}
                  </Th>
                  <Th color="#475569" fontSize="11px" fontWeight="700" textTransform="uppercase">
                    {isEnglish ? 'Mobile Number' : 'मोबाइल नंबर'}
                  </Th>
                  <Th color="#475569" fontSize="11px" fontWeight="700" textTransform="uppercase">
                    {isEnglish ? 'Category' : 'श्रेणी'}
                  </Th>
                  <Th color="#475569" fontSize="11px" fontWeight="700" textTransform="uppercase">
                    {isEnglish ? 'Sites / Locations' : 'साइट पते'}
                  </Th>
                  <Th color="#475569" fontSize="11px" fontWeight="700" textTransform="uppercase">
                    {isEnglish ? 'Orders & Spend' : 'ऑर्डर व कुल खर्च'}
                  </Th>
                  <Th color="#475569" fontSize="11px" fontWeight="700" textTransform="uppercase">
                    {isEnglish ? 'Status' : 'स्थिति'}
                  </Th>
                  <Th color="#475569" fontSize="11px" fontWeight="700" textTransform="uppercase">
                    {isEnglish ? 'Registered' : 'पंजीकरण'}
                  </Th>
                  <Th color="#475569" fontSize="11px" fontWeight="700" textTransform="uppercase" textAlign="right">
                    {isEnglish ? 'Actions' : 'कार्य'}
                  </Th>
                </Tr>
              </Thead>
              <Tbody>
                {paginatedCustomers.map((c) => {
                  const initial = (c.fullName || 'C').charAt(0).toUpperCase();
                  const registeredDate = c.createdAt
                    ? new Date(c.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })
                    : 'N/A';

                  return (
                    <Tr key={c._id} _hover={{ bg: '#F1F5F9' }} transition="background 0.15s ease">
                      {/* Customer Name & Avatar */}
                      <Td py={3}>
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#0052CC] to-[#0092FD] text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-sm">
                            {initial}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-xs text-slate-900">
                                {c.fullName || 'Contractor / Builder'}
                              </span>
                            </div>
                            {c.companyName && (
                              <p className="text-[11px] text-slate-500 flex items-center gap-1">
                                <FiBriefcase className="w-3 h-3 text-slate-400" />
                                <span>{c.companyName}</span>
                              </p>
                            )}
                            {c.emailAddress && (
                              <p className="text-[11px] text-slate-400 flex items-center gap-1">
                                <FiMail className="w-3 h-3 text-slate-300" />
                                <span>{c.emailAddress}</span>
                              </p>
                            )}
                          </div>
                        </div>
                      </Td>

                      {/* Mobile Number with Copy & Direct Call */}
                      <Td>
                        <div className="flex items-center gap-1.5 font-mono text-xs font-semibold text-slate-700">
                          <span>+91 {c.mobileNumber}</span>
                          <Tooltip label={isEnglish ? 'Copy Number' : 'कॉपी करें'} placement="top">
                            <button
                              onClick={() => handleCopyPhone(c.mobileNumber)}
                              className="p-1 text-slate-400 hover:text-[#0052CC] transition-colors"
                            >
                              <FiCopy className="w-3 h-3" />
                            </button>
                          </Tooltip>
                          <a
                            href={`https://wa.me/91${c.mobileNumber}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1 text-emerald-600 hover:text-emerald-700"
                            title="Chat on WhatsApp"
                          >
                            <FiExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </Td>

                      {/* Category Badge */}
                      <Td>
                        <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-[#0052CC] border border-blue-200">
                          {c.userType || 'Contractor'}
                        </span>
                      </Td>

                      {/* Sites Count */}
                      <Td>
                        <div className="flex items-center gap-1.5 text-xs text-slate-700">
                          <FiMapPin className="w-3.5 h-3.5 text-amber-500" />
                          <span className="font-bold">{c.siteCount || 0}</span>
                          <span className="text-[11px] text-slate-400">
                            {c.siteCount === 1 ? (isEnglish ? 'Site' : 'साइट') : (isEnglish ? 'Sites' : 'साइट्स')}
                          </span>
                        </div>
                      </Td>

                      {/* Orders & Total Spend */}
                      <Td>
                        <div>
                          <span className="inline-block px-2 py-0.5 rounded-md text-[11px] font-bold bg-slate-100 text-slate-700">
                            {c.ordersCount || 0} {isEnglish ? 'Orders' : 'ऑर्डर'}
                          </span>
                          <div className="text-xs font-black text-emerald-700 mt-0.5">
                            ₹{(c.totalSpent || 0).toLocaleString('en-IN')}
                          </div>
                        </div>
                      </Td>

                      {/* Status Toggle Switch */}
                      <Td>
                        <div className="flex items-center gap-2">
                          <Switch
                            isChecked={c.isActive}
                            onChange={() => handleToggleStatus(c)}
                            colorScheme="blue"
                            size="sm"
                          />
                          <span
                            className={`text-[11px] font-bold ${
                              c.isActive ? 'text-emerald-600' : 'text-slate-400'
                            }`}
                          >
                            {c.isActive ? (isEnglish ? 'Active' : 'सक्रिय') : (isEnglish ? 'Inactive' : 'निष्क्रिय')}
                          </span>
                        </div>
                      </Td>

                      {/* Joined Date */}
                      <Td fontSize="11px" color="#64748B">
                        <div className="flex items-center gap-1">
                          <FiCalendar className="w-3 h-3 text-slate-400" />
                          <span>{registeredDate}</span>
                        </div>
                      </Td>

                      {/* Actions */}
                      <Td textAlign="right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleViewDetail(c)}
                            title={isEnglish ? '360° Profile & Orders' : 'विस्तृत प्रोफाइल व आर्डर देखें'}
                            className="p-2 rounded-lg bg-blue-50 text-[#0052CC] hover:bg-[#0052CC] hover:text-white transition-all shadow-sm"
                          >
                            <FiEye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteCustomer(c)}
                            title={isEnglish ? 'Delete Account' : 'खाता हटाएं'}
                            className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-600 hover:text-white transition-all shadow-sm"
                          >
                            <FiTrash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </Td>
                    </Tr>
                  );
                })}
              </Tbody>
            </Table>
          )}
        </div>

        {/* Pagination Footer */}
        {customers.length > itemsPerPage && (
          <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-xs text-slate-600">
            <span>
              {isEnglish ? 'Showing' : 'दिखा रहे हैं'}{' '}
              <strong className="font-bold text-slate-900">
                {(page - 1) * itemsPerPage + 1} - {Math.min(page * itemsPerPage, customers.length)}
              </strong>{' '}
              {isEnglish ? 'of' : 'में से'}{' '}
              <strong className="font-bold text-slate-900">{customers.length}</strong>{' '}
              {isEnglish ? 'customers' : 'ग्राहक'}
            </span>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                disabled={page === 1}
                className="p-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                <FiChevronLeft className="w-4 h-4" />
              </button>
              <span className="font-bold text-slate-700 px-2">
                {page} / {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                disabled={page === totalPages}
                className="p-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                <FiChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Customer 360° Profile & Order History Modal */}
      <Modal isOpen={isOpen} onClose={onClose} size="3xl" isCentered scrollBehavior="inside">
        <ModalOverlay bg="blackAlpha.600" backdropFilter="blur(4px)" />
        <ModalContent rounded="2xl" overflow="hidden" maxW="850px">
          <ModalHeader bg="#001161" color="white" py={4} px={6}>
            <div className="flex items-center justify-between pr-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#0052CC] text-white flex items-center justify-center font-bold text-sm shadow-md">
                  {(selectedCustomer?.fullName || 'C').charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    {selectedCustomer?.fullName || 'Customer Profile'}
                  </h3>
                  <p className="text-xs text-blue-200 font-normal">
                    {selectedCustomer?.userType || 'Contractor'} • +91 {selectedCustomer?.mobileNumber}
                  </p>
                </div>
              </div>
              <Badge
                colorScheme={selectedCustomer?.isActive ? 'green' : 'red'}
                fontSize="11px"
                px={2.5}
                py={0.5}
                rounded="full"
              >
                {selectedCustomer?.isActive ? 'ACTIVE' : 'INACTIVE'}
              </Badge>
            </div>
          </ModalHeader>
          <ModalCloseButton color="white" top={4} right={4} />

          <ModalBody p={6} bg="#F8FAFC">
            {modalLoading ? (
              <Stack spacing={4}>
                <Skeleton height="70px" rounded="xl" />
                <Skeleton height="150px" rounded="xl" />
                <Skeleton height="200px" rounded="xl" />
              </Stack>
            ) : (
              <div className="space-y-6">
                {/* Quick KPI stats row */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm text-center">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      {isEnglish ? 'Total Orders' : 'कुल ऑर्डर'}
                    </p>
                    <h4 className="text-lg font-black text-[#001161] mt-0.5">
                      {customerStats.totalOrders}
                    </h4>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm text-center">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      {isEnglish ? 'Delivered' : 'डिलीवर हुए'}
                    </p>
                    <h4 className="text-lg font-black text-emerald-600 mt-0.5">
                      {customerStats.deliveredOrders}
                    </h4>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm text-center">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      {isEnglish ? 'In Delivery' : 'डिलीवरी में'}
                    </p>
                    <h4 className="text-lg font-black text-amber-600 mt-0.5">
                      {customerStats.pendingOrders}
                    </h4>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm text-center">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      {isEnglish ? 'Total Spend' : 'कुल खर्च'}
                    </p>
                    <h4 className="text-lg font-black text-[#0052CC] mt-0.5">
                      ₹{customerStats.totalSpend.toLocaleString('en-IN')}
                    </h4>
                  </div>
                </div>

                {/* Profile Details Card */}
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <FiShield className="w-3.5 h-3.5 text-[#0052CC]" />
                    <span>{isEnglish ? 'Customer Profile Information' : 'ग्राहक प्रोफाइल विवरण'}</span>
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                    <div>
                      <span className="text-slate-400 block text-[10px] font-bold uppercase">
                        {isEnglish ? 'Full Name' : 'पूरा नाम'}
                      </span>
                      <span className="font-semibold text-slate-800">
                        {selectedCustomer?.fullName || 'N/A'}
                      </span>
                    </div>

                    <div>
                      <span className="text-slate-400 block text-[10px] font-bold uppercase">
                        {isEnglish ? 'Mobile Number' : 'मोबाइल नंबर'}
                      </span>
                      <span className="font-mono font-semibold text-slate-800">
                        +91 {selectedCustomer?.mobileNumber}
                      </span>
                    </div>

                    <div>
                      <span className="text-slate-400 block text-[10px] font-bold uppercase">
                        {isEnglish ? 'Email Address' : 'ईमेल पता'}
                      </span>
                      <span className="font-semibold text-slate-800">
                        {selectedCustomer?.emailAddress || 'Not Provided'}
                      </span>
                    </div>

                    <div>
                      <span className="text-slate-400 block text-[10px] font-bold uppercase">
                        {isEnglish ? 'Company / Firm' : 'कंपनी / फ़र्म'}
                      </span>
                      <span className="font-semibold text-slate-800">
                        {selectedCustomer?.companyName || 'Individual Builder'}
                      </span>
                    </div>

                    <div>
                      <span className="text-slate-400 block text-[10px] font-bold uppercase">
                        {isEnglish ? 'GST Number' : 'जीएसटी नंबर'}
                      </span>
                      <span className="font-mono font-semibold text-slate-800">
                        {selectedCustomer?.gstNumber || 'Not Registered'}
                      </span>
                    </div>

                    <div>
                      <span className="text-slate-400 block text-[10px] font-bold uppercase">
                        {isEnglish ? 'Registered Date' : 'पंजीकरण दिनांक'}
                      </span>
                      <span className="font-semibold text-slate-800">
                        {selectedCustomer?.createdAt
                          ? new Date(selectedCustomer.createdAt).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })
                          : 'N/A'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Saved Construction Site Addresses */}
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <FiMapPin className="w-3.5 h-3.5 text-amber-500" />
                      <span>{isEnglish ? 'Construction Site Locations' : 'कंस्ट्रक्शन साइट लोकेशन'}</span>
                    </div>
                    <Badge colorScheme="purple" fontSize="10px">
                      {selectedCustomer?.savedAddresses?.length || 0} {isEnglish ? 'Sites' : 'साइट्स'}
                    </Badge>
                  </h4>

                  {(!selectedCustomer?.savedAddresses || selectedCustomer.savedAddresses.length === 0) ? (
                    <p className="text-xs text-slate-400 italic">
                      {isEnglish
                        ? 'No specific site addresses saved yet. Site address is entered during checkout.'
                        : 'अभी कोई साइट पता सहेजा नहीं गया है। चेकआउट के समय पता दर्ज किया जाता है।'}
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {selectedCustomer.savedAddresses.map((site, index) => (
                        <div
                          key={index}
                          className="p-3 rounded-lg border border-slate-200 bg-slate-50 text-xs space-y-1 relative"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-[#0052CC]">
                              {site.tag || `Site #${index + 1}`}
                            </span>
                            {site.isDefault && (
                              <Badge colorScheme="green" fontSize="9px">
                                DEFAULT
                              </Badge>
                            )}
                          </div>
                          <p className="text-slate-700 font-medium">{site.fullAddress}</p>
                          {site.landmark && (
                            <p className="text-[11px] text-slate-500">
                              {isEnglish ? 'Landmark:' : 'लैंडमार्क:'} {site.landmark}
                            </p>
                          )}
                          <p className="text-[11px] text-slate-500">
                            {[site.city, site.state].filter(Boolean).join(', ') || 'Location N/A'} {site.pincode ? `- ${site.pincode}` : ''}
                          </p>
                          {(site.contactName || site.contactPhone) && (
                            <p className="text-[11px] text-slate-500 pt-1 border-t border-slate-200">
                              {site.contactName} {site.contactPhone ? `(+91 ${site.contactPhone})` : ''}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Live Customer Orders History */}
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <FiShoppingBag className="w-3.5 h-3.5 text-indigo-600" />
                      <span>{isEnglish ? 'Order History' : 'ऑर्डर इतिहास'}</span>
                    </div>
                    <Badge colorScheme="blue" fontSize="10px">
                      {customerOrders.length} {isEnglish ? 'Total' : 'कुल'}
                    </Badge>
                  </h4>

                  {customerOrders.length === 0 ? (
                    <p className="text-xs text-slate-400 italic">
                      {isEnglish
                        ? 'No orders placed by this customer yet.'
                        : 'इस ग्राहक द्वारा अभी तक कोई ऑर्डर नहीं दिया गया है।'}
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <Table variant="simple" size="sm">
                        <Thead bg="#F1F5F9">
                          <Tr>
                            <Th fontSize="10px">{isEnglish ? 'Order ID' : 'ऑर्डर आईडी'}</Th>
                            <Th fontSize="10px">{isEnglish ? 'Vendor' : 'विक्रेता'}</Th>
                            <Th fontSize="10px">{isEnglish ? 'Items' : 'सामग्री'}</Th>
                            <Th fontSize="10px">{isEnglish ? 'Amount' : 'राशि'}</Th>
                            <Th fontSize="10px">{isEnglish ? 'Status' : 'स्थिति'}</Th>
                            <Th fontSize="10px">{isEnglish ? 'Date' : 'दिनांक'}</Th>
                          </Tr>
                        </Thead>
                        <Tbody>
                          {customerOrders.map((o) => (
                            <Tr key={o._id}>
                              <Td fontFamily="mono" fontWeight="bold" fontSize="11px" color="#0052CC">
                                {o.orderId}
                              </Td>
                              <Td fontSize="11px" fontWeight="600" color="#334155">
                                {o.vendor}
                              </Td>
                              <Td fontSize="11px" color="#475569" maxW="200px" isTruncated>
                                {o.items}
                              </Td>
                              <Td fontSize="11px" fontWeight="bold" color="#047857">
                                ₹{(o.totalAmount || 0).toLocaleString('en-IN')}
                              </Td>
                              <Td>
                                <Badge
                                  colorScheme={
                                    o.status === 'Delivered'
                                      ? 'green'
                                      : o.status === 'Cancelled'
                                      ? 'red'
                                      : 'yellow'
                                  }
                                  fontSize="9px"
                                  rounded="full"
                                  px={2}
                                >
                                  {o.status}
                                </Badge>
                              </Td>
                              <Td fontSize="10px" color="#64748B">
                                {o.createdAt ? new Date(o.createdAt).toLocaleDateString('en-IN') : 'N/A'}
                              </Td>
                            </Tr>
                          ))}
                        </Tbody>
                      </Table>
                    </div>
                  )}
                </div>
              </div>
            )}
          </ModalBody>
        </ModalContent>
      </Modal>
    </div>
  );
}
