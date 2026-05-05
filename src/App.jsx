import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  LayoutDashboard, Users, Building2, Briefcase, MessageCircle,
  Settings, Search, Bell, Plus, ChevronDown, Phone, X,
  Filter, ArrowUpDown, EyeOff, SlidersHorizontal, ArrowUp, ArrowDown
} from 'lucide-react';
import { cn } from './lib/utils';
import PlaceholderScreen from './PlaceholderScreen';
import WhatsAppScreen from './WhatsAppScreen';
import DashboardScreen from './DashboardScreen';

/* ─────────────────────── Data ─────────────────────── */
const INITIAL_CONTACTS = [
  { id: 1, border: '#2563EB', initials: 'RM', name: 'Ramesh Mehta', phone: '+91 98250 11234', whatsapp: '+91 98250 11234', account: 'Mehta Industries', lastActivity: '2 hours ago', followUp: 'Tomorrow', owner: 'Arvind Shah', type: 'known' },
  { id: 2, border: '#2563EB', initials: 'PP', name: 'Priya Patel', phone: '+91 97260 44521', whatsapp: '+91 97260 44521', account: 'Patel Traders', lastActivity: 'Yesterday', followUp: '15 Mar 2026', owner: 'Arvind Shah', type: 'known' },
  { id: 3, border: '#EA580C', initials: 'KD', name: 'Kiran Desai', phone: '+91 90990 33210', whatsapp: '+91 90990 33210', account: 'Desai Pipes', lastActivity: '3 days ago', followUp: 'Today', owner: 'Arvind Shah', type: 'deal' },
  { id: 4, border: '#2563EB', initials: 'SJ', name: 'Suresh Joshi', phone: '+91 99870 12098', whatsapp: '+91 99870 12098', account: 'Joshi Hardware', lastActivity: '1 week ago', followUp: '20 Mar 2026', owner: 'Priya Nair', type: 'known' },
  { id: 5, border: '#9CA3AF', name: null, phone: '+91 88760 99123', whatsapp: '+91 88760 99123', account: '—', lastActivity: 'Just now', followUp: '—', owner: '—', type: 'unknown' },
  { id: 6, border: '#9CA3AF', name: null, phone: '+91 77650 44332', whatsapp: '+91 77650 44332', account: '—', lastActivity: '5 mins ago', followUp: '—', owner: '—', type: 'unknown' },
  { id: 7, border: '#16A34A', initials: 'AS', name: 'Anita Shah', phone: '+91 95550 77821', whatsapp: '+91 95550 77821', account: 'Shah Exports', lastActivity: '2 weeks ago', followUp: '—', owner: 'Priya Nair', type: 'won' },
  { id: 8, border: '#16A34A', initials: 'VR', name: 'Vikram Rao', phone: '+91 93340 55109', whatsapp: '+91 93340 55109', account: 'Rao Fabricators', lastActivity: '3 weeks ago', followUp: '—', owner: 'Arvind Shah', type: 'won' },
];

const TABS = ['My Contacts', 'All Contacts', 'Follow-up Due Today', 'Recently Modified'];

const SIDEBAR_ITEMS = [
  { icon: LayoutDashboard, id: 'dashboard', label: 'Dashboard' },
  { icon: Users, id: 'contacts', label: 'Contacts' },
  { icon: Building2, id: 'accounts', label: 'Accounts' },
  { icon: Briefcase, id: 'deals', label: 'Deals' },
  { icon: MessageCircle, id: 'whatsapp', label: 'WhatsApp' },
  { icon: Settings, id: 'settings', label: 'Settings' },
];

const ALL_COLUMNS = [
  { key: 'checkbox', label: '', width: 40 },
  { key: 'name', label: 'Name', width: 220 },
  { key: 'phone', label: 'Phone', width: 140 },
  { key: 'whatsapp', label: 'WhatsApp', width: 150 },
  { key: 'account', label: 'Account', width: 170 },
  { key: 'lastActivity', label: 'Last Activity', width: 130 },
  { key: 'followUp', label: 'Follow-up Date', width: 140 },
  { key: 'owner', label: 'Owner', width: 140 },
];

