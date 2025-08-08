import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/Card';
import { CompactTable } from '../../../components/ui';
import { Building2, FileText, Globe2 } from 'lucide-react';

export default function CompanyIntelligenceCenter({ sector }) {
  const sampleCompanies = [
    { name: 'TechCorp AI Solutions', revenue: '$180M', growth: '22%', employees: 650, hq: 'Austin, TX' },
    { name: 'DataNova Systems', revenue: '$95M', growth: '18%', employees: 310, hq: 'Boston, MA' },
    { name: 'CloudMatrix Labs', revenue: '$240M', growth: '27%', employees: 980, hq: 'San Jose, CA' },
  ];

  return (
    <Card className="surface">
      <CardHeader>
        <CardTitle className="flex items-center">
          <Building2 className="h-5 w-5 mr-2 text-foreground" />
          Company Intelligence - {sector}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <CompactTable
          ariaLabel="Company intelligence table"
          caption="Company profiles with revenue, growth, employees, and headquarters"
          columns={[
            { key: 'name', header: 'Company' },
            { key: 'revenue', header: 'Revenue' },
            { key: 'growth', header: 'YoY Growth' },
            { key: 'employees', header: 'Employees', render: (v) => v.toLocaleString() },
            { key: 'hq', header: 'HQ' },
          ]}
          rows={sampleCompanies}
        />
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
