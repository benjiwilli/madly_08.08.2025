import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/Card';
import { CompactTable } from '../../../components/ui';
import { UserCheck, PhoneCall, BookOpen } from 'lucide-react';

export default function ExpertNetworkIntegrator({ sector }) {
  const experts = [
    { name: 'Dr. Jane Smith', specialty: 'Regulatory & Policy', availability: 'This Week', rating: 4.8 },
    { name: 'Michael Chen', specialty: 'Go-to-Market & Pricing', availability: '2 Weeks', rating: 4.6 },
    { name: 'Ava Patel', specialty: 'Supply Chain & Ops', availability: 'Next Week', rating: 4.7 },
  ];

  return (
    <Card className="surface">
      <CardHeader>
        <CardTitle className="flex items-center">
          <UserCheck className="h-5 w-5 mr-2 text-teal-600" />
          Expert Network - {sector}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <CompactTable
          ariaLabel="Expert network table"
          caption="Domain experts with specialties, availability, and actions"
          columns={[
            { key: 'name', header: 'Expert' },
            { key: 'specialty', header: 'Specialty' },
            { key: 'availability', header: 'Availability' },
            { key: 'rating', header: 'Rating', render: (v) => Number(v).toFixed(1) },
            { key: 'action', header: 'Action', render: (_v, row) => (
              <button className="inline-flex items-center px-2.5 py-1.5 border rounded-md text-teal-700 border-teal-200 hover:bg-teal-50" aria-label={`Request call with ${row.name}`}>
                <PhoneCall className="h-3.5 w-3.5 mr-1" />
                Request Call
              </button>
            ) },
          ]}
          rows={experts}
        />
        <div className="mt-4 text-sm text-muted-foreground flex items-center">
          <BookOpen className="h-4 w-4 mr-2 text-teal-600" />
          Integrates with preferred expert networks and maintains audit trails of calls and insights.
        </div>
      </CardContent>
    </Card>
  );
}
