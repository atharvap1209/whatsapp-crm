import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Search, Flag, MoreVertical, Paperclip, Send, X, ChevronRight,
  UserPlus, FileText, AlertTriangle, MessageSquarePlus, CheckCircle,
  Zap, Sparkles, CheckCheck, Building2
} from 'lucide-react';
import { cn } from './lib/utils';
import AISuggestionCard from './components/AISuggestionCard';

/* ─────────────────────── Data ─────────────────────── */
const CONVERSATIONS = [
  {
    id: 1, initials: 'RM', avatarBg: 'bg-amber-100', avatarColor: 'text-amber-700',
    name: 'Ramesh Mehta', subtitle: 'Mehta Industries · Quote Sent',
    time: '2m', preview: 'Bhai, M12 anchor bolts chahiye, 500 pcs, rate batao?',
    borderColor: '#EA580C', unread: false, isUnknown: false, dealState: 'open',
    dealName: 'Anchor Bolts Order', dealStage: 'Quote Sent', dealValue: '₹45,000',
  },
  {
    id: 2, initials: 'PP', avatarBg: 'bg-blue-100', avatarColor: 'text-blue-700',
    name: 'Priya Patel', subtitle: 'Patel Traders · Negotiation',
    time: '1h', preview: 'Quote mil gayi, discussing with owner',
    borderColor: '#2563EB', unread: true, isUnknown: false, dealState: 'open',
    dealName: 'Patel Pipe Order', dealStage: 'Negotiation', dealValue: '₹1,20,000',
  },
  {
    id: 3, initials: '?', avatarBg: 'bg-slate-100', avatarColor: 'text-slate-400',
    name: '+91 88760 99123', subtitle: 'Unknown number',
    time: 'now', preview: 'Bhai, GI pipe fittings chahiye, rate batao',
    borderColor: '#9CA3AF', unread: true, isUnknown: true, dealState: 'unknown',
    dealName: null, dealStage: null, dealValue: null,
  },
  {
    id: 4, initials: 'SJ', avatarBg: 'bg-blue-100', avatarColor: 'text-blue-700',
    name: 'Suresh Joshi', subtitle: 'Joshi Hardware · PO Received',
    time: '3h', preview: 'Payment kal tak ho jayega, tension mat lo',
    borderColor: '#2563EB', unread: false, isUnknown: false, dealState: 'open',
    dealName: 'Hardware Supply', dealStage: 'PO Received', dealValue: '₹80,000',
  },
  {
    id: 5, initials: 'AS', avatarBg: 'bg-green-100', avatarColor: 'text-green-700',
    name: 'Anita Shah', subtitle: 'Shah Exports · Deal Won',
    time: '1d', preview: 'Next order ke baare mein baat karni thi',
    borderColor: '#16A34A', unread: false, isUnknown: false, dealState: 'won',
    dealName: 'Shah Export Order', dealStage: 'Won', dealValue: '₹2,40,000',
  },
  {
    id: 6, initials: '?', avatarBg: 'bg-slate-100', avatarColor: 'text-slate-400',
    name: '+91 77650 44332', subtitle: 'Unknown number',
    time: '1d', preview: 'Rate list bhej sakte ho?',
    borderColor: '#9CA3AF', unread: false, isUnknown: true, dealState: 'unknown',
    dealName: null, dealStage: null, dealValue: null,
  },
];

