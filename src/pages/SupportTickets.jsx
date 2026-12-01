import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Skeleton,
  Stack,
} from '@chakra-ui/react';
import {
  FiLifeBuoy,
  FiSearch,
  FiRefreshCw,
  FiMessageSquare,
  FiCheckCircle,
  FiClock,
  FiAlertCircle,
  FiUser,
  FiShoppingBag,
} from 'react-icons/fi';
import Swal from 'sweetalert2';
import toast from 'react-hot-toast';
import { adminPanelApi } from '../services/api';
import { useLanguage } from '../context/LanguageContext';

const STATUS_BADGE = {
  Open: 'bg-red-100 text-red-700 border-red-200',
  'In Progress': 'bg-amber-100 text-amber-800 border-amber-200',
  Resolved: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  Closed: 'bg-slate-200 text-slate-700 border-slate-300',
};

const escapeHtml = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export default function SupportTickets() {
  const { isEnglish } = useLanguage();
  const [searchParams] = useSearchParams();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');

  useEffect(() => {
    const q = searchParams.get('search');
    if (q !== null) setSearchTerm(q);
  }, [searchParams]);

  const fetchTickets = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminPanelApi.getSupportTickets({
        role: roleFilter,
        status: statusFilter,
        search: searchTerm,
      });
      if (res.success) {
        setTickets(res.tickets || []);
      }
    } catch (err) {
      toast.error(err.message || 'Failed to load support tickets');
    } finally {
      setLoading(false);
    }
  }, [roleFilter, statusFilter, searchTerm]);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  const stats = useMemo(() => {
    const total = tickets.length;
    const open = tickets.filter((t) => t.status === 'Open').length;
    const inProgress = tickets.filter((t) => t.status === 'In Progress').length;
    const resolved = tickets.filter((t) => t.status === 'Resolved' || t.status === 'Closed').length;
    return { total, open, inProgress, resolved };
  }, [tickets]);

  const handleManageTicket = async (ticket) => {
    const requesterName =
      ticket.requesterRole === 'vendor'
        ? ticket.vendorName || 'Vendor Partner'
        : ticket.customerName || 'Customer / Builder';
    const requesterPhone =
      ticket.requesterRole === 'vendor' ? ticket.vendorPhone : ticket.customerPhone;

    const { value: formValues } = await Swal.fire({
      title: `${isEnglish ? 'Manage Ticket' : 'टिकट अपडेट'} #${escapeHtml(ticket.ticketId)}`,
      width: '560px',
      html: `
        <div style="text-align:left; font-size:13px; display:flex; flex-direction:column; gap:10px;">
          <div style="background:#f8fafc; padding:10px 12px; border-radius:10px; border:1px solid #e2e8f0;">
            <div><strong>${escapeHtml(requesterName)}</strong> (${escapeHtml(ticket.requesterRole)}) • ${escapeHtml(requesterPhone || 'N/A')}</div>
            <div style="color:#475569; margin-top:4px;"><strong>${escapeHtml(ticket.subject)}</strong></div>
            <div style="color:#64748b; margin-top:4px; white-space:pre-wrap;">${escapeHtml(ticket.message)}</div>
            ${ticket.orderId ? `<div style="margin-top:6px; font-weight:700; color:#0052cc;">Order: #${escapeHtml(ticket.orderId)}</div>` : ''}
          </div>
          <div>
            <label style="font-weight:700; color:#334155;">Ticket Status</label>
            <select id="swal-ticket-status" class="swal2-select" style="width:100%; margin:4px 0 0 0; font-size:13px;">
              ${['Open', 'In Progress', 'Resolved', 'Closed']
                .map((s) => `<option value="${s}" ${ticket.status === s ? 'selected' : ''}>${s}</option>`)
                .join('')}
            </select>
          </div>
          <div>
            <label style="font-weight:700; color:#334155;">Admin Resolution / Reply</label>
            <textarea id="swal-ticket-reply" class="swal2-textarea" placeholder="Type official reply to notify user..." style="width:100%; margin:4px 0 0 0; height:95px; font-size:13px;">${escapeHtml(ticket.adminReply || '')}</textarea>
          </div>
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonColor: '#0052CC',
      confirmButtonText: isEnglish ? 'Update & Notify User' : 'अपडेट करें और भेजें',
      preConfirm: () => ({
        status: document.getElementById('swal-ticket-status').value,
        adminReply: document.getElementById('swal-ticket-reply').value.trim(),
      }),
    });

    if (!formValues) return;

    try {
      const res = await adminPanelApi.updateSupportTicketStatus(ticket._id, formValues);
      if (res.success) {
        toast.success(res.message || 'Ticket updated!');
        fetchTickets();
      }
    } catch (err) {
      toast.error(err.message || 'Failed to update ticket');
    }
  };

  return (
    <div className="space-y-6 font-['Plus_Jakarta_Sans',sans-serif]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="px-2.5 py-0.5 text-[10px] font-bold bg-indigo-50 text-indigo-700 rounded-full border border-indigo-200 uppercase">
            {isEnglish ? 'Customer & Vendor Helpdesk' : 'कस्टमर और वेंडर हेल्पडेस्क'}
          </span>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight mt-1">
            {isEnglish ? 'Support Tickets & Disputes' : 'सपोर्ट टिकट्स और विवाद'}
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            {isEnglish
              ? 'Manage and resolve real-time support requests raised by Builders & Vendors.'
              : 'ग्राहकों और वेंडर्स द्वारा भेजी गई शिकायतों और सहायता अनुरोधों का समाधान करें।'}
          </p>
        </div>

        <button
          onClick={fetchTickets}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-sm cursor-pointer"
        >
          <FiRefreshCw className={loading ? 'animate-spin' : ''} />
          <span>{isEnglish ? 'Refresh' : 'रीफ्रेश'}</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>{isEnglish ? 'Total Tickets' : 'कुल टिकट्स'}</span>
            <FiLifeBuoy className="text-blue-600" />
          </div>
          <p className="text-2xl font-black text-slate-900 mt-1">{stats.total}</p>
        </div>
        <div className="bg-red-50/70 p-4 rounded-2xl border border-red-200 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-red-700">
            <span>{isEnglish ? 'Open' : 'नए (Open)'}</span>
            <FiAlertCircle />
          </div>
          <p className="text-2xl font-black text-red-700 mt-1">{stats.open}</p>
        </div>
        <div className="bg-amber-50/70 p-4 rounded-2xl border border-amber-200 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-amber-800">
            <span>{isEnglish ? 'In Progress' : 'प्रक्रिया में'}</span>
            <FiClock />
          </div>
          <p className="text-2xl font-black text-amber-800 mt-1">{stats.inProgress}</p>
        </div>
        <div className="bg-emerald-50/70 p-4 rounded-2xl border border-emerald-200 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-emerald-700">
            <span>{isEnglish ? 'Resolved / Closed' : 'हल हो चुके'}</span>
            <FiCheckCircle />
          </div>
          <p className="text-2xl font-black text-emerald-700 mt-1">{stats.resolved}</p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="flex flex-wrap gap-2">
          {['All', 'Open', 'In Progress', 'Resolved', 'Closed'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                statusFilter === st
                  ? 'bg-primary text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 items-center">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="bg-slate-100 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 border border-slate-200 focus:outline-none"
          >
            <option value="All">{isEnglish ? 'All Roles' : 'सभी रोल्स'}</option>
            <option value="customer">{isEnglish ? 'Customers' : 'कस्टमर्स'}</option>
            <option value="vendor">{isEnglish ? 'Vendors' : 'वेंडर्स'}</option>
          </select>

          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={isEnglish ? 'Search ID, phone, subject...' : 'टिकट ID, फोन, विषय खोजें...'}
              className="bg-slate-100 pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:bg-white focus:border-primary focus:outline-none w-56"
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-6">
            <Stack spacing={3}>
              <Skeleton height="40px" rounded="lg" />
              <Skeleton height="40px" rounded="lg" />
              <Skeleton height="40px" rounded="lg" />
            </Stack>
          </div>
        ) : tickets.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <FiLifeBuoy className="mx-auto mb-3 text-slate-300" size={40} />
            <p className="font-bold text-slate-600">
              {isEnglish ? 'No support tickets found' : 'कोई सपोर्ट टिकट नहीं मिला'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table variant="simple" size="sm">
              <Thead bg="slate.50">
                <Tr>
                  <Th>Ticket ID</Th>
                  <Th>Requester</Th>
                  <Th>Category & Order</Th>
                  <Th>Subject & Message</Th>
                  <Th>Status</Th>
                  <Th>Action</Th>
                </Tr>
              </Thead>
              <Tbody>
                {tickets.map((t) => {
                  const isVendor = t.requesterRole === 'vendor';
                  const name = isVendor
                    ? t.vendorName || 'Vendor Partner'
                    : t.customerName || 'Customer / Builder';
                  const phone = isVendor ? t.vendorPhone : t.customerPhone;
                  return (
                    <Tr key={t._id} _hover={{ bg: 'slate.50' }}>
                      <Td>
                        <p className="font-bold text-slate-900">{t.ticketId}</p>
                        <p className="text-[10px] text-slate-400">
                          {t.createdAt ? new Date(t.createdAt).toLocaleDateString() : ''}
                        </p>
                      </Td>
                      <Td>
                        <div className="flex items-center gap-1.5">
                          <FiUser size={12} className="text-slate-400" />
                          <span className="font-semibold text-xs text-slate-800">{name}</span>
                        </div>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span
                            className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase ${
                              isVendor ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'
                            }`}
                          >
                            {isVendor ? 'Vendor' : 'Customer'}
                          </span>
                          <span className="text-[11px] text-slate-500">{phone || 'N/A'}</span>
                        </div>
                      </Td>
                      <Td>
                        <p className="text-xs font-semibold text-slate-700">{t.category}</p>
                        {t.orderId && (
                          <p className="text-[11px] font-bold text-blue-600 flex items-center gap-1 mt-0.5">
                            <FiShoppingBag size={11} /> #{t.orderId}
                          </p>
                        )}
                      </Td>
                      <Td maxW="300px">
                        <p className="font-bold text-xs text-slate-900 truncate" title={t.subject}>
                          {t.subject}
                        </p>
                        <p className="text-[11px] text-slate-500 line-clamp-2" title={t.message}>
                          {t.message}
                        </p>
                        {t.adminReply && (
                          <p className="text-[11px] text-emerald-700 font-semibold mt-1">
                            Reply: {t.adminReply}
                          </p>
                        )}
                      </Td>
                      <Td>
                        <span
                          className={`inline-block px-2.5 py-1 text-[11px] font-bold rounded-full border ${
                            STATUS_BADGE[t.status] || STATUS_BADGE.Open
                          }`}
                        >
                          {t.status}
                        </span>
                      </Td>
                      <Td>
                        <button
                          onClick={() => handleManageTicket(t)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-white text-xs font-bold hover:opacity-90 cursor-pointer"
                        >
                          <FiMessageSquare size={13} />
                          <span>{isEnglish ? 'Reply' : 'जवाब दें'}</span>
                        </button>
                      </Td>
                    </Tr>
                  );
                })}
              </Tbody>
            </Table>
          </div>
        )}
      </div>
    </div>
  );
}
