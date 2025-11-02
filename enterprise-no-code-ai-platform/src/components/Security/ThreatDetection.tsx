import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { 
  AlertTriangle, 
  Shield, 
  TrendingUp, 
  TrendingDown,
  Activity,
  Eye,
  Zap,
  Brain,
  Target,
  Clock
} from 'lucide-react';

const ThreatDetection: React.FC = () => {
  const [threats, setThreats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterSeverity, setFilterSeverity] = useState<string>('all');

  useEffect(() => {
    loadThreatData();
  }, []);

  const loadThreatData = async () => {
    try {
      setLoading(true);
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const mockThreats = [
        {
          id: '1',
          type: 'Brute Force Attack',
          severity: 'high',
          description: 'Multiple failed login attempts detected',
          source: '203.0.113.45',
          target: 'User accounts',
          timestamp: new Date(Date.now() - 10 * 60 * 1000),
          status: 'active',
          confidence: 95,
          affectedSystems: ['Authentication Service']
        },
        {
          id: '2',
          type: 'Suspicious Data Access',
          severity: 'medium',
          description: 'Unusual data access pattern detected',
          source: '10.0.0.50',
          target: 'Customer Database',
          timestamp: new Date(Date.now() - 30 * 60 * 1000),
          status: 'investigating',
          confidence: 78,
          affectedSystems: ['Database', 'API Gateway']
        }
      ];

      setThreats(mockThreats);
    } catch (error) {
      console.error('Failed to load threat data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="animate-pulse h-64 bg-gray-200 rounded"></div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Threat Detection</h2>
        <p className="text-gray-600">Monitor and respond to security threats in real-time</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Active Threats</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-600">{threats.filter(t => t.status === 'active').length}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Detection Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">99.8%</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Response Time</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600">2.3s</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Threats</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {threats.map(threat => (
              <div key={threat.id} className="p-4 border rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">{threat.type}</h3>
                    <p className="text-sm text-gray-600">{threat.description}</p>
                  </div>
                  <Badge variant={threat.severity === 'high' ? 'destructive' : 'secondary'}>
                    {threat.severity}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ThreatDetection;