import React, { useState, useEffect, useMemo } from 'react';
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
} from '@chakra-ui/react';
import {
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiRefreshCw,
  FiTag,
  FiMessageSquare,
  FiSearch,
  FiCheckCircle,
  FiClock,
  FiTruck,
  FiPhone,
  FiMapPin,
  FiDollarSign,
} from 'react-icons/fi';
import Swal from 'sweetalert2';
import toast from 'react-hot-toast';
import { adminPanelApi } from '../services/api';
import { useLanguage } from '../context/LanguageContext';

const escapeHtml = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const STATUS_BADGE_MAP = {
  Pending: 'bg-amber-100 text-amber-800 border-amber-200',
  Contacted: 'bg-purple-100 text-purple-800 border-purple-200',
  Quoted: 'bg-blue-100 text-blue-800 border-blue-200',
  Approved: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Rejected: 'bg-red-100 text-red-800 border-red-200',
  Closed: 'bg-slate-200 text-slate-700 border-slate-300',
};

const ICON_OPTIONS = [
  { value: 'bricks', label: 'Bricks (ईंट)' },
  { value: 'cement', label: 'Cement (सीमेंट)' },
  { value: 'sand', label: 'Sand / Morang (बालू / मौरंग)' },
  { value: 'steel', label: 'Steel / TMT (सरिया)' },
  { value: 'gitti', label: 'Gitti / Aggregate (गिट्टी)' },
  { value: 'general', label: 'General Truckload' },
];

