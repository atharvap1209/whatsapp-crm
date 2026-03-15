import React from 'react';
import { Building2, Briefcase, Settings, Clock } from 'lucide-react';

const SCREEN_META = {
  accounts: { icon: Building2, label: 'Accounts', desc: 'Manage your customer accounts and companies.' },
  deals: { icon: Briefcase, label: 'Deals', desc: 'Track your sales pipeline and deal progress.' },
  settings: { icon: Settings, label: 'Settings', desc: 'Configure your CRM workspace and preferences.' },
};

export default function PlaceholderScreen({ screen }) {
  const meta = SCREEN_META[screen] || { icon: Clock, label: screen, desc: 'This module is coming soon.' };
  const Icon = meta.icon;
  return (
    <div className="flex-1 flex flex-col items-center justify-center h-full bg-slate-50 gap-4">
      <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center">
        <Icon size={28} className="text-slate-400" />
      </div>
      <div>
        <div className="text-xl font-semibold text-slate-900 text-center mb-1">{meta.label}</div>
        <div className="text-sm text-slate-400 text-center">{meta.desc}</div>
      </div>
      <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 border border-blue-200 rounded-full text-xs text-blue-600 font-medium">
        <Clock size={12} />
        Coming soon
      </div>
    </div>
  );
}
