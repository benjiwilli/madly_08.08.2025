import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/Card';
import { UserCheck, PhoneCall, BookOpen } from 'lucide-react';

export default function ExpertNetworkIntegrator({ sector }) {
  const experts = [
    { name: 'Dr. Jane Smith', specialty: 'Regulatory & Policy', availability: 'This Week', rating: 4.8 },
    { name: 'Michael Chen', specialty: 'Go-to-Market & Pricing', availability: '2 Weeks', rating: 4.6 },
    { name: 'Ava Patel', specialty: 'Supply Chain & Ops', availability: 'Next Week', rating: 4.7 },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <UserCheck className="h-5 w-5 mr-2 text-teal-600" />
          Expert Network - {sector}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto border rounded-lg">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Expert</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Specialty</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Availability</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Rating</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {experts.map(e => (
                <tr key={e.name} className="hover:bg-muted/50">
                  <td className="px-4 py-3 text-sm font-medium text-foreground">{e.name}</td>
                  <td className="px-4 py-3 text-sm text-foreground">{e.specialty}</td>
                  <td className="px-4 py-3 text-sm text-foreground">{e.availability}</td>
                  <td className="px-4 py-3 text-sm text-foreground">{e.rating.toFixed(1)}</td>
                  <td className="px-4 py-3 text-sm">
                    <button className="inline-flex items-center px-2.5 py-1.5 border rounded-md text-teal-700 border-teal-200 hover:bg-teal-50">
                      <PhoneCall className="h-3.5 w-3.5 mr-1" />
                      Request Call
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 text-sm text-muted-foreground flex items-center">
          <BookOpen className="h-4 w-4 mr-2 text-teal-600" />
          Integrates with preferred expert networks and maintains audit trails of calls and insights.
        </div>
      </CardContent>
    </Card>
  );
}