export default function BulkOffers() {
  const { isEnglish } = useLanguage();
  const [activeTab, setActiveTab] = useState('offers'); // 'offers' | 'quotes'
  const [offers, setOffers] = useState([]);
  const [quotes, setQuotes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Filters
  const [offerSearch, setOfferSearch] = useState('');
  const [offerCatFilter, setOfferCatFilter] = useState('All');
  const [quoteSearch, setQuoteSearch] = useState('');
  const [quoteStatusFilter, setQuoteStatusFilter] = useState('All');

  const fetchAllData = async (isSilent = false) => {
    try {
      if (!isSilent) setLoading(true);
      else setRefreshing(true);

      const [offersRes, quotesRes, catsRes] = await Promise.all([
        adminPanelApi.getBulkOffers(),
        adminPanelApi.getBulkQuotes(),
        adminPanelApi.getCategories(),
      ]);

      if (offersRes.success) setOffers(offersRes.offers || []);
      if (quotesRes.success) setQuotes(quotesRes.quotes || []);
      if (catsRes.success) setCategories(catsRes.categories || []);
    } catch (err) {
      console.error('Failed to load bulk offers/quotes:', err);
      toast.error(
        isEnglish
          ? 'Error loading bulk deals: ' + (err.message || 'Server error')
          : 'बल्क डील्स लोड करने में त्रुटि: ' + (err.message || 'Server error')
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const stats = useMemo(() => {
    const activeOffers = offers.filter((o) => o.isActive !== false).length;
    const pendingQuotes = quotes.filter((q) => q.status === 'Pending').length;
    const quotedOrApproved = quotes.filter((q) => ['Quoted', 'Approved'].includes(q.status)).length;
    return {
      totalOffers: offers.length,
      activeOffers,
      totalQuotes: quotes.length,
      pendingQuotes,
      quotedOrApproved,
    };
  }, [offers, quotes]);

  const categoryNames = useMemo(() => {
    const set = new Set(['All']);
    categories.forEach((c) => {
      if (c.name) set.add(c.name);
    });
    offers.forEach((o) => {
      if (o.categoryName) set.add(o.categoryName);
    });
    return Array.from(set);
  }, [categories, offers]);

  const filteredOffers = useMemo(() => {
    const q = offerSearch.trim().toLowerCase();
    return offers.filter((o) => {
      const catOk =
        offerCatFilter === 'All' ||
        (o.categoryName || '').toLowerCase() === offerCatFilter.toLowerCase();
      const searchOk =
        !q ||
        (o.title || '').toLowerCase().includes(q) ||
        (o.hindiTitle || '').toLowerCase().includes(q) ||
        (o.discountLabel || '').toLowerCase().includes(q) ||
        (o.categoryName || '').toLowerCase().includes(q);
      return catOk && searchOk;
    });
  }, [offers, offerSearch, offerCatFilter]);

  const filteredQuotes = useMemo(() => {
    const q = quoteSearch.trim().toLowerCase();
    return quotes.filter((item) => {
      const statusOk = quoteStatusFilter === 'All' || item.status === quoteStatusFilter;
      const searchOk =
        !q ||
        (item.quoteId || '').toLowerCase().includes(q) ||
        (item.customerName || '').toLowerCase().includes(q) ||
        (item.customerPhone || '').toLowerCase().includes(q) ||
        (item.materialTitle || '').toLowerCase().includes(q) ||
        (item.siteAddress || '').toLowerCase().includes(q);
      return statusOk && searchOk;
    });
  }, [quotes, quoteSearch, quoteStatusFilter]);

  const openOfferFormModal = (existing = null) => {
    const isEdit = Boolean(existing);
    const baseCats = Array.from(
      new Set(['Bricks', 'Cement', 'Sand', 'Steel', 'Gitti', 'General', ...categories.map((c) => c.name).filter(Boolean)])
    );

    const catOptionsHtml = baseCats
      .map(
        (c) =>
          `<option value="${escapeHtml(c)}" ${
            (existing?.categoryName || 'Bricks').toLowerCase() === c.toLowerCase() ? 'selected' : ''
          }>${escapeHtml(c)}</option>`
      )
      .join('');

    const iconOptionsHtml = ICON_OPTIONS.map(
      (ic) =>
        `<option value="${ic.value}" ${
          (existing?.iconType || 'bricks') === ic.value ? 'selected' : ''
        }>${escapeHtml(ic.label)}</option>`
    ).join('');

    Swal.fire({
      title: isEdit
        ? isEnglish
          ? 'Edit Bulk Wholesale Offer'
          : 'बल्क ऑफ़र एडिट करें'
        : isEnglish
        ? 'Create New Bulk Wholesale Offer'
        : 'नया बल्क ऑफ़र जोड़ें',
      width: 600,
      html: `
        <div style="text-align: left; font-size: 13px; display: grid; gap: 10px;">
          <div>
            <label style="font-weight: 700; display: block; margin-bottom: 4px;">Offer Title *</label>
            <input id="swal-bo-title" class="swal2-input" style="margin: 0; width: 100%;" value="${escapeHtml(existing?.title || '')}" placeholder="e.g. Red Clay Bricks (लाल ईंट)">
          </div>
          <div>
            <label style="font-weight: 700; display: block; margin-bottom: 4px;">Hindi Subtitle / Tagline</label>
            <input id="swal-bo-hindi" class="swal2-input" style="margin: 0; width: 100%;" value="${escapeHtml(existing?.hindiTitle || '')}" placeholder="e.g. भट्ठे से सीधी ट्रैक्टर-ट्रॉली डिलीवरी">
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
            <div>
              <label style="font-weight: 700; display: block; margin-bottom: 4px;">Category *</label>
              <select id="swal-bo-cat" class="swal2-select" style="margin: 0; width: 100%;">${catOptionsHtml}</select>
            </div>
            <div>
              <label style="font-weight: 700; display: block; margin-bottom: 4px;">Icon Type</label>
              <select id="swal-bo-icon" class="swal2-select" style="margin: 0; width: 100%;">${iconOptionsHtml}</select>
            </div>
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
            <div>
              <label style="font-weight: 700; display: block; margin-bottom: 4px;">Discount Highlight *</label>
              <input id="swal-bo-disc" class="swal2-input" style="margin: 0; width: 100%;" value="${escapeHtml(existing?.discountLabel || '')}" placeholder="e.g. Flat ₹500 Off / 1,000 pcs">
            </div>
            <div>
              <label style="font-weight: 700; display: block; margin-bottom: 4px;">Badge Text</label>
              <input id="swal-bo-badge" class="swal2-input" style="margin: 0; width: 100%;" value="${escapeHtml(existing?.badgeText || 'WHOLESALE DEAL')}" placeholder="e.g. BHATTHA DIRECT">
            </div>
          </div>
          <div>
            <label style="font-weight: 700; display: block; margin-bottom: 4px;">Min Qty Display Label *</label>
            <input id="swal-bo-minlbl" class="swal2-input" style="margin: 0; width: 100%;" value="${escapeHtml(existing?.minQtyLabel || '')}" placeholder="e.g. Minimum 5,000 Pcs (2+ Trollies)">
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px;">
            <div>
              <label style="font-weight: 700; display: block; margin-bottom: 4px;">Default Qty</label>
              <input id="swal-bo-minval" type="number" class="swal2-input" style="margin: 0; width: 100%;" value="${existing?.minQtyValue ?? 100}">
            </div>
            <div>
              <label style="font-weight: 700; display: block; margin-bottom: 4px;">Unit</label>
              <input id="swal-bo-unit" class="swal2-input" style="margin: 0; width: 100%;" value="${escapeHtml(existing?.unit || 'Pieces')}" placeholder="Pieces / Bags / CFT">
            </div>
            <div>
              <label style="font-weight: 700; display: block; margin-bottom: 4px;">Sort Order</label>
              <input id="swal-bo-sort" type="number" class="swal2-input" style="margin: 0; width: 100%;" value="${existing?.sortOrder ?? 1}">
            </div>
          </div>
          <div>
            <label style="font-weight: 700; display: block; margin-bottom: 4px;">Description</label>
            <textarea id="swal-bo-desc" class="swal2-textarea" style="margin: 0; width: 100%; height: 70px;" placeholder="Delivery terms & quality assurance...">${escapeHtml(existing?.description || '')}</textarea>
          </div>
          <label style="display: flex; align-items: center; gap: 8px; font-weight: 700; cursor: pointer;">
            <input id="swal-bo-active" type="checkbox" ${existing?.isActive !== false ? 'checked' : ''} style="width: 16px; height: 16px;">
            <span>Active (Visible in Customer App)</span>
          </label>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: isEdit ? (isEnglish ? 'Update Offer' : 'अपडेट करें') : isEnglish ? 'Create Offer' : 'ऑफ़र जोड़ें',
      cancelButtonText: isEnglish ? 'Cancel' : 'रद्द करें',
      confirmButtonColor: '#0052CC',
      preConfirm: () => {
        const title = document.getElementById('swal-bo-title').value.trim();
        const hindiTitle = document.getElementById('swal-bo-hindi').value.trim();
        const categoryName = document.getElementById('swal-bo-cat').value;
        const iconType = document.getElementById('swal-bo-icon').value;
        const discountLabel = document.getElementById('swal-bo-disc').value.trim();
        const badgeText = document.getElementById('swal-bo-badge').value.trim() || 'WHOLESALE DEAL';
        const minQtyLabel = document.getElementById('swal-bo-minlbl').value.trim();
        const minQtyValue = Number(document.getElementById('swal-bo-minval').value) || 1;
        const unit = document.getElementById('swal-bo-unit').value.trim() || 'Units';
        const sortOrder = Number(document.getElementById('swal-bo-sort').value) || 0;
        const description = document.getElementById('swal-bo-desc').value.trim();
        const isActive = document.getElementById('swal-bo-active').checked;

        if (!title || !discountLabel || !minQtyLabel) {
          Swal.showValidationMessage(
            isEnglish
              ? 'Title, Discount Highlight, and Min Qty Label are required!'
              : 'Title, Discount और Min Qty Label भरना अनिवार्य है!'
          );
          return false;
        }

        return {
          title,
          hindiTitle,
          categoryName,
          iconType,
          discountLabel,
          badgeText,
          minQtyLabel,
          minQtyValue,
          unit,
          sortOrder,
          description,
          isActive,
        };
      },
    }).then(async (result) => {
      if (!result.isConfirmed) return;
      try {
        if (isEdit) {
          await adminPanelApi.updateBulkOffer(existing._id, result.value);
          toast.success(isEnglish ? 'Bulk offer updated!' : 'बल्क ऑफ़र अपडेट हो गया!');
        } else {
          await adminPanelApi.createBulkOffer(result.value);
          toast.success(isEnglish ? 'Bulk offer created!' : 'नया बल्क ऑफ़र जुड़ गया!');
        }
        fetchAllData(true);
      } catch (err) {
        toast.error(err.message || 'Operation failed');
      }
    });
  };

  const handleToggleOfferActive = async (offer) => {
    try {
      const nextState = offer.isActive === false;
      await adminPanelApi.updateBulkOffer(offer._id, { isActive: nextState });
      toast.success(
        nextState
          ? isEnglish
            ? 'Offer activated in Customer App'
            : 'ऑफ़र Customer App में चालू हो गया'
          : isEnglish
          ? 'Offer paused'
          : 'ऑफ़र बंद कर दिया गया'
      );
      fetchAllData(true);
    } catch (err) {
      toast.error(err.message || 'Failed to update status');
    }
  };

  const handleDeleteOffer = (offer) => {
    Swal.fire({
      title: isEnglish ? 'Delete this Bulk Offer?' : 'क्या यह बल्क ऑफ़र हटाएं?',
      text: offer.title,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#DC2626',
      confirmButtonText: isEnglish ? 'Yes, Delete' : 'हाँ, हटाएं',
      cancelButtonText: isEnglish ? 'Cancel' : 'रद्द करें',
    }).then(async (res) => {
      if (!res.isConfirmed) return;
      try {
        await adminPanelApi.deleteBulkOffer(offer._id);
        toast.success(isEnglish ? 'Bulk offer deleted' : 'ऑफ़र हटा दिया गया');
        fetchAllData(true);
      } catch (err) {
        toast.error(err.message || 'Delete failed');
      }
    });
  };

  const openQuoteActionModal = (quote) => {
    const statusOptions = ['Pending', 'Contacted', 'Quoted', 'Approved', 'Rejected', 'Closed']
      .map(
        (s) =>
          `<option value="${s}" ${quote.status === s ? 'selected' : ''}>${s}</option>`
      )
      .join('');

    Swal.fire({
      title: `${isEnglish ? 'Manage Quote' : 'कोटेशन अपडेट'} #${escapeHtml(quote.quoteId)}`,
      width: 540,
      html: `
        <div style="text-align: left; font-size: 13px; display: grid; gap: 10px;">
          <div style="background: #F1F5F9; padding: 10px 12px; border-radius: 10px;">
            <div style="font-weight: 800; color: #0F172A;">${escapeHtml(quote.materialTitle)}</div>
            <div style="color: #475569; margin-top: 2px;">Qty: <b>${quote.quantity} ${escapeHtml(quote.unit)}</b> • Customer: <b>${escapeHtml(quote.customerName)}</b> (${escapeHtml(quote.customerPhone)})</div>
            <div style="color: #64748B; font-size: 12px; margin-top: 2px;">Site: ${escapeHtml(quote.siteAddress)}</div>
          </div>

          <div>
            <label style="font-weight: 700; display: block; margin-bottom: 4px;">Quote Status</label>
            <select id="swal-q-status" class="swal2-select" style="margin: 0; width: 100%;">${statusOptions}</select>
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
            <div>
              <label style="font-weight: 700; display: block; margin-bottom: 4px;">Quoted Rate (₹ / ${escapeHtml(quote.unit)})</label>
              <input id="swal-q-rate" type="number" step="0.5" class="swal2-input" style="margin: 0; width: 100%;" value="${quote.quotedRate ?? ''}" placeholder="e.g. 6200">
            </div>
            <div>
              <label style="font-weight: 700; display: block; margin-bottom: 4px;">Estimated Total (₹)</label>
              <input id="swal-q-total" type="number" class="swal2-input" style="margin: 0; width: 100%;" value="${quote.quotedTotal ?? ''}" placeholder="Auto or custom">
            </div>
          </div>

          <div>
            <label style="font-weight: 700; display: block; margin-bottom: 4px;">Admin Remarks (Visible to Customer)</label>
            <textarea id="swal-q-remarks" class="swal2-textarea" style="margin: 0; width: 100%; height: 72px;" placeholder="Delivery schedule, loading notes, GST info...">${escapeHtml(quote.adminRemarks || '')}</textarea>
          </div>
        </div>
      `,
      didOpen: () => {
        const rateEl = document.getElementById('swal-q-rate');
        const totalEl = document.getElementById('swal-q-total');
        if (rateEl && totalEl) {
          rateEl.addEventListener('input', () => {
            const rate = Number(rateEl.value);
            if (rate > 0 && quote.quantity > 0) {
              totalEl.value = Math.round(rate * quote.quantity);
            }
          });
        }
      },
      showCancelButton: true,
      confirmButtonText: isEnglish ? 'Save & Notify Customer' : 'सेव करें और भेजें',
      cancelButtonText: isEnglish ? 'Cancel' : 'रद्द करें',
      confirmButtonColor: '#0052CC',
      preConfirm: () => {
        const status = document.getElementById('swal-q-status').value;
        const rateVal = document.getElementById('swal-q-rate').value.trim();
        const totalVal = document.getElementById('swal-q-total').value.trim();
        const adminRemarks = document.getElementById('swal-q-remarks').value.trim();

        return {
          status,
          quotedRate: rateVal === '' ? '' : Number(rateVal),
          quotedTotal: totalVal === '' ? '' : Number(totalVal),
          adminRemarks,
        };
      },
    }).then(async (res) => {
      if (!res.isConfirmed) return;
      try {
        await adminPanelApi.updateBulkQuoteStatus(quote._id, res.value);
        toast.success(
          isEnglish
            ? `Quote #${quote.quoteId} updated & customer notified!`
            : `कोटेशन #${quote.quoteId} अपडेट हो गया!`
        );
        fetchAllData(true);
      } catch (err) {
        toast.error(err.message || 'Failed to update quote');
      }
    });
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton height="40px" width="280px" rounded="xl" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Skeleton height="100px" rounded="2xl" />
          <Skeleton height="100px" rounded="2xl" />
          <Skeleton height="100px" rounded="2xl" />
          <Skeleton height="100px" rounded="2xl" />
        </div>
        <Skeleton height="360px" rounded="2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-primary/10 text-primary">
              <FiTag size={22} />
            </span>
            {isEnglish ? 'Bulk Offers & Wholesale Quotes' : 'बल्क ऑफ़र्स & थोक कोटेशन'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {isEnglish
              ? 'Manage wholesale schemes displayed in Customer App and respond to bulk project quote inquiries.'
              : 'Customer App में दिखने वाले थोक ऑफ़र्स मैनेज करें और ग्राहकों की बल्क कोट रिक्वेस्ट्स पर रेट भेजें।'}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => fetchAllData(true)}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-xs font-bold shadow-sm transition-all cursor-pointer"
          >
            <FiRefreshCw size={15} className={refreshing ? 'animate-spin' : ''} />
            <span>{refreshing ? (isEnglish ? 'Syncing...' : 'रिफ़्रेश...') : isEnglish ? 'Refresh' : 'रिफ़्रेश'}</span>
          </button>

          <button
            onClick={() => openOfferFormModal(null)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-primary/20 transition-all cursor-pointer"
          >
            <FiPlus size={16} />
            <span>{isEnglish ? 'Add Bulk Offer' : 'नया बल्क ऑफ़र'}</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {isEnglish ? 'Active Bulk Schemes' : 'सक्रिय थोक ऑफ़र्स'}
            </span>
            <span className="p-2 rounded-xl bg-blue-50 text-primary">
              <FiTag size={18} />
            </span>
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-2">
            {stats.activeOffers} <span className="text-sm font-semibold text-slate-400">/ {stats.totalOffers}</span>
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {isEnglish ? 'Total Quote Inquiries' : 'कुल कोटेशन रिक्वेस्ट'}
            </span>
            <span className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
              <FiMessageSquare size={18} />
            </span>
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-2">{stats.totalQuotes}</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-amber-200 bg-amber-50/30 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
              {isEnglish ? 'Pending Review' : 'पेंडिंग रिक्वेस्ट'}
            </span>
            <span className="p-2 rounded-xl bg-amber-100 text-amber-700">
              <FiClock size={18} />
            </span>
          </div>
          <p className="text-2xl font-extrabold text-amber-800 mt-2">{stats.pendingQuotes}</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {isEnglish ? 'Quoted / Approved' : 'रेट भेजे / अप्रूव्ड'}
            </span>
            <span className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
              <FiCheckCircle size={18} />
            </span>
          </div>
          <p className="text-2xl font-extrabold text-emerald-700 mt-2">{stats.quotedOrApproved}</p>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex items-center gap-2 bg-white p-1.5 rounded-2xl border border-slate-200 w-fit shadow-sm">
        <button
          onClick={() => setActiveTab('offers')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'offers'
              ? 'bg-[#06132D] text-white shadow'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <FiTag size={14} />
          <span>{isEnglish ? `Wholesale Schemes (${offers.length})` : `थोक स्कीम्स (${offers.length})`}</span>
        </button>

        <button
          onClick={() => setActiveTab('quotes')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'quotes'
              ? 'bg-[#06132D] text-white shadow'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <FiMessageSquare size={14} />
          <span>{isEnglish ? `Customer Quote Requests (${quotes.length})` : `ग्राहक कोटेशन्स (${quotes.length})`}</span>
          {stats.pendingQuotes > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-[#FFC107] text-[#06132D] text-[10px] font-extrabold">
              {stats.pendingQuotes}
            </span>
          )}
        </button>
      </div>

      {/* TAB 1: BULK OFFERS */}
      {activeTab === 'offers' ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="text"
                value={offerSearch}
                onChange={(e) => setOfferSearch(e.target.value)}
                placeholder={isEnglish ? 'Search offer title, category, discount...' : 'ऑफ़र या कैटेगरी सर्च करें...'}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-xs font-medium focus:bg-white focus:border-primary focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {categoryNames.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setOfferCatFilter(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    offerCatFilter === cat
                      ? 'bg-primary text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <Table variant="simple" size="sm">
              <Thead bg="gray.50">
                <Tr>
                  <Th py={3.5}>{isEnglish ? 'Offer Details' : 'ऑफ़र विवरण'}</Th>
                  <Th>{isEnglish ? 'Category' : 'कैटेगरी'}</Th>
                  <Th>{isEnglish ? 'Minimum Qty' : 'न्यूनतम मात्रा'}</Th>
                  <Th>{isEnglish ? 'Discount Highlight' : 'डिस्काउंट'}</Th>
                  <Th>{isEnglish ? 'Order' : 'क्रम'}</Th>
                  <Th>{isEnglish ? 'Status' : 'स्टेटस'}</Th>
                  <Th isNumeric>{isEnglish ? 'Actions' : 'एक्शन'}</Th>
                </Tr>
              </Thead>
              <Tbody>
                {filteredOffers.length === 0 ? (
                  <Tr>
                    <Td colSpan={7} textAlign="center" py={10} color="gray.500">
                      {isEnglish ? 'No bulk wholesale offers found.' : 'कोई बल्क ऑफ़र नहीं मिला।'}
                    </Td>
                  </Tr>
                ) : (
                  filteredOffers.map((offer) => (
                    <Tr key={offer._id} _hover={{ bg: 'gray.50' }}>
                      <Td py={3.5}>
                        <div className="flex items-start gap-2.5 max-w-xs">
                          <div className="p-2 rounded-lg bg-blue-50 text-primary shrink-0 mt-0.5">
                            <FiTruck size={16} />
                          </div>
                          <div>
                            <span className="inline-block px-2 py-0.5 rounded bg-amber-100 text-amber-900 text-[10px] font-extrabold mb-1">
                              {offer.badgeText || 'WHOLESALE'}
                            </span>
                            <p className="font-bold text-slate-900 text-xs sm:text-sm leading-snug">
                              {offer.title}
                            </p>
                            {offer.hindiTitle && (
                              <p className="text-[11px] text-slate-500 mt-0.5">{offer.hindiTitle}</p>
                            )}
                          </div>
                        </div>
                      </Td>
                      <Td>
                        <Badge colorScheme="blue" borderRadius="md" px={2} py={0.5} fontSize="11px">
                          {offer.categoryName}
                        </Badge>
                      </Td>
                      <Td>
                        <p className="text-xs font-bold text-slate-800">{offer.minQtyLabel}</p>
                        <p className="text-[11px] text-slate-500">
                          Default: {offer.minQtyValue} {offer.unit}
                        </p>
                      </Td>
                      <Td>
                        <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                          {offer.discountLabel}
                        </span>
                      </Td>
                      <Td>
                        <span className="text-xs font-bold text-slate-600">#{offer.sortOrder ?? 0}</span>
                      </Td>
                      <Td>
                        <button
                          onClick={() => handleToggleOfferActive(offer)}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition-all cursor-pointer ${
                            offer.isActive !== false
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                              : 'bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200'
                          }`}
                        >
                          {offer.isActive !== false
                            ? isEnglish
                              ? 'Active'
                              : 'सक्रिय'
                            : isEnglish
                            ? 'Paused'
                            : 'बंद'}
                        </button>
                      </Td>
                      <Td isNumeric>
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => openOfferFormModal(offer)}
                            title={isEnglish ? 'Edit Offer' : 'एडिट करें'}
                            className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
                          >
                            <FiEdit2 size={15} />
                          </button>
                          <button
                            onClick={() => handleDeleteOffer(offer)}
                            title={isEnglish ? 'Delete Offer' : 'हटाएं'}
                            className="p-2 rounded-lg text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                          >
                            <FiTrash2 size={15} />
                          </button>
                        </div>
                      </Td>
                    </Tr>
                  ))
                )}
              </Tbody>
            </Table>
          </div>
        </div>
      ) : (
        /* TAB 2: CUSTOMER BULK QUOTE REQUESTS */
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="text"
                value={quoteSearch}
                onChange={(e) => setQuoteSearch(e.target.value)}
                placeholder={
                  isEnglish
                    ? 'Search Quote ID (#BQ), customer, phone, material...'
                    : 'Quote ID, ग्राहक नाम, मोबाइल या मटेरियल सर्च करें...'
                }
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-xs font-medium focus:bg-white focus:border-primary focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              {['All', 'Pending', 'Contacted', 'Quoted', 'Approved', 'Rejected', 'Closed'].map((st) => (
                <button
                  key={st}
                  onClick={() => setQuoteStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    quoteStatusFilter === st
                      ? 'bg-[#06132D] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <Table variant="simple" size="sm">
              <Thead bg="gray.50">
                <Tr>
                  <Th py={3.5}>{isEnglish ? 'Quote Ref' : 'कोट रेफ़'}</Th>
                  <Th>{isEnglish ? 'Customer / Builder' : 'ग्राहक / ठेकेदार'}</Th>
                  <Th>{isEnglish ? 'Material & Qty' : 'मटेरियल व मात्रा'}</Th>
                  <Th>{isEnglish ? 'Site Address' : 'साइट पता'}</Th>
                  <Th>{isEnglish ? 'Quoted Rate' : 'दिया गया रेट'}</Th>
                  <Th>{isEnglish ? 'Status' : 'स्टेटस'}</Th>
                  <Th isNumeric>{isEnglish ? 'Action' : 'एक्शन'}</Th>
                </Tr>
              </Thead>
              <Tbody>
                {filteredQuotes.length === 0 ? (
                  <Tr>
                    <Td colSpan={7} textAlign="center" py={10} color="gray.500">
                      {isEnglish ? 'No bulk quote requests found.' : 'कोई कोटेशन रिक्वेस्ट नहीं मिली।'}
                    </Td>
                  </Tr>
                ) : (
                  filteredQuotes.map((q) => {
                    const badgeCls =
                      STATUS_BADGE_MAP[q.status] || 'bg-slate-100 text-slate-700 border-slate-200';
                    const dateStr = q.createdAt
                      ? new Date(q.createdAt).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })
                      : '';

                    return (
                      <Tr key={q._id} _hover={{ bg: 'gray.50' }}>
                        <Td py={3.5}>
                          <p className="font-extrabold text-primary text-xs">#{q.quoteId}</p>
                          <p className="text-[11px] text-slate-400">{dateStr}</p>
                        </Td>
                        <Td>
                          <p className="font-bold text-slate-900 text-xs">{q.customerName}</p>
                          <a
                            href={`tel:${q.customerPhone}`}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:underline mt-0.5"
                          >
                            <FiPhone size={11} /> {q.customerPhone}
                          </a>
                        </Td>
                        <Td>
                          <p className="font-bold text-slate-800 text-xs">{q.materialTitle}</p>
                          <p className="text-[11px] font-semibold text-primary mt-0.5">
                            {q.quantity} {q.unit}
                            {q.targetDeliveryDate ? ` • ${q.targetDeliveryDate}` : ''}
                          </p>
                          {q.notes && <p className="text-[10.5px] text-slate-500 mt-0.5 max-w-[200px] truncate">{q.notes}</p>}
                        </Td>
                        <Td>
                          <div className="flex items-start gap-1 max-w-[220px]">
                            <FiMapPin size={12} className="text-slate-400 shrink-0 mt-0.5" />
                            <p className="text-[11.5px] text-slate-600 line-clamp-2">{q.siteAddress}</p>
                          </div>
                        </Td>
                        <Td>
                          {q.quotedRate != null ? (
                            <div>
                              <p className="text-xs font-extrabold text-slate-900">
                                ₹{q.quotedRate} / {q.unit}
                              </p>
                              {q.quotedTotal != null && (
                                <p className="text-[11px] font-bold text-emerald-700">Total: ₹{q.quotedTotal}</p>
                              )}
                            </div>
                          ) : (
                            <span className="text-[11px] text-slate-400 italic">Not quoted yet</span>
                          )}
                        </Td>
                        <Td>
                          <span
                            className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-bold border ${badgeCls}`}
                          >
                            {q.status}
                          </span>
                        </Td>
                        <Td isNumeric>
                          <button
                            onClick={() => openQuoteActionModal(q)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 hover:bg-primary hover:text-white text-primary text-xs font-bold transition-all cursor-pointer"
                          >
                            <FiDollarSign size={13} />
                            <span>{isEnglish ? 'Send Quote' : 'रेट भेजें'}</span>
                          </button>
                        </Td>
                      </Tr>
                    );
                  })
                )}
              </Tbody>
            </Table>
          </div>
        </div>
      )}
    </div>
  );
}
