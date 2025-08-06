import React, { useState } from 'react';
import { 
  Calendar, 
  Users,
  Clock,
  MapPin,
  Plus,
  Video,
  Phone,
  CheckCircle
} from 'lucide-react';
import Button from '../../../components/ui/Button';

/**
 * Investor Meetings Component
 * Schedule and manage investor meetings and events
 */

const InvestorMeetings = ({ meetings, investors }) => {
  const [isScheduling, setIsScheduling] = useState(false);

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Investor Meetings</h2>
            <p className="text-muted-foreground mt-1">Schedule and manage LP meetings and events</p>
          </div>
          <div className="flex items-center space-x-3 mt-4 lg:mt-0">
            <Button 
              iconName="Plus"
              onClick={() => setIsScheduling(true)}
            >
              Schedule Meeting
            </Button>
          </div>
        </div>
      </div>

      {/* Upcoming Meetings */}
      <div className="bg-white rounded-xl shadow-sm border border-border">
        <div className="p-6 border-b border-border">
          <h3 className="text-lg font-semibold text-foreground">Upcoming Meetings</h3>
        </div>
        <div className="divide-y divide-gray-200">
          {meetings.map((meeting) => (
            <div key={meeting.id} className="p-6 hover:bg-muted/50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3">
                    <Calendar className="text-primary" size={20} />
                    <div>
                      <h4 className="text-lg font-medium text-foreground">{meeting.title}</h4>
                      <div className="flex items-center space-x-4 mt-1">
                        <span className="text-sm text-muted-foreground">Date: {meeting.date}</span>
                        <span className="text-sm text-muted-foreground">Type: {meeting.type}</span>
                        <span className="text-sm text-muted-foreground">Attendees: {meeting.attendees}</span>
                        <span className="text-sm text-muted-foreground">Location: {meeting.location}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-4">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-blue-800">
                    {meeting.status}
                  </span>

                  <div className="flex items-center space-x-2">
                    <Button size="sm" variant="outline" iconName="Eye">
                      View Details
                    </Button>
                    <Button size="sm" variant="outline" iconName="Edit">
                      Edit
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Meeting Types */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-border p-6 text-center hover:shadow-md transition-shadow cursor-pointer">
          <Calendar className="mx-auto text-primary mb-4" size={32} />
          <h3 className="font-semibold text-foreground mb-2">Annual LP Meeting</h3>
          <p className="text-sm text-muted-foreground mb-4">Comprehensive annual review and strategy discussion</p>
          <Button size="sm" variant="outline" className="w-full">
            Schedule
          </Button>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-border p-6 text-center hover:shadow-md transition-shadow cursor-pointer">
          <Video className="mx-auto text-success mb-4" size={32} />
          <h3 className="font-semibold text-foreground mb-2">Quarterly Update</h3>
          <p className="text-sm text-muted-foreground mb-4">Regular performance and portfolio updates</p>
          <Button size="sm" variant="outline" className="w-full">
            Schedule
          </Button>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-border p-6 text-center hover:shadow-md transition-shadow cursor-pointer">
          <Phone className="mx-auto text-primary mb-4" size={32} />
          <h3 className="font-semibold text-foreground mb-2">One-on-One Call</h3>
          <p className="text-sm text-muted-foreground mb-4">Individual LP relationship building calls</p>
          <Button size="sm" variant="outline" className="w-full">
            Schedule
          </Button>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-border p-6 text-center hover:shadow-md transition-shadow cursor-pointer">
          <Users className="mx-auto text-warning mb-4" size={32} />
          <h3 className="font-semibold text-foreground mb-2">Advisory Board</h3>
          <p className="text-sm text-muted-foreground mb-4">Strategic advisory and governance meetings</p>
          <Button size="sm" variant="outline" className="w-full">
            Schedule
          </Button>
        </div>
      </div>

      {/* Empty State */}
      {meetings.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-border p-12 text-center">
          <Calendar size={48} className="mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">No meetings scheduled</h3>
          <p className="text-muted-foreground mb-6">
            Schedule your first investor meeting to strengthen LP relationships.
          </p>
          <Button 
            iconName="Plus"
            onClick={() => setIsScheduling(true)}
          >
            Schedule First Meeting
          </Button>
        </div>
      )}
    </div>
  );
};

export default InvestorMeetings;
