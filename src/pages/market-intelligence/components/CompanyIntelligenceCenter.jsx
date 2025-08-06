import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/Card';
import { Building2, FileText, Globe2 } from 'lucide-react';

export default function CompanyIntelligenceCenter({ sector }) {
  const sampleCompanies = [
    { name: 'TechCorp AI Solutions', revenue: '$180M', growth: '22%', employees: 650, hq: 'Austin, TX' },
    { name: 'DataNova Systems', revenue: '$95M', growth: '18%', employees: 310, hq: 'Boston, MA' },
    { name: 'CloudMatrix Labs', revenue: '$240M', growth: '27%', employees: 980, hq: 'San Jose, CA' },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Building2 className="h-5 w-5 mr-2 text-foreground" />
          Company Intelligence - {sector}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto border rounded-lg">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Company</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Revenue</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">YoY Growth</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Employees</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">HQ</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {sampleCompanies.map(c => (
                <tr key={c.name} className="hover:bg-muted/50">
                  <td className="px-4 py-3 text-sm font-medium text-foreground">{c.name}</td>
                  <td className="px-4 py-3 text-sm text-foreground">{c.revenue}</td>
                  <td className="px-4 py-3 text-sm text-foreground">{c.growth}</td>
                  <td className="px-4 py-3 text-sm text-foreground">{c.employees.toLocaleString()}</td>
                  <td className="px-4 py-3 text-sm text-foreground">{c.hq}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="p-3 rounded-lg bg-muted/50 text-sm text-foreground flex items-center">
            <FileText className="h-4 w-4 mr-2" />
            Profiles include financials, org, products, leadership, ownership, and filings.
          </div>
          <div className="p-3 rounded-lg bg-primary/5 text-sm text-blue-800 flex items-center">
            <Globe2 className="h-4 w-4 mr-2" />
            Enrichment via websites, job posts, press releases, and third-party data.
          </div>
          <div className="p-3 rounded-lg bg-purple-50 text-sm text-purple-800">
            Pipeline hooks: export shortlists to sourcing and diligence modules.
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
