import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { 
  Target, 
  Users,
  TrendingUp,
  Shield,
  Zap,
  Building,
  Globe,
  Star
} from 'lucide-react';

export default function CompetitiveLandscape({ sector = 'Technology' }) {
  const [competitiveData] = useState({
    marketLeaders: [
      {
        name: 'TechGiant Corp',
        marketShare: 0.35,
        strength: 'high',
        position: 'Market Leader',
        keyAdvantages: ['Scale', 'Technology', 'Brand'],
        dealActivity: 'Active',
        threat: 'high'
      },
      {
        name: 'Innovation Labs',
        marketShare: 0.22,
        strength: 'high',
        position: 'Strong Challenger',
        keyAdvantages: ['R&D', 'Agility', 'Partnerships'],
        dealActivity: 'Very Active',
        threat: 'medium'
      },
      {
        name: 'Digital Solutions Inc',
        marketShare: 0.18,
        strength: 'medium',
        position: 'Established Player',
        keyAdvantages: ['Customer Base', 'Geographic Reach'],
        dealActivity: 'Moderate',
        threat: 'medium'
      }
    ],
    emergingCompetitors: [
      {
        name: 'AI Startup Alpha',
        fundingRaised: 150000000,
        growth: 2.4,
        disruptionPotential: 'high',
        keyTechnology: 'Artificial Intelligence'
      },
      {
        name: 'CloudNext Solutions',
        fundingRaised: 89000000,
        growth: 1.8,
        disruptionPotential: 'medium',
        keyTechnology: 'Cloud Infrastructure'
      }
    ],
    competitiveThreats: [
      {
        threat: 'New Technology Platforms',
        impact: 'high',
        probability: 'medium',
        timeframe: '12-24 months'
      },
      {
        threat: 'Large Tech Expansion',
        impact: 'high',
        probability: 'high',
        timeframe: '6-12 months'
      },
      {
        threat: 'Regulatory Changes',
        impact: 'medium',
        probability: 'medium',
        timeframe: '18-36 months'
      }
    ]
  });

  const getStrengthColor = (strength) => {
    switch (strength) {
      case 'high':
        return 'text-green-600 bg-green-50';
      case 'medium':
        return 'text-yellow-600 bg-yellow-50';
      case 'low':
        return 'text-red-600 bg-red-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const getThreatColor = (threat) => {
    switch (threat) {
      case 'high':
        return 'text-red-600 bg-red-50';
      case 'medium':
        return 'text-yellow-600 bg-yellow-50';
      case 'low':
        return 'text-green-600 bg-green-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const getActivityIcon = (activity) => {
    switch (activity) {
      case 'Very Active':
        return <Zap className="h-4 w-4 text-red-600" />;
      case 'Active':
        return <TrendingUp className="h-4 w-4 text-orange-600" />;
      case 'Moderate':
        return <Shield className="h-4 w-4 text-blue-600" />;
      default:
        return <Building className="h-4 w-4 text-gray-600" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Market Leaders */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Target className="h-5 w-5 mr-2" />
            Market Leaders & Competitive Position
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {competitiveData.marketLeaders.map((competitor, index) => (
              <div key={index} className="border rounded-lg p-4 hover:bg-gray-50">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="font-medium text-gray-900 flex items-center">
                      <Building className="h-4 w-4 mr-2 text-blue-600" />
                      {competitor.name}
                    </h4>
                    <p className="text-sm text-gray-600">{competitor.position}</p>
                  </div>
                  <div className="flex space-x-2">
                    <Badge className={getStrengthColor(competitor.strength)}>
                      {competitor.strength} strength
                    </Badge>
                    <Badge className={getThreatColor(competitor.threat)}>
                      {competitor.threat} threat
                    </Badge>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">Market Share:</span>
                    <div className="font-medium">
                      {(competitor.marketShare * 100).toFixed(0)}%
                    </div>
                  </div>
                  <div>
                    <span className="text-gray-500">Deal Activity:</span>
                    <div className="flex items-center font-medium">
                      {getActivityIcon(competitor.dealActivity)}
                      <span className="ml-1">{competitor.dealActivity}</span>
                    </div>
                  </div>
                  <div>
                    <span className="text-gray-500">Key Advantages:</span>
                    <div className="flex space-x-1 mt-1">
                      {competitor.keyAdvantages.map((advantage, i) => (
                        <Badge key={i} variant="outline" className="text-xs">
                          {advantage}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Emerging Competitors */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Star className="h-5 w-5 mr-2" />
            Emerging Competitors & Disruptors
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {competitiveData.emergingCompetitors.map((competitor, index) => (
              <div key={index} className="border rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <h4 className="font-medium text-gray-900">{competitor.name}</h4>
                  <Badge className={getStrengthColor(competitor.disruptionPotential)}>
                    {competitor.disruptionPotential} disruption
                  </Badge>
                </div>
                
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Funding Raised:</span>
                    <span className="font-medium">
                      ${(competitor.fundingRaised / 1000000).toFixed(0)}M
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Growth Rate:</span>
                    <span className="font-medium text-green-600">
                      {competitor.growth}x
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Key Technology:</span>
                    <Badge variant="outline">{competitor.keyTechnology}</Badge>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Competitive Threats */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Shield className="h-5 w-5 mr-2" />
            Competitive Threats & Market Risks
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {competitiveData.competitiveThreats.map((threat, index) => (
              <div key={index} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className={`p-1 rounded-full ${
                  threat.impact === 'high' ? 'bg-red-100' : 
                  threat.impact === 'medium' ? 'bg-yellow-100' : 'bg-green-100'
                }`}>
                  <Shield className={`h-4 w-4 ${
                    threat.impact === 'high' ? 'text-red-600' : 
                    threat.impact === 'medium' ? 'text-yellow-600' : 'text-green-600'
                  }`} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium text-gray-900">{threat.threat}</h4>
                    <div className="flex space-x-2">
                      <Badge className={getThreatColor(threat.impact)}>
                        {threat.impact} impact
                      </Badge>
                      <Badge variant="outline">{threat.probability} probability</Badge>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">
                    Expected timeframe: {threat.timeframe}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Market Opportunity Map */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Globe className="h-5 w-5 mr-2" />
            Competitive Opportunity Analysis
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-900 mb-3">Market Gaps</h4>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span>SME market segment underserved</span>
                </li>
                <li className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                  <span>Integration capabilities lacking</span>
                </li>
                <li className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span>Mobile-first solutions needed</span>
                </li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-medium text-gray-900 mb-3">Strategic Recommendations</h4>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center space-x-2">
                  <Users className="h-4 w-4 text-blue-600" />
                  <span>Focus on niche specialization</span>
                </li>
                <li className="flex items-center space-x-2">
                  <TrendingUp className="h-4 w-4 text-green-600" />
                  <span>Accelerate technology development</span>
                </li>
                <li className="flex items-center space-x-2">
                  <Globe className="h-4 w-4 text-purple-600" />
                  <span>Consider strategic partnerships</span>
                </li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
