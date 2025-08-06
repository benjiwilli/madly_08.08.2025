import React from 'react';
import { Calendar, Users, MapPin, Video, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import Button from '../../../components/ui/Button';

const StatusPill = ({ status }) => {
  const map = {
    scheduled: 'bg-primary/10 text-blue-800',
    planning: 'bg-warning/10 text-yellow-800',
    completed: 'bg-success/10 text-green-800',
    canceled: 'bg-muted text-foreground',
  };
  return <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${map[status] || map.planning}`}>{status}</span>;
};

const EventRow = ({ ev }) => (
  <div className="p-4 border-b border-border hover:bg-muted/50">
    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
      <div className="md:col-span-4">
        <div className="font-medium text-foreground">{ev.title}</div>
        <div className="text-xs text-muted-foreground flex items-center gap-2">
          <Calendar size={14} className="text-gray-400" /> {ev.date}
        </div>
      </div>
      <div className="md:col-span-3 flex items-center gap-2">
        {ev.type === 'Virtual' ? <Video size={14} className="text-purple-500" /> : <MapPin size={14} className="text-gray-400" />}
        <span className="text-sm text-foreground">{ev.location}</span>
      </div>
      <div className="md:col-span-2">
        <StatusPill status={ev.status} />
      </div>
      <div className="md:col-span-1 text-sm text-foreground">{ev.attendees}</div>
      <div className="md:col-span-2 flex items-center justify-end gap-2">
        <Button size="sm" variant="outline" iconName="Eye">Details</Button>
        <Button size="sm" variant="outline" iconName="Send">Invite</Button>
      </div>
    </div>
  </div>
);

const Metric = ({ icon: Icon, label, value, sub, color, bg }) => (
  <div className="bg-white rounded-xl shadow-sm border border-border p-6">
    <div className="flex items-center gap-3">
      <div className={`p-3 rounded-lg ${bg}`}><Icon className={color} size={22} /></div>
      <div>
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-2xl font-bold text-foreground">{value}</p>
        {sub && <p className="text-sm text-muted-foreground">{sub}</p>}
      </div>
    </div>
  </div>
);

const EventManagementHub = () => {
  const events = [
    { id: 'e1', title: 'Annual LP Meeting 2025', date: '2025-03-15', type: 'In-Person', attendees: 180, status: 'scheduled', location: 'New York, NY' },
    { id: 'e2', title: 'Quarterly Portfolio Review', date: '2025-04-22', type: 'Virtual', attendees: 95, status: 'planning', location: 'Zoom' },
    { id: 'e3', title: 'ESG Deep-Dive Briefing', date: '2025-05-08', type: 'Virtual', attendees: 72, status: 'planning', location: 'Teams' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Event Management</h2>
            <p className="text-muted-foreground mt-1">LP event planning and execution support</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" iconName="Calendar">Calendar View</Button>
            <Button iconName="Plus">Create Event</Button>
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Metric icon={Users} label="Total Attendees" value="347" sub="Next 90 days" color="text-primary" bg="bg-primary/5" />
        <Metric icon={CheckCircle} label="Confirmed RSVPs" value="82%" sub="Across events" color="text-success" bg="bg-success/5" />
        <Metric icon={Clock} label="Days to Next Event" value="41" sub="Annual LP Meeting" color="text-warning" bg="bg-orange-50" />
        <Metric icon={AlertCircle} label="Open Tasks" value="12" sub="AV, catering, materials" color="text-primary" bg="bg-purple-50" />
      </div>

      {/* Event List */}
      <div className="bg-white rounded-xl shadow-sm border border-border">
        <div className="p-4 border-b border-border">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 text-xs font-medium text-muted-foreground uppercase">
            <div className="md:col-span-4">Event</div>
            <div className="md:col-span-3">Location</div>
            <div className="md:col-span-2">Status</div>
            <div className="md:col-span-1">Attendees</div>
            <div className="md:col-span-2 text-right">Actions</div>
          </div>
        </div>
        <div>
          {events.map(ev => <EventRow key={ev.id} ev={ev} />)}
        </div>
      </div>

      {/* Placeholder */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-8 text-center">
        <p className="text-sm text-muted-foreground">Future integration: venue sourcing, budget tracking, speaker management, and check-in analytics.</p>
      </div>
    </div>
  );
};

export default EventManagementHub;
