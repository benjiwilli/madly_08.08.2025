import React from 'react';
import { Users, Shield, Bell, Globe, Settings } from 'lucide-react';
import Button from '../../../components/ui/Button';

const AdvancedLPPortal = ({ investors = [] }) => {
  const total = investors.length;
  const active = investors.filter(i => i.status === 'active').length;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Investor Self-Service Portal</h2>
            <p className="text-muted-foreground mt-1">Real-time access, personalized content, and secure document center</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" iconName="Globe">Preview LP View</Button>
            <Button iconName="Settings">Portal Settings</Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-primary/5"><Users className="text-primary" size={22} /></div>
            <div>
              <p className="text-sm text-muted-foreground">Total LPs</p>
              <p className="text-2xl font-bold">{total}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-success/5"><Shield className="text-success" size={22} /></div>
            <div>
              <p className="text-sm text-muted-foreground">Active</p>
              <p className="text-2xl font-bold">{active}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-purple-50"><Bell className="text-primary" size={22} /></div>
            <div>
              <p className="text-sm text-muted-foreground">Unread Notifications</p>
              <p className="text-2xl font-bold">12</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-orange-50"><Globe className="text-warning" size={22} /></div>
            <div>
              <p className="text-sm text-muted-foreground">Jurisdictions</p>
              <p className="text-2xl font-bold">6</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Personalized Content Streams</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {['Performance Updates', 'ESG Insights', 'Capital Activity'].map((t, i) => (
            <div key={i} className="p-4 border border-border rounded-lg hover:border-primary transition-colors">
              <h4 className="font-medium text-foreground mb-1">{t}</h4>
              <p className="text-sm text-muted-foreground mb-3">Customized by LP preferences and holdings</p>
              <Button size="sm" variant="outline" className="w-full">Configure</Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdvancedLPPortal;
