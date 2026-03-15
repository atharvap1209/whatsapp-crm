import React from 'react';
import {
  TrendingUp, AlertTriangle, CheckCircle, Zap, ChevronRight,
  Phone, MessageCircle, ArrowRight, Clock, Sparkles
} from 'lucide-react';
import { cn } from './lib/utils';

export default function DashboardScreen({ onNavigate, pendingAIMessages = [] }) {
  const nav = (screen) => { if (onNavigate) onNavigate(screen); };

  /* ── Data ── */
  const statCards = [
    {
      label: 'Total Pipeline',
      value: '₹18.4L',
      sub: '12 open deals',
      icon: TrendingUp,
      iconBg: 'bg-blue-100',
      iconColor: 'text-blue-600',
      delta: '+2 this week',
      deltaColor: 'text-blue-600',
    },
    {
      label: 'Likely to Close',
      value: '₹7.2L',
      sub: 'Negotiation + PO stage',
      icon: CheckCircle,
      iconBg: 'bg-green-100',
      iconColor: 'text-green-600',
      delta: '39% of pipeline',
      deltaColor: 'text-green-600',
    },
    {
      label: 'Stale Deals',
      value: '4',
      sub: 'no activity 7+ days',
      icon: Clock,
      iconBg: 'bg-amber-100',
      iconColor: 'text-amber-600',
      delta: '↑ 1 since last week',
      deltaColor: 'text-amber-600',
    },
    {
      label: 'High Priority',
      value: '3',
      sub: 'need attention today',
      icon: AlertTriangle,
      iconBg: 'bg-red-100',
      iconColor: 'text-red-600',
      delta: 'Action needed',
      deltaColor: 'text-red-600',
    },
  ];

  const stageRows = [
    { name: 'Inquiry', deals: 3, value: '₹2,40,000', pct: 13, color: 'bg-slate-400' },
    { name: 'Quote Sent', deals: 4, value: '₹6,80,000', pct: 37, color: 'bg-blue-500' },
    { name: 'Negotiation', deals: 3, value: '₹5,40,000', pct: 29, color: 'bg-amber-500' },
    { name: 'PO Received', deals: 1, value: '₹1,80,000', pct: 10, color: 'bg-green-500' },
    { name: 'Won this month', deals: 2, value: '₹3,60,000', pct: 20, color: 'bg-green-600' },
  ];

  const teamActivity = [
    { initials: 'AS', bg: 'bg-blue-100', color: 'text-blue-700', name: 'Arvind Shah', action: 'moved Kiran Desai to Negotiation', time: '10m ago' },
    { initials: 'PN', bg: 'bg-purple-100', color: 'text-purple-700', name: 'Priya Nair', action: 'sent a quote to Suresh Joshi · ₹1,20,000', time: '45m ago' },
    { initials: 'AS', bg: 'bg-blue-100', color: 'text-blue-700', name: 'Arvind Shah', action: 'logged a call with Ramesh Mehta · 4m 32s', time: '2h ago' },
    { initials: 'PN', bg: 'bg-purple-100', color: 'text-purple-700', name: 'Priya Nair', action: 'created new contact Vikram Rao', time: '3h ago' },
  ];

  const staleDeals = [
    { initials: 'VR', name: 'Vikram Rao', company: 'Rao Fabricators', value: '₹3,20,000', days: '21 days' },
    { initials: 'SJ', name: 'Suresh Joshi', company: 'Joshi Hardware', value: '₹1,80,000', days: '14 days' },
    { initials: 'PP', name: 'Priya Patel', company: 'Patel Traders', value: '₹2,40,000', days: '10 days' },
    { initials: 'RK', name: 'Rakesh Kumar', company: 'Kumar Steel', value: '₹95,000', days: '8 days' },
  ];

  const priorityThreads = [
    { initials: 'RM', name: 'Ramesh Mehta', msg: 'Bhai, M12 anchor bolts chahiye...', time: '2m ago' },
    { initials: 'KD', name: 'Kiran Desai', msg: 'Follow-up due today — no response yet', time: 'Today' },
    { initials: 'RK', name: 'Rakesh Kumar', msg: 'Waiting for revised quote since last week', time: '7d ago' },
  ];

  const followUps = [
    { initials: 'RM', bg: 'bg-blue-100', color: 'text-blue-700', name: 'Ramesh Mehta', company: 'Mehta Industries', note: 'Confirm M12 bolt order quantity' },
    { initials: 'KD', bg: 'bg-amber-100', color: 'text-amber-700', name: 'Kiran Desai', company: 'Desai Pipes', note: 'Follow up on quote sent 3 days ago' },
    { initials: 'SJ', bg: 'bg-blue-100', color: 'text-blue-700', name: 'Suresh Joshi', company: 'Joshi Hardware', note: 'Check payment status' },
    { initials: 'PP', bg: 'bg-purple-100', color: 'text-purple-700', name: 'Priya Patel', company: 'Patel Traders', note: 'Negotiation — final price decision' },
    { initials: 'RK', bg: 'bg-slate-100', color: 'text-slate-700', name: 'Rakesh Kumar', company: 'Kumar Steel', note: 'Revised quote pending approval' },
  ];

  return (
    <div className="flex flex-col h-full overflow-hidden bg-slate-50">

      {/* Top Bar */}
      <header className="h-14 min-h-[56px] bg-white border-b border-slate-200 flex items-center justify-between px-6 flex-shrink-0">
        <div>
          <span className="text-lg font-semibold text-slate-900">Good morning, Kiran bhai 👋</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-slate-500">Mehta Industrial Supplies</span>
          <span className="text-sm text-slate-400">Sat, 15 Mar 2026</span>
          <button className="h-8 border border-slate-200 rounded-lg px-3 text-sm text-slate-600 hover:bg-slate-50 transition-colors">
            Export Report
          </button>
        </div>
      </header>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden p-6 space-y-5 scrollbar-thin">

        {/* ── Stat Cards ── */}
        <div className="grid grid-cols-4 gap-4">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.label} className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-medium uppercase tracking-wide text-slate-400">{card.label}</span>
                  <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center', card.iconBg)}>
                    <Icon size={15} className={card.iconColor} />
                  </div>
                </div>
                <div className="text-2xl font-semibold text-slate-900 mb-0.5">{card.value}</div>
                <div className="text-xs text-slate-400 mb-2">{card.sub}</div>
                <div className={cn('text-xs font-medium', card.deltaColor)}>{card.delta}</div>
              </div>
            );
          })}
        </div>

        {/* ── AI Pending Messages Widget ── */}
        {pendingAIMessages.length > 0 && (
          <div className="bg-white border border-blue-200 rounded-xl p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full" style={{ animation: 'pulse_dot 1.5s ease-in-out infinite' }} />
                <span className="text-sm font-semibold text-slate-900">AI Suggestions Ready</span>
                <span className="bg-blue-100 text-blue-700 text-xs font-semibold px-2 py-0.5 rounded-full">
                  {pendingAIMessages.length}
                </span>
              </div>
              <button
                onClick={() => nav('whatsapp')}
                className="flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 transition-colors">
                Review all <ArrowRight size={12} />
              </button>
            </div>
            <div className="space-y-2">
              {pendingAIMessages.map(msg => (
                <div key={msg.id}
                  onClick={() => nav('whatsapp')}
                  className="flex items-center gap-3 p-2.5 rounded-lg bg-blue-50 hover:bg-blue-100 cursor-pointer transition-colors group">
                  <div className="w-7 h-7 rounded-full bg-blue-200 flex items-center justify-center flex-shrink-0">
                    <Sparkles size={13} className="text-blue-700" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-slate-800 truncate">{msg.name}</div>
                    <div className="text-xs text-slate-500 truncate italic">"{msg.preview}"</div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-xs text-slate-400">{msg.time}</span>
                    <span className="text-xs font-medium text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity">
                      Review →
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Pipeline by Stage + Team Activity ── */}
        <div className="grid grid-cols-2 gap-4">

          {/* Pipeline by Stage */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-slate-900">Pipeline by Stage</h3>
              <button onClick={() => nav('deals')} className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-0.5 transition-colors">
                View all <ChevronRight size={12} />
              </button>
            </div>
            <div className="space-y-3">
              {stageRows.map((stage, i) => (
                <div key={i} className="group">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-slate-700">{stage.name}</span>
                      <span className="text-xs text-slate-400 bg-slate-100 rounded-full px-1.5 py-0.5">{stage.deals}</span>
                    </div>
                    <span className="text-sm font-medium text-slate-600">{stage.value}</span>
                  </div>
                  <div className="h-1 bg-slate-100 rounded-full overflow-hidden">
                    <div className={cn('h-full rounded-full transition-all', stage.color)}
                      style={{ width: `${stage.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Team Activity */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <h3 className="text-sm font-semibold text-slate-900 mb-4">Team Activity Today</h3>
            <div className="space-y-0">
              {teamActivity.map((item, i) => (
                <div key={i} className={cn(
                  'flex items-start gap-3 py-3',
                  i < teamActivity.length - 1 ? 'border-b border-slate-100' : ''
                )}>
                  <div className={cn('w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0 mt-0.5', item.bg, item.color)}>
                    {item.initials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-700 leading-snug">
                      <span className="font-medium">{item.name}</span>{' '}
                      <span className="text-slate-500">{item.action}</span>
                    </p>
                    <span className="text-xs text-slate-400 mt-0.5 block">{item.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Stale Deals + High Priority Threads ── */}
        <div className="grid grid-cols-2 gap-4">

          {/* Stale Deals */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-slate-900">Stale Deals</h3>
                <span className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-full px-2 py-0.5 font-medium">7+ days inactive</span>
              </div>
            </div>
            <div className="space-y-0">
              {staleDeals.map((deal, i) => (
                <div key={i} className={cn(
                  'flex items-center gap-3 py-2.5 hover:bg-slate-50 -mx-2 px-2 rounded-lg transition-colors',
                  i < staleDeals.length - 1 ? 'border-b border-slate-100' : ''
                )} style={{ borderLeft: '3px solid #EA580C', paddingLeft: '10px' }}>
                  <div className="w-7 h-7 rounded-full bg-slate-100 text-slate-500 text-xs font-semibold flex items-center justify-center flex-shrink-0">
                    {deal.initials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-slate-800">{deal.name}</div>
                    <div className="text-xs text-slate-400">{deal.company}</div>
                  </div>
                  <div className="text-sm font-medium text-slate-700 flex-shrink-0">{deal.value}</div>
                  <span className="text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-full px-2 py-0.5 flex-shrink-0">{deal.days}</span>
                </div>
              ))}
            </div>
            <button className="w-full mt-4 h-8 border border-amber-200 text-amber-700 text-xs font-medium rounded-lg hover:bg-amber-50 transition-colors">
              Send follow-up to all
            </button>
          </div>

          {/* High Priority Threads */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-slate-900">High Priority</h3>
                <span className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-full px-2 py-0.5 font-medium">Needs response</span>
              </div>
            </div>
            <div className="space-y-0">
              {priorityThreads.map((thread, i) => (
                <div key={i} className={cn(
                  'flex items-center gap-3 py-2.5 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer group',
                  i < priorityThreads.length - 1 ? 'border-b border-slate-100' : ''
                )}
                  style={{ borderLeft: '3px solid #EF4444', paddingLeft: '10px' }}
                  onClick={() => nav('whatsapp')}>
                  <div className="w-7 h-7 rounded-full bg-red-100 text-red-700 text-xs font-semibold flex items-center justify-center flex-shrink-0">
                    {thread.initials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-slate-800">{thread.name}</div>
                    <div className="text-xs text-slate-400 truncate">{thread.msg}</div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-xs text-slate-400">{thread.time}</span>
                    <span className="text-xs text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity">Open →</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Today's Follow-ups ── */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-900 mb-4">Today's Follow-ups</h3>
          <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-thin">
            {followUps.map((fu, i) => (
              <div key={i} className="flex-shrink-0 w-52 border border-slate-200 rounded-xl p-4 hover:border-blue-300 hover:shadow-sm transition-all">
                <div className="flex items-center gap-2 mb-3">
                  <div className={cn('w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0', fu.bg, fu.color)}>
                    {fu.initials}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 truncate">{fu.name}</div>
                    <div className="text-xs text-slate-400 truncate">{fu.company}</div>
                  </div>
                </div>
                <p className="text-xs text-slate-500 italic mb-3 leading-relaxed">{fu.note}</p>
                <div className="flex gap-2">
                  <button className="flex-1 h-7 border border-slate-200 rounded-md text-xs text-slate-600 hover:bg-slate-50 flex items-center justify-center gap-1 transition-colors">
                    <Phone size={11} />
                    Call
                  </button>
                  <button onClick={() => nav('whatsapp')} className="flex-1 h-7 border border-blue-200 text-blue-600 rounded-md text-xs hover:bg-blue-50 flex items-center justify-center gap-1 transition-colors">
                    <MessageCircle size={11} />
                    Chat
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