/* ─────────────────────── Helpers ─────────────────────── */
function getSortValue(row, key) {
  const v = row[key];
  if (v === null || v === undefined || v === '—') return '';
  return String(v).toLowerCase();
}

/* ─────────────────────── ColumnDropdown ─────────────────────── */
function ColumnDropdown({ col, onClose, onSort, onHide, onAddFilter }) {
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onClose();
    };
    const t = setTimeout(() => document.addEventListener('mousedown', handler), 0);
    return () => { clearTimeout(t); document.removeEventListener('mousedown', handler); };
  }, [onClose]);

  const items = [
    { icon: ArrowUp, label: 'Sort ascending A → Z', action: () => { onSort(col.key, 'asc'); onClose(); } },
    { icon: ArrowDown, label: 'Sort descending Z → A', action: () => { onSort(col.key, 'desc'); onClose(); } },
    { divider: true },
    { icon: SlidersHorizontal, label: 'Edit all columns', action: () => { onClose(); } },
    { divider: true },
    { icon: EyeOff, label: 'Hide this column', action: () => { onHide(col.key); onClose(); } },
    { icon: Filter, label: 'Add as filter', action: () => { onAddFilter(col); onClose(); } },
  ];

  return (
    <div ref={ref} className="absolute top-full left-0 z-[1000] bg-white border border-slate-200 rounded-lg shadow-lg min-w-[200px] py-1 mt-1">
      {items.map((item, i) => {
        if (item.divider) return <div key={`d${i}`} className="border-t border-slate-100 my-1" />;
        const Icon = item.icon;
        return (
          <button key={item.label}
            className="w-full flex items-center gap-2.5 px-3 h-9 text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors text-left"
            onMouseDown={(e) => { e.preventDefault(); item.action(); }}>
            <Icon size={14} className="text-slate-400 flex-shrink-0" />
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ─────────────────────── ContactDetailPanel ─────────────────────── */
function ContactDetailPanel({ contact, onClose }) {
  const [panelTab, setPanelTab] = useState('Overview');
  const panelTabs = ['Overview', 'Communications', 'Details', 'Account', 'Deals', 'Files'];

  if (!contact) return null;

  const displayName = contact.name || 'Unknown Contact';
  const displayInitials = contact.initials || '?';

  const typeBadge = {
    known: { label: 'Known Contact', cls: 'bg-blue-50 text-blue-700 border border-blue-200' },
    deal: { label: 'Open Deal', cls: 'bg-amber-50 text-amber-700 border border-amber-200' },
    won: { label: 'Deal Won', cls: 'bg-green-50 text-green-700 border border-green-200' },
    unknown: { label: 'Unknown', cls: 'bg-slate-100 text-slate-500 border border-slate-200' },
  };
  const badge = typeBadge[contact.type] || typeBadge.unknown;

  const timeline = [
    { color: '#2563EB', title: 'WhatsApp message received', sub: '"Bhai, M12 anchor bolts chahiye, 500 pcs, rate batao?"', time: '2 hours ago' },
    { color: '#EA580C', title: 'Quote sent', sub: 'Quote #Q-2024-089 · ₹45,000 · GST 18%', time: 'Yesterday' },
    { color: '#16A34A', title: 'Deal stage updated', sub: 'Inquiry → Quote Sent by Arvind Shah', time: 'Yesterday' },
    { color: '#6B7280', title: 'Call logged', sub: 'Duration: 4m 32s · Answered', time: '3 days ago' },
  ];

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-6 pt-5 pb-0">
        {/* Nav row */}
        <div className="flex justify-end items-center mb-3">
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-slate-400">3 / 8</span>
            <button className="border border-slate-200 rounded px-2 py-0.5 text-slate-500 hover:bg-slate-50 text-sm">‹</button>
            <button className="border border-slate-200 rounded px-2 py-0.5 text-slate-500 hover:bg-slate-50 text-sm">›</button>
            <button onClick={onClose} className="ml-1 text-slate-400 hover:text-slate-600 p-1 rounded hover:bg-slate-100 transition-colors">
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Contact identity */}
        <div className="flex items-start gap-3 mb-4">
          <div className="w-11 h-11 flex-shrink-0 bg-blue-100 text-blue-700 text-base font-semibold rounded-full flex items-center justify-center">
            {displayInitials}
          </div>
          <div>
            <div className="text-lg font-semibold text-slate-900 mb-0.5">{displayName}</div>
            <div className="text-sm text-slate-500 mb-2">{contact.account}</div>
            <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full', badge.cls)}>{badge.label}</span>
          </div>
        </div>

        {/* Quick actions */}
        <div className="flex gap-2 mb-4 flex-wrap">
          {[
            { label: 'Call', icon: Phone },
            { label: 'WhatsApp', icon: MessageCircle },
          ].map(({ label, icon: Icon }) => (
            <button key={label} className="flex items-center gap-1.5 h-8 border border-slate-200 rounded-md bg-white hover:bg-slate-50 text-sm text-slate-600 px-3 transition-colors">
              <Icon size={13} className="text-slate-400" />
              {label}
            </button>
          ))}
          <button className="h-8 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-3 rounded-md transition-colors">
            + New Deal
          </button>
        </div>

        <div className="border-b border-slate-100" />
      </div>

      {/* Tabs */}
      <div className="flex h-10 border-b border-slate-100 px-1">
        {panelTabs.map(tab => (
          <button key={tab} onClick={() => setPanelTab(tab)}
            className={cn(
              'text-sm font-medium px-4 border-b-2 transition-colors whitespace-nowrap',
              panelTab === tab
                ? 'text-blue-600 border-blue-600'
                : 'text-slate-500 border-transparent hover:text-slate-700'
            )}>
            {tab}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto px-6 py-4">
        {panelTab === 'Overview' ? (
          <div>
            {/* Key Details */}
            <div className="grid grid-cols-2 gap-x-6 gap-y-4 mb-6">
              {[
                { label: 'Phone', value: contact.phone, color: 'text-slate-700' },
                { label: 'WhatsApp', value: contact.whatsapp, color: 'text-slate-700' },
                { label: 'Account', value: contact.account, color: 'text-blue-600 cursor-pointer hover:underline' },
                { label: 'Owner', value: contact.owner, color: 'text-slate-700' },
                { label: 'Last Activity', value: contact.lastActivity, color: 'text-slate-700' },
                { label: 'Follow-up', value: contact.followUp === 'Today' ? 'Today' : contact.followUp, color: contact.followUp === 'Today' ? 'text-amber-600 font-semibold' : 'text-slate-700' },
              ].map(({ label, value, color }) => (
                <div key={label}>
                  <div className="text-2xs font-medium uppercase tracking-wide text-slate-400 mb-1">{label}</div>
                  <div className={cn('text-sm', color)}>{value}</div>
                </div>
              ))}
            </div>

            {/* Activity Timeline */}
            <div className="text-2xs font-medium uppercase tracking-wide text-slate-400 mb-3">Activity</div>
            <div className="relative pl-5 border-l-2 border-blue-100 ml-1 space-y-4">
              {timeline.map((entry, i) => (
                <div key={i} className="relative">
                  <div className="absolute -left-[22px] w-2 h-2 rounded-full mt-1.5" style={{ backgroundColor: entry.color }} />
                  <div className="text-sm font-medium text-slate-700">{entry.title}</div>
                  <div className="text-xs text-slate-500 mt-0.5 italic">{entry.sub}</div>
                  <div className="text-xs text-slate-400 mt-0.5">{entry.time}</div>
                </div>
              ))}
            </div>

            {/* Log activity */}
            <div className="mt-5 border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-400 cursor-text hover:border-slate-300 transition-colors">
              Log a call, meeting, or note...
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-32 text-sm text-slate-400 italic">
            {panelTab} content coming soon
          </div>
        )}
      </div>
    </div>
  );
}

/* ─────────────────────── App ─────────────────────── */
export default function App() {
  const [currentScreen, setCurrentScreen] = useState('whatsapp');
  const [whatsappUnread, setWhatsappUnread] = useState(0);
  const [activeTab, setActiveTab] = useState('My Contacts');
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [hoveredRowId, setHoveredRowId] = useState(null);
  const [clickedRowId, setClickedRowId] = useState(null);
  const [searchValue, setSearchValue] = useState('');
  const [hoveredColKey, setHoveredColKey] = useState(null);
  const [openDropCol, setOpenDropCol] = useState(null);
  const [sortState, setSortState] = useState(null);
  const [hiddenCols, setHiddenCols] = useState(new Set());
  const [filterChips, setFilterChips] = useState([]);
  const [contacts, setContacts] = useState(INITIAL_CONTACTS);
  const [panelContactId, setPanelContactId] = useState(1);

  // AI pending messages state (for Phase 5)
  const [pendingAIMessages] = useState([
    { id: 1, convId: 3, name: '+91 88760 99123', preview: 'Bhai, GI pipe fittings chahiye, rate batao', time: '2m ago' },
    { id: 2, convId: 1, name: 'Ramesh Mehta', preview: 'Haan bhai confirmed, M12 bolts ka order do', time: '5m ago' },
  ]);

  useEffect(() => {
    const handleEsc = (e) => { if (e.key === 'Escape') setPanelContactId(null); };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  /* ── Derived ── */
  const hasSelection = selectedIds.size > 0;
  const hiddenCount = hiddenCols.size;
  const visibleCols = ALL_COLUMNS.filter(c => !hiddenCols.has(c.key));

  const filteredContacts = contacts.filter(c => {
    if (!searchValue) return true;
    const q = searchValue.toLowerCase();
    return (c.name || '').toLowerCase().includes(q) ||
      (c.phone || '').toLowerCase().includes(q) ||
      (c.account || '').toLowerCase().includes(q);
  });

  /* ── Handlers ── */
  const toggleSelect = (id) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const handleRowClick = (id) => {
    const contact = contacts.find(c => c.id === id);
    if (contact && contact.type === 'unknown') return;
    setPanelContactId(prev => prev === id ? null : id);
    setClickedRowId(prev => prev === id ? null : id);
  };

  const clearSelection = () => setSelectedIds(new Set());

  const handleColHeaderClick = (colKey) => {
    if (colKey === 'checkbox') return;
    setOpenDropCol(prev => prev === colKey ? null : colKey);
  };

  const handleSort = useCallback((key, dir) => {
    setSortState({ key, dir });
    setContacts(prev => [...prev].sort((a, b) => {
      const av = getSortValue(a, key);
      const bv = getSortValue(b, key);
      if (av === bv) return 0;
      const cmp = av < bv ? -1 : 1;
      return dir === 'asc' ? cmp : -cmp;
    }));
  }, []);

  const handleHideCol = useCallback((key) => {
    setHiddenCols(prev => new Set([...prev, key]));
    setSortState(prev => prev && prev.key === key ? null : prev);
  }, []);

  const handleAddFilter = useCallback((col) => {
    setFilterChips(prev => {
      if (prev.some(c => c.colKey === col.key)) return prev;
      return [...prev, { id: Date.now(), colKey: col.key, label: `${col.label}: is...` }];
    });
  }, []);

  const removeChip = (id) => setFilterChips(prev => prev.filter(c => c.id !== id));

  const navigate = (screen) => {
    setCurrentScreen(screen);
    setPanelContactId(null);
    setOpenDropCol(null);
    if (screen === 'whatsapp') setWhatsappUnread(0);
  };

  /* ─────────── Render ─────────── */
  return (
    <div className="flex w-full h-screen bg-slate-50 overflow-hidden font-sans">

      {/* ── Sidebar ── */}
      <aside className="w-14 min-w-[56px] h-screen bg-slate-900 flex flex-col items-center py-3 gap-1 z-10 border-r border-slate-800">
        {/* Logo mark */}
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center mb-3 flex-shrink-0">
          <span className="text-white text-xs font-bold">C</span>
        </div>

        {SIDEBAR_ITEMS.map(item => {
          const Icon = item.icon;
          const active = item.id === currentScreen;
          const showBadge = item.id === 'whatsapp' && whatsappUnread > 0;
          return (
            <button key={item.id} title={item.label}
              onClick={() => navigate(item.id)}
              className={cn(
                'relative w-9 h-9 flex items-center justify-center rounded-lg transition-colors',
                active
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              )}>
              <Icon size={18} />
              {showBadge && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-semibold flex items-center justify-center ring-2 ring-slate-900">
                  {whatsappUnread}
                </span>
              )}
            </button>
          );
        })}

        {/* User avatar at bottom */}
        <div className="mt-auto w-8 h-8 rounded-full bg-slate-600 flex items-center justify-center text-white text-xs font-semibold flex-shrink-0">
          AS
        </div>
      </aside>

      {/* ── Main ── */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">

        {/* Non-contacts screens */}
        {currentScreen === 'whatsapp' && (
          <WhatsAppScreen pendingAIMessages={pendingAIMessages} whatsappUnread={whatsappUnread} setWhatsappUnread={setWhatsappUnread} />
        )}
        {currentScreen === 'dashboard' && (
          <DashboardScreen
            onNavigate={navigate}
            pendingAIMessages={pendingAIMessages}
          />
        )}
        {['accounts', 'deals', 'settings'].includes(currentScreen) && (
          <PlaceholderScreen screen={currentScreen} />
        )}

        {/* ── Contacts Screen ── */}
        {currentScreen === 'contacts' && (
          <>
            {/* Top Bar */}
            <header className="h-14 min-h-[56px] bg-white border-b border-slate-200 flex items-center px-6 gap-4">
              <span className="text-xl font-semibold text-slate-900 whitespace-nowrap">Contacts</span>

              {/* Search */}
              <div className="relative w-72 flex-shrink-0">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search contacts..."
                  value={searchValue}
                  onChange={e => setSearchValue(e.target.value)}
                  className="w-full h-8 pl-8 pr-3 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>

              <div className="ml-auto flex items-center gap-3">
                <button className="relative p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors" title="Notifications">
                  <Bell size={18} />
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
                </button>
                <button className="h-8 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-3 rounded-lg flex items-center gap-1.5 transition-colors">
                  <Plus size={14} />
                  Add Contact
                </button>
              </div>
            </header>

            {/* Tab Row */}
            <nav className="h-11 min-h-[44px] bg-white border-b border-slate-200 flex items-stretch px-6">
              {TABS.map(tab => (
                <button key={tab} onClick={() => setActiveTab(tab)}
                  className={cn(
                    'text-sm font-medium px-4 border-b-2 transition-colors whitespace-nowrap',
                    activeTab === tab
                      ? 'text-blue-600 border-blue-600'
                      : 'text-slate-500 border-transparent hover:text-slate-700 hover:border-slate-300'
                  )}>
                  {tab}
                </button>
              ))}
              <button className="ml-auto flex items-center gap-1 text-sm text-slate-400 hover:text-slate-600 transition-colors">
                <Plus size={12} />
                New View
              </button>
            </nav>

            {/* Filter Bar */}
            <div className="min-h-[40px] bg-white border-b border-slate-100 flex items-center flex-wrap px-6 gap-2 py-1.5">
              <button className="flex items-center gap-1.5 h-7 border border-dashed border-slate-300 rounded-md px-2.5 text-xs text-slate-500 hover:bg-slate-50 hover:border-slate-400 transition-colors">
                <Filter size={11} />
                Add Filter
              </button>
              {filterChips.map(chip => (
                <div key={chip.id} className="flex items-center gap-1.5 bg-blue-50 border border-blue-200 text-blue-700 rounded-full px-3 py-0.5 text-xs">
                  <span>{chip.label}</span>
                  <button onClick={() => removeChip(chip.id)} className="hover:text-blue-900 transition-colors">
                    <X size={11} />
                  </button>
                </div>
              ))}
            </div>

            {/* Table + Panel area */}
            <div className="flex-1 overflow-hidden relative flex">

              {/* Table scroll area */}
              <div className={cn(
                'overflow-x-auto overflow-y-auto flex flex-col transition-all duration-250',
                panelContactId ? 'w-[45%]' : 'flex-1'
              )}>
                {/* Hidden columns pill */}
                {hiddenCount > 0 && (
                  <div className="flex justify-end px-6 pt-2">
                    <div className="flex items-center gap-1.5 bg-blue-50 border border-blue-100 rounded-md px-3 py-1 text-xs text-slate-500">
                      <span>{hiddenCount} column{hiddenCount > 1 ? 's' : ''} hidden</span>
                      <span className="text-slate-300">·</span>
                      <button className="text-blue-600 hover:underline">Manage</button>
                    </div>
                  </div>
                )}

                {/* Table card */}
                <div className={cn(
                  'bg-white border border-slate-200 rounded-xl shadow-sm mx-6 mb-4 overflow-hidden',
                  hiddenCount > 0 ? 'mt-2' : 'mt-4'
                )}>

                  {/* Bulk action bar */}
                  {hasSelection && (
                    <div className="flex items-center h-11 px-4 gap-2 bg-blue-50 border-b border-blue-100">
                      <span className="text-sm text-slate-600 mr-2 whitespace-nowrap">
                        {selectedIds.size} contact{selectedIds.size > 1 ? 's' : ''} selected
                      </span>
                      {['Add Tags', 'Send WhatsApp', 'Export', 'Merge', 'Assign Owner'].map(a => (
                        <button key={a} className="h-7 border border-slate-200 bg-white rounded-md text-sm text-slate-600 px-3 hover:bg-slate-50 transition-colors whitespace-nowrap">
                          {a}
                        </button>
                      ))}
                      <button className="h-7 border border-red-200 bg-white rounded-md text-sm text-red-600 px-3 hover:bg-red-50 transition-colors">
                        Delete
                      </button>
                      <button onClick={clearSelection} className="ml-auto text-sm text-slate-400 hover:text-slate-600 whitespace-nowrap transition-colors">
                        Cancel selection
                      </button>
                    </div>
                  )}

                  {/* Column Headers */}
                  <div className="flex h-10 bg-slate-50 border-b border-slate-200"
                    onMouseLeave={() => setHoveredColKey(null)}>
                    {visibleCols.map(col => {
                      const isOpen = openDropCol === col.key;
                      const isSorted = sortState && sortState.key === col.key;
                      const isCheckbox = col.key === 'checkbox';
                      return (
                        <div key={col.key}
                          style={{ width: col.width, minWidth: col.width }}
                          className={cn(
                            'flex items-center justify-between px-3 h-full relative select-none transition-colors',
                            isCheckbox ? '' : 'cursor-pointer hover:bg-slate-100',
                            isOpen ? 'bg-blue-50' : ''
                          )}
                          onMouseEnter={() => setHoveredColKey(col.key)}
                          onClick={() => handleColHeaderClick(col.key)}>
                          <span className={cn(
                            'text-2xs font-medium uppercase tracking-wide flex items-center gap-1',
                            isSorted ? 'text-blue-600' : 'text-slate-400'
                          )}>
                            {col.label}
                            {isSorted && (
                              sortState.dir === 'asc'
                                ? <ArrowUp size={10} className="text-blue-600" />
                                : <ArrowDown size={10} className="text-blue-600" />
                            )}
                          </span>
                          {!isCheckbox && (hoveredColKey === col.key || isOpen) && (
                            <ChevronDown size={12} className={cn(
                              'text-slate-400 transition-opacity flex-shrink-0',
                              isOpen ? 'text-blue-600' : ''
                            )} />
                          )}
                          {isOpen && !isCheckbox && (
                            <ColumnDropdown
                              col={col}
                              onClose={() => setOpenDropCol(null)}
                              onSort={handleSort}
                              onHide={handleHideCol}
                              onAddFilter={handleAddFilter}
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Data rows */}
                  {filteredContacts.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-32 text-sm text-slate-400">
                      <Search size={20} className="mb-2 text-slate-300" />
                      No contacts match your search
                    </div>
                  ) : (
                    filteredContacts.map(row => {
                      const selected = selectedIds.has(row.id);
                      const hovered = hoveredRowId === row.id;
                      const clicked = clickedRowId === row.id;
                      const isUnknown = row.type === 'unknown';
                      return (
                        <div key={row.id}
                          className={cn(
                            'flex items-center h-12 border-b border-slate-100 cursor-pointer transition-colors',
                            selected ? 'bg-blue-50' : clicked ? 'bg-blue-50' : hovered ? 'bg-slate-50' : 'bg-white'
                          )}
                          style={{ borderLeft: `3px solid ${row.border}` }}
                          onMouseEnter={() => setHoveredRowId(row.id)}
                          onMouseLeave={() => setHoveredRowId(null)}
                          onClick={() => handleRowClick(row.id)}>

                          {visibleCols.map(col => {
                            if (col.key === 'checkbox') return (
                              <div key="checkbox" className="flex items-center px-3" style={{ width: col.width, minWidth: col.width }}>
                                <div
                                  onClick={e => { e.stopPropagation(); toggleSelect(row.id); }}
                                  className={cn(
                                    'w-4 h-4 rounded border flex items-center justify-center cursor-pointer transition-all flex-shrink-0',
                                    selected ? 'bg-blue-600 border-blue-600' : 'border-slate-300 bg-white hover:border-blue-400'
                                  )}>
                                  {selected && (
                                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                                      <path d="M2 5.5L4 7.5L8 3" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                  )}
                                </div>
                              </div>
                            );

                            if (col.key === 'name') return (
                              <div key="name" className="flex items-center px-3 overflow-hidden" style={{ width: col.width, minWidth: col.width }}>
                                {isUnknown ? (
                                  <div className="flex items-center gap-2">
                                    <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0">
                                      <span className="text-slate-400 text-xs">?</span>
                                    </div>
                                    <span className="text-sm text-slate-500 italic truncate">{row.phone}</span>
                                    <span className="text-xs text-slate-400">Unknown</span>
                                  </div>
                                ) : (
                                  <div className="flex items-center gap-2">
                                    <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 text-xs font-semibold flex items-center justify-center flex-shrink-0">
                                      {row.initials}
                                    </div>
                                    <span className="text-sm text-slate-900 truncate">{row.name}</span>
                                  </div>
                                )}
                              </div>
                            );

                            if (col.key === 'followUp') return (
                              <div key="followUp" className="flex items-center px-3 overflow-hidden" style={{ width: col.width, minWidth: col.width }}>
                                {row.followUp === 'Today'
                                  ? <span className="text-sm font-semibold text-amber-600">Today</span>
                                  : <span className="text-sm text-slate-500 truncate">{row.followUp}</span>
                                }
                              </div>
                            );

                            return (
                              <div key={col.key} className="flex items-center px-3 overflow-hidden" style={{ width: col.width, minWidth: col.width }}>
                                <span className="text-sm text-slate-500 truncate">{row[col.key]}</span>
                              </div>
                            );
                          })}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Detail Panel */}
              <div className={cn(
                'absolute top-0 right-0 h-full w-[55%] bg-white border-l border-slate-200 shadow-xl z-50 flex flex-col overflow-hidden transition-all duration-250',
                panelContactId ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
              )}>
                {panelContactId && (
                  <ContactDetailPanel
                    contact={contacts.find(c => c.id === panelContactId)}
                    onClose={() => setPanelContactId(null)}
                  />
                )}
              </div>

            </div>
          </>
        )}

      </div>
    </div>
  );
}
