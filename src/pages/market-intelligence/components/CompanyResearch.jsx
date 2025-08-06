import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';
import { 
  Search, 
  Building,
  Users,
  BarChart3,
  Eye,
  Bookmark,
  Filter,
  Download
} from 'lucide-react';

export default function CompanyResearch({ sector = 'Technology' }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [companies] = useState([
    {
      id: 1,
      name: 'TechCorp Solutions',
      sector: 'Technology',
      subsector: 'Software',
      revenue: 250000000,
      ebitda: 50000000,
      employees: 1200,
      geography: 'North America',
      founded: 2015,
      description: 'Leading enterprise software solutions provider',
      keyMetrics: {
        growthRate: 0.25,
        ebitdaMargin: 0.20,
        marketShare: 0.08
      }
    },
    {
      id: 2,
      name: 'HealthTech Innovations',
      sector: 'Healthcare',
      subsector: 'Medical Devices',
      revenue: 180000000,
      ebitda: 32000000,
      employees: 850,
      geography: 'Europe',
      founded: 2012,
      description: 'Innovative medical device manufacturer',
      keyMetrics: {
        growthRate: 0.18,
        ebitdaMargin: 0.18,
        marketShare: 0.12
      }
    }
  ]);

  const filteredCompanies = companies.filter(company =>
    company.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    company.subsector.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-4">
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  type="text"
                  placeholder="Search companies..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-border rounded-md focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
            <Button variant="outline">
              <Filter className="h-4 w-4 mr-2" />
              Filters
            </Button>
            <Button variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredCompanies.map((company) => (
          <Card key={company.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center">
                  <Building className="h-5 w-5 mr-2 text-primary" />
                  {company.name}
                </div>
                <div className="flex space-x-2">
                  <button className="text-primary hover:text-blue-900">
                    <Eye className="h-4 w-4" />
                  </button>
                  <button className="text-gray-400 hover:text-yellow-500">
                    <Bookmark className="h-4 w-4" />
                  </button>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <Badge variant="outline">{company.subsector}</Badge>
                  <span className="text-sm text-muted-foreground">Est. {company.founded}</span>
                </div>

                <p className="text-sm text-muted-foreground">{company.description}</p>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Revenue:</span>
                    <div className="font-medium">${(company.revenue / 1000000).toFixed(0)}M</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">EBITDA:</span>
                    <div className="font-medium">${(company.ebitda / 1000000).toFixed(0)}M</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Employees:</span>
                    <div className="font-medium">{company.employees.toLocaleString()}</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Growth Rate:</span>
                    <div className="font-medium text-success">
                      +{(company.keyMetrics.growthRate * 100).toFixed(0)}%
                    </div>
                  </div>
                </div>

                <div className="flex justify-between pt-4 border-t">
                  <Button variant="outline" size="sm">
                    <BarChart3 className="h-4 w-4 mr-2" />
                    Compare
                  </Button>
                  <Button variant="outline" size="sm">
                    <Users className="h-4 w-4 mr-2" />
                    Contact
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