const THREADS = {
  1: [
    { type: 'msg', id: 1, dir: 'in', text: 'Bhai, M12 anchor bolts chahiye, 500 pcs, rate batao?', time: '10:24 AM' },
    { type: 'msg', id: 2, dir: 'out', text: 'Ramesh bhai, rate list bhej raha hoon. M12 anchor bolts - ₹85/pc + GST 18%. 500 pcs ke liye ₹42,500 + GST.', time: '10:31 AM' },
    { type: 'system', id: 'sys1', text: 'Quote #Q-2024-089 sent · ₹45,000 · GST 18%' },
    { type: 'msg', id: 3, dir: 'in', text: 'Thoda kam ho sakta hai kya? 500 pcs regular order rahega.', time: '11:15 AM' },
    { type: 'msg', id: 4, dir: 'out', text: 'Ramesh bhai aapke liye ₹80/pc kar deta hoon. 500 pcs = ₹40,000 + GST. Quote PDF bhej raha hoon.', time: '11:22 AM' },
  ],
  2: [
    { type: 'msg', id: 1, dir: 'in', text: 'Quote mil gayi, discussing with owner', time: '9:00 AM' },
    { type: 'msg', id: 2, dir: 'out', text: 'Theek hai Priya ji, jab bhi decision ho batao.', time: '9:05 AM' },
  ],
  3: [
    { type: 'msg', id: 1, dir: 'in', text: 'Bhai, GI pipe fittings chahiye, rate batao', time: '12:41 PM' },
  ],
  4: [
    { type: 'msg', id: 1, dir: 'in', text: 'Payment kal tak ho jayega, tension mat lo', time: '8:00 AM' },
    { type: 'msg', id: 2, dir: 'out', text: 'Theek hai Suresh ji, koi baat nahi.', time: '8:15 AM' },
  ],
  5: [
    { type: 'msg', id: 1, dir: 'in', text: 'Next order ke baare mein baat karni thi', time: 'Yesterday' },
    { type: 'msg', id: 2, dir: 'out', text: 'Bilkul Anita ji, kab convenient hoga?', time: 'Yesterday' },
  ],
  6: [
    { type: 'msg', id: 1, dir: 'in', text: 'Rate list bhej sakte ho?', time: 'Yesterday' },
  ],
};

/* Pre-scripted AI demo messages per conversation */
const AI_DEMO_MESSAGES = {
  1: { text: 'Haan bhai confirmed, M12 bolts ka order do', time: 'now', intentHint: 'confirm' },
  2: { text: 'Namaskar, mujhe 200 anchor bolts chahiye 6mm size', time: 'now', intentHint: 'enquiry' },
  3: { text: 'Bhai, GI pipe fittings chahiye 2 inch, 50 pcs, rate batao', time: 'now', intentHint: 'new_unknown' },
};

/* ─────────────────────── CRM Banner ─────────────────────── */
function CrmBanner({ conv, savedContact }) {
  if (conv.isUnknown && !savedContact) {
    return (
      <div className="flex items-center gap-2 px-5 py-2 bg-slate-50 border-b border-slate-200 text-xs text-slate-500 flex-shrink-0">
        <span className="w-2 h-2 rounded-full bg-slate-300 flex-shrink-0" />
        Unknown number — not in your CRM
      </div>
    );
  }
  if (conv.isUnknown && savedContact) {
    return (
      <div className="flex items-center gap-2 px-5 py-2 bg-blue-50 border-b border-blue-100 text-xs text-blue-700 flex-shrink-0">
        <span className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0" />
        Known Contact — no open deals yet. Create a deal to start tracking.
      </div>
    );
  }
  if (conv.dealState === 'open') {
    return (
      <div className="flex items-center justify-between px-5 py-2 bg-amber-50 border-b border-amber-100 text-xs text-amber-700 flex-shrink-0">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-amber-500 flex-shrink-0" />
          <span>Open Deal: <strong>{conv.dealName}</strong> · {conv.dealStage} · {conv.dealValue}</span>
        </div>
        <button className="flex items-center gap-0.5 text-amber-700 hover:text-amber-900 font-medium flex-shrink-0 ml-3 transition-colors">
          View Deal <ChevronRight size={11} />
        </button>
      </div>
    );
  }
  if (conv.dealState === 'won') {
    return (
      <div className="flex items-center gap-2 px-5 py-2 bg-green-50 border-b border-green-100 text-xs text-green-700 flex-shrink-0">
        <CheckCircle size={12} className="flex-shrink-0" />
        Deal Won · {conv.dealName} · {conv.dealValue}
      </div>
    );
  }
  return null;
}

/* ─────────────────────── Save Contact Sheet ─────────────────────── */
function SaveContactSheet({ conv, onSave, onClose }) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [contactType, setContactType] = useState('Business');
  const [linkExpanded, setLinkExpanded] = useState(false);
  const firstNameRef = useRef(null);

  useEffect(() => {
    setTimeout(() => firstNameRef.current?.focus(), 100);
  }, []);

  const canSave = firstName.trim().length > 0;

  return (
    <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-slate-200 rounded-t-2xl shadow-2xl z-[200] p-6"
      style={{ animation: 'fadeIn 0.25s ease-out' }}>
      <div className="flex items-center justify-between mb-1">
        <h3 className="text-base font-semibold text-slate-900">Save Contact</h3>
        <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
          <X size={16} />
        </button>
      </div>
      <p className="text-xs text-slate-400 mb-5">From WhatsApp · {conv.name}</p>

      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium text-slate-500 block mb-1.5">First Name <span className="text-red-500">*</span></label>
            <input ref={firstNameRef} value={firstName} onChange={e => setFirstName(e.target.value)}
              placeholder="e.g. Ramesh"
              className="w-full h-9 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900" />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-500 block mb-1.5">Last Name</label>
            <input value={lastName} onChange={e => setLastName(e.target.value)}
              placeholder="e.g. Mehta"
              className="w-full h-9 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900" />
          </div>
        </div>

        <div>
          <label className="text-xs font-medium text-slate-500 block mb-1.5">Phone</label>
          <input value={conv.name} disabled
            className="w-full h-9 px-3 text-sm bg-slate-100 border border-slate-200 rounded-lg text-slate-400 cursor-not-allowed" />
        </div>

        <div>
          <label className="text-xs font-medium text-slate-500 block mb-1.5">Contact Type</label>
          <div className="flex gap-2">
            {['Business', 'Personal'].map(type => (
              <button key={type} onClick={() => setContactType(type)}
                className={cn(
                  'flex-1 h-8 text-sm rounded-lg border transition-colors font-medium',
                  contactType === type
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'
                )}>
                {type}
              </button>
            ))}
          </div>
        </div>

        {!linkExpanded ? (
          <button onClick={() => setLinkExpanded(true)} className="text-xs text-blue-600 hover:text-blue-700 transition-colors">
            + Link to existing contact
          </button>
        ) : (
          <div>
            <label className="text-xs font-medium text-slate-500 block mb-1.5">Link to existing contact</label>
            <input placeholder="Search existing contacts..."
              className="w-full h-9 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
          </div>
        )}
      </div>

      <button
        onClick={() => canSave && onSave(firstName, lastName, contactType)}
        className={cn(
          'w-full mt-5 h-10 rounded-lg text-sm font-semibold transition-all',
          canSave
            ? 'bg-blue-600 text-white hover:bg-blue-700 cursor-pointer'
            : 'bg-blue-200 text-blue-400 cursor-not-allowed'
        )}>
        Save Contact
      </button>
    </div>
  );
}

/* ─────────────────────── Toast ─────────────────────── */
function Toast({ message, onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, 2500);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[300] bg-green-600 text-white text-sm font-medium px-4 py-2 rounded-lg shadow-lg flex items-center gap-2"
      style={{ animation: 'fadeIn 0.2s ease-out' }}>
      <CheckCircle size={15} />
      {message}
    </div>
  );
}

/* ─────────────────────── WhatsApp Screen ─────────────────────── */
export default function WhatsAppScreen({ pendingAIMessages = [], whatsappUnread = 0, setWhatsappUnread = () => {} }) {
  const [activeConvId, setActiveConvId] = useState(1);
  const [activeTab, setActiveTab] = useState('All');
  const [inputValue, setInputValue] = useState('');
  const [conversations, setConversations] = useState(CONVERSATIONS);
  const [threads, setThreads] = useState(THREADS);

  /* Save contact state */
  const [savedContacts, setSavedContacts] = useState({});
  const [sheetOpen, setSheetOpen] = useState(false);

  /* AI state */
  const [aiSuggestions, setAiSuggestions] = useState({});  // convId → suggestion | 'loading' | null
  const [toast, setToast] = useState(null);
  const [latestInboundId, setLatestInboundId] = useState(null);
  const [hasSimulated, setHasSimulated] = useState(false);

  const messagesEndRef = useRef(null);

  /* Auto-scroll to bottom */
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConvId, threads[activeConvId]?.length]);

  const activeConv = conversations.find(c => c.id === activeConvId);
  const thread = threads[activeConvId] || [];
  const isSaved = savedContacts[activeConvId];
  const aiSuggestion = aiSuggestions[activeConvId];

  /* ── AI simulate inbound ── */
  const simulateInbound = useCallback(() => {
    const demo = AI_DEMO_MESSAGES[activeConvId];
    if (!demo) return;
    setHasSimulated(true);

    const newMsg = { type: 'msg', id: Date.now(), dir: 'in', text: demo.text, time: 'now' };
    setThreads(prev => ({
      ...prev,
      [activeConvId]: [...(prev[activeConvId] || []), newMsg],
    }));
    setLatestInboundId(newMsg.id);
    setWhatsappUnread(n => n + 1);
    setTimeout(() => {
      setLatestInboundId(curr => (curr === newMsg.id ? null : curr));
    }, 2200);

    // Show loading skeleton after 800ms
    setTimeout(() => {
      setAiSuggestions(prev => ({ ...prev, [activeConvId]: 'loading' }));
    }, 800);

    // Show suggestion after 2.2s
    setTimeout(() => {
      const conv = conversations.find(c => c.id === activeConvId);
      const suggestion = buildSuggestion(demo.intentHint, demo.text, conv, isSaved);
      if (suggestion) {
        setAiSuggestions(prev => ({ ...prev, [activeConvId]: suggestion }));
      } else {
        setAiSuggestions(prev => ({ ...prev, [activeConvId]: null }));
      }
    }, 2200);
  }, [activeConvId, conversations, isSaved]);

  /* ── Handle AI actions ── */
  const handleAIConfirm = useCallback((suggestion) => {
    const { intent } = suggestion;

    if (intent === 'I-01') {
      setSheetOpen(true);
    } else if (intent === 'I-02' || intent === 'I-03') {
      // Create deal — update conv border to orange
      setConversations(prev => prev.map(c =>
        c.id === activeConvId
          ? { ...c, borderColor: '#EA580C', dealState: 'open', dealName: suggestion.fields.dealName, dealStage: 'Inquiry', dealValue: '—' }
          : c
      ));
      setAiSuggestions(prev => ({ ...prev, [activeConvId]: null }));
      setToast('Deal created — Inquiry stage');
    } else if (intent === 'I-05') {
      // Move deal to PO Received
      setConversations(prev => prev.map(c =>
        c.id === activeConvId
          ? { ...c, dealStage: 'PO Received', subtitle: c.subtitle.replace(/\w+ \w+$/, 'PO Received') }
          : c
      ));
      setAiSuggestions(prev => ({ ...prev, [activeConvId]: null }));
      setToast('Deal moved to PO Received');
    }
  }, [activeConvId]);

  const handleAIDismiss = useCallback(() => {
    setAiSuggestions(prev => ({ ...prev, [activeConvId]: null }));
  }, [activeConvId]);

  /* ── Save contact handler ── */
  const handleSaveContact = useCallback((firstName, lastName) => {
    const fullName = [firstName, lastName].filter(Boolean).join(' ');
    setSavedContacts(prev => ({ ...prev, [activeConvId]: fullName }));
    setConversations(prev => prev.map(c =>
      c.id === activeConvId
        ? { ...c, name: fullName, subtitle: 'Known Contact · No open deals', borderColor: '#2563EB', isUnknown: false, dealState: 'new_contact' }
        : c
    ));
    setSheetOpen(false);
    setAiSuggestions(prev => ({ ...prev, [activeConvId]: null }));
    setToast(`Contact saved: ${fullName}`);
  }, [activeConvId]);

  /* ── Send message ── */
  const sendMessage = () => {
    if (!inputValue.trim()) return;
    const newMsg = { type: 'msg', id: Date.now(), dir: 'out', text: inputValue.trim(), time: 'now' };
    setThreads(prev => ({
      ...prev,
      [activeConvId]: [...(prev[activeConvId] || []), newMsg],
    }));
    setInputValue('');
  };

  /* ── Filter conversations ── */
  const filteredConvs = conversations.filter(c => {
    if (activeTab === 'Action Needed') return c.unread || c.dealState === 'open';
    if (activeTab === 'High Priority') return c.id === 1;
    return true;
  });

  /* ── Action buttons ── */
  const getActions = () => {
    const state = activeConv?.isUnknown
      ? (savedContacts[activeConvId] ? 'new_contact' : 'unknown')
      : activeConv?.dealState || 'open';

    const map = {
      open: [
        { label: 'Update Stage', icon: Zap, primary: true },
        { label: 'Send Quote', icon: FileText },
        { label: 'Set Follow-up', icon: CheckCircle },
      ],
      won: [
        { label: 'Create New Deal', icon: MessageSquarePlus, primary: true },
        { label: 'Log Issue', icon: AlertTriangle },
        { label: 'Set Follow-up', icon: CheckCircle },
      ],
      unknown: [
        { label: 'Save Contact', icon: UserPlus, primary: true, onClick: () => setSheetOpen(true) },
        { label: 'Create Inquiry', icon: Building2 },
        { label: 'Mark Spam', icon: X },
      ],
      new_contact: [
        { label: 'Create Deal', icon: MessageSquarePlus, primary: true },
        { label: 'Send Quote', icon: FileText },
        { label: 'Set Follow-up', icon: CheckCircle },
      ],
    };
    return map[state] || map.open;
  };

  return (
    <div className="flex flex-1 h-full bg-slate-50 overflow-hidden">

      {/* ── Left: Conversation List ── */}
      <div className="w-[340px] min-w-[280px] flex-shrink-0 flex flex-col bg-white border-r border-slate-200 h-full">

        {/* Header */}
        <div className="flex items-center justify-between px-4 h-14 border-b border-slate-200 flex-shrink-0">
          <span className="text-base font-semibold text-slate-900">WhatsApp+</span>
          <button className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
            <Search size={16} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1.5 px-4 py-2.5 border-b border-slate-100 flex-shrink-0">
          {['All', 'Action Needed', 'High Priority'].map(tab => {
            const isActive = activeTab === tab;
            const badge = tab === 'Action Needed' ? filteredConvs.filter(c => c.unread).length : null;
            return (
              <button key={tab} onClick={() => setActiveTab(tab)}
                className={cn(
                  'flex items-center gap-1.5 px-3 h-7 rounded-full text-xs font-medium transition-colors whitespace-nowrap',
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                )}>
                {tab}
                {badge > 0 && (
                  <span className={cn(
                    'rounded-full w-4 h-4 flex items-center justify-center text-[10px] font-bold',
                    isActive ? 'bg-white text-blue-600' : 'bg-red-500 text-white'
                  )}>
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto scrollbar-thin">
          {filteredConvs.length === 0 ? (
            <div className="flex items-center justify-center h-24 text-sm text-slate-400">
              No conversations
            </div>
          ) : (
            filteredConvs.map(conv => {
              const isActive = conv.id === activeConvId;
              const displayName = savedContacts[conv.id] || conv.name;
              return (
                <div key={conv.id} onClick={() => setActiveConvId(conv.id)}
                  className={cn(
                    'flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors border-b border-slate-100',
                    isActive ? 'bg-blue-50' : 'hover:bg-slate-50'
                  )}
                  style={{ borderLeft: `3px solid ${conv.borderColor}` }}>
                  <div className={cn('w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0', conv.avatarBg, conv.avatarColor)}>
                    {conv.initials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <span className={cn('text-sm font-medium truncate', conv.unread ? 'text-slate-900' : 'text-slate-700')}>
                        {displayName}
                      </span>
                      <span className="text-xs text-slate-400 flex-shrink-0 ml-2">{conv.time}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-400 truncate">{conv.preview}</span>
                      {conv.unread && (
                        <span className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 ml-2" />
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* ── Right: Chat View ── */}
      {activeConv ? (
        <div className="flex-1 flex flex-col h-full bg-white relative overflow-hidden">

          {/* Chat top bar */}
          <div className="h-14 min-h-[56px] flex items-center justify-between px-5 border-b border-slate-200 bg-white flex-shrink-0">
            <div className="flex items-center gap-3">
              <div className={cn('w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0', activeConv.avatarBg, activeConv.avatarColor)}>
                {activeConv.initials}
              </div>
              <div>
                <div className="text-sm font-semibold text-slate-900">{savedContacts[activeConvId] || activeConv.name}</div>
                <div className="text-xs text-slate-400">{activeConv.subtitle}</div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {/* Simulate Inbound button (demo only) */}
              {AI_DEMO_MESSAGES[activeConvId] && (
                <button onClick={simulateInbound}
                  className={cn(
                    'flex items-center gap-1.5 h-7 px-3 text-xs font-medium rounded-lg transition-colors mr-2',
                    hasSimulated
                      ? 'text-blue-600 border border-blue-200 hover:bg-blue-50'
                      : 'text-white bg-blue-600 hover:bg-blue-700 shadow-md animate-attentionBlink'
                  )}>
                  <Sparkles size={12} />
                  Simulate Inbound
                </button>
              )}
              <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors" title="High Priority">
                <Flag size={15} />
              </button>
              <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
                <MoreVertical size={15} />
              </button>
            </div>
          </div>

          {/* CRM Context Banner */}
          <CrmBanner conv={activeConv} savedContact={savedContacts[activeConvId]} />

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-2 scrollbar-thin">
            {thread.map((msg) => {
              if (msg.type === 'system') {
                return (
                  <div key={msg.id} className="flex justify-center my-1">
                    <span className="text-xs text-slate-400 bg-slate-100 rounded-full px-3 py-1">
                      {msg.text}
                    </span>
                  </div>
                );
              }
              const isOut = msg.dir === 'out';
              const isLatest = !isOut && msg.id === latestInboundId;
              return (
                <div key={msg.id} className={cn('flex', isOut ? 'justify-end' : 'justify-start')}>
                  <div
                    onClick={isLatest ? () => setWhatsappUnread(0) : undefined}
                    className={cn(
                      'max-w-[70%] px-3.5 py-2.5 transition-shadow duration-700',
                      isOut
                        ? 'bg-blue-600 text-white rounded-[16px_16px_4px_16px]'
                        : 'bg-white border border-slate-200 text-slate-900 rounded-[16px_16px_16px_4px]',
                      isLatest && 'animate-slideInRight animate-flashBg shadow-md border-l-[3px] border-l-blue-600 cursor-pointer'
                    )}>
                    <p className="text-sm leading-relaxed">{msg.text}</p>
                    <div className={cn('flex items-center justify-end gap-1 mt-1', isOut ? 'text-blue-200' : 'text-slate-400')}>
                      <span className="text-[10px]">{msg.time}</span>
                      {isOut && <CheckCheck size={11} />}
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* AI Suggestion area */}
          {aiSuggestion === 'loading' && (
            <div className="px-5 py-3 border-t border-slate-100 flex-shrink-0">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-blue-50 border border-blue-100">
                <Sparkles size={14} className="text-blue-500 flex-shrink-0" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3 bg-blue-200 rounded shimmer w-3/4" />
                  <div className="h-3 bg-blue-200 rounded shimmer w-1/2" />
                </div>
                <span className="text-xs text-blue-500 flex-shrink-0">Analyzing...</span>
              </div>
            </div>
          )}

          {aiSuggestion && aiSuggestion !== 'loading' && (
            <div className="px-5 py-3 border-t border-slate-100 flex-shrink-0">
              <AISuggestionCard
                suggestion={aiSuggestion}
                onConfirm={() => handleAIConfirm(aiSuggestion)}
                onDismiss={handleAIDismiss}
              />
            </div>
          )}

          {/* Action Bar */}
          <div className="flex items-center gap-2 px-5 py-3 border-t border-slate-200 bg-white flex-shrink-0">
            {getActions().map((action, i) => {
              const Icon = action.icon;
              return (
                <button key={action.label}
                  onClick={action.onClick}
                  className={cn(
                    'flex items-center gap-1.5 h-8 px-3 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap',
                    action.primary
                      ? 'bg-white border-blue-300 text-blue-600 hover:bg-blue-50'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  )}>
                  <Icon size={13} className={action.primary ? 'text-blue-500' : 'text-slate-400'} />
                  {action.label}
                </button>
              );
            })}
            <div className="ml-auto flex items-center gap-1">
              <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
                <Flag size={14} />
              </button>
              <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
                <MoreVertical size={14} />
              </button>
            </div>
          </div>

          {/* Input area */}
          <div className="flex items-center gap-3 px-4 py-3 border-t border-slate-200 bg-white flex-shrink-0">
            <button className="p-2 text-slate-400 hover:text-slate-600 transition-colors flex-shrink-0">
              <Paperclip size={16} />
            </button>
            <input
              value={inputValue}
              onChange={e => setInputValue(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
              placeholder="Type a message..."
              className="flex-1 h-10 px-4 text-sm bg-slate-50 border border-slate-200 rounded-full text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
            <button onClick={sendMessage}
              className="w-10 h-10 bg-blue-600 hover:bg-blue-700 text-white rounded-full flex items-center justify-center flex-shrink-0 transition-colors">
              <Send size={15} />
            </button>
          </div>

          {/* Save Contact Sheet */}
          {sheetOpen && (
            <SaveContactSheet
              conv={activeConv}
              onSave={handleSaveContact}
              onClose={() => setSheetOpen(false)}
            />
          )}

          {/* Toast */}
          {toast && (
            <Toast message={toast} onDone={() => setToast(null)} />
          )}

        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center bg-slate-50">
          <div className="text-center text-sm text-slate-400">
            <MessageSquarePlus size={32} className="mx-auto mb-3 text-slate-300" />
            Select a conversation to start
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Helper: build AI suggestion from intent hint ── */
function buildSuggestion(intentHint, text, conv, isSaved) {
  if (intentHint === 'confirm' && conv?.dealState === 'open') {
    return {
      intent: 'I-05',
      intentLabel: 'Order Confirmation',
      confidence: 'HIGH',
      messageExcerpt: text,
      highlightWords: ['confirmed', 'order'],
      actionDesc: `Move "${conv.dealName}" to PO Received stage`,
      fields: { dealName: conv.dealName },
    };
  }
  if (intentHint === 'enquiry' && conv?.dealState === 'open') {
    return {
      intent: 'I-02',
      intentLabel: 'New Enquiry',
      confidence: 'HIGH',
      messageExcerpt: text,
      highlightWords: ['chahiye', '200', 'anchor bolts', '6mm'],
      actionDesc: `Create new deal for ${conv.name} · Stage: Inquiry`,
      fields: { dealName: `${conv.name} — Mar 2026`, product: 'Anchor Bolts 6mm', qty: '200' },
    };
  }
  if (intentHint === 'new_unknown' && conv?.isUnknown && !isSaved) {
    return {
      intent: 'I-01',
      intentLabel: 'New Contact',
      confidence: 'HIGH',
      messageExcerpt: text,
      highlightWords: ['GI pipe fittings', '2 inch', '50 pcs'],
      actionDesc: `Save ${conv.name} as new contact`,
      fields: { phone: conv.name, product: 'GI Pipe Fittings', qty: '50 pcs' },
    };
  }
  return null;
}
