import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Clock, 
  Plus, 
  Play, 
  Pause, 
  Settings, 
  Mail,
  Calendar,
  Zap,
  AlertCircle
} from 'lucide-react';
import { ReportDefinition } from './types';

interface ReportSchedulerProps {
  reports: ReportDefinition[];
  userId: number;
}

const ReportScheduler: React.FC<ReportSchedulerProps> = ({ reports, userId }) => {
  const scheduledReports = [
    {
      id: 1,
      report_name: 'Monthly Sales Report',
      schedule: 'Monthly (1st of month at 9:00 AM)',
      status: 'active',
      recipients: ['manager@company.com', 'sales@company.com'],
      format: 'PDF',
      last_run: '2024-01-01 09:00:00',
      next_run: '2024-02-01 09:00:00'
    },
    {
      id: 2,
      report_name: 'Weekly Customer Metrics',
      schedule: 'Weekly (Monday at 8:00 AM)',
      status: 'active',
      recipients: ['analytics@company.com'],
      format: 'Excel',
      last_run: '2024-01-22 08:00:00',
      next_run: '2024-01-29 08:00:00'
    },
    {
      id: 3,
      report_name: 'Daily Performance Dashboard',
      schedule: 'Daily (Every day at 6:00 AM)',
      status: 'paused',
      recipients: ['operations@company.com'],
      format: 'Email',
      last_run: '2024-01-25 06:00:00',
      next_run: '2024-01-26 06:00:00'
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Report Scheduler</h2>
          <p className="text-gray-600">Automate report generation and delivery</p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          New Schedule
        </Button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Clock className="h-4 w-4 text-blue-500" />
              <div>
                <div className="text-2xl font-bold">{scheduledReports.length}</div>
                <div className="text-sm text-gray-600">Scheduled Reports</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Play className="h-4 w-4 text-green-500" />
              <div>
                <div className="text-2xl font-bold">
                  {scheduledReports.filter(r => r.status === 'active').length}
                </div>
                <div className="text-sm text-gray-600">Active Schedules</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Mail className="h-4 w-4 text-purple-500" />
              <div>
                <div className="text-2xl font-bold">
                  {new Set(scheduledReports.flatMap(r => r.recipients)).size}
                </div>
                <div className="text-sm text-gray-600">Email Recipients</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Zap className="h-4 w-4 text-orange-500" />
              <div>
                <div className="text-2xl font-bold">98%</div>
                <div className="text-sm text-gray-600">Success Rate</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Scheduled Reports List */}
      <Card>
        <CardHeader>
          <CardTitle>Scheduled Reports</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {scheduledReports.map((schedule) => (
              <div key={schedule.id} className="border rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="font-medium">{schedule.report_name}</h3>
                      <Badge 
                        variant={schedule.status === 'active' ? 'default' : 'secondary'}
                        className={schedule.status === 'active' ? 'bg-green-100 text-green-800' : ''}
                      >
                        {schedule.status}
                      </Badge>
                      <Badge variant="outline">{schedule.format}</Badge>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                      <div>
                        <span className="font-medium">Schedule:</span><br />
                        {schedule.schedule}
                      </div>
                      <div>
                        <span className="font-medium">Recipients:</span><br />
                        {schedule.recipients.length} people
                      </div>
                      <div>
                        <span className="font-medium">Last Run:</span><br />
                        {schedule.last_run}
                      </div>
                      <div>
                        <span className="font-medium">Next Run:</span><br />
                        {schedule.next_run}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Button size="sm" variant="outline">
                      <Settings className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="outline">
                      {schedule.status === 'active' ? (
                        <Pause className="h-4 w-4" />
                      ) : (
                        <Play className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Schedule */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Calendar className="h-5 w-5" />
              <span>Quick Schedule</span>
            </CardTitle>
            <CardDescription>Set up common report schedules</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              { name: 'Daily Summary', description: 'Every day at 8:00 AM' },
              { name: 'Weekly Report', description: 'Every Monday at 9:00 AM' },
              { name: 'Monthly Report', description: '1st of each month at 10:00 AM' },
              { name: 'Quarterly Review', description: '1st of quarter at 11:00 AM' }
            ].map((preset, index) => (
              <Button key={index} variant="outline" className="w-full justify-start">
                <Plus className="h-4 w-4 mr-2" />
                <div className="text-left">
                  <div className="font-medium">{preset.name}</div>
                  <div className="text-xs text-gray-600">{preset.description}</div>
                </div>
              </Button>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <AlertCircle className="h-5 w-5" />
              <span>Recent Activity</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { time: '2 hours ago', event: 'Monthly Sales Report sent to 3 recipients', status: 'success' },
                { time: '1 day ago', event: 'Weekly Customer Metrics failed - SMTP error', status: 'error' },
                { time: '2 days ago', event: 'Daily Performance Dashboard paused by user', status: 'info' },
                { time: '3 days ago', event: 'Monthly KPI Report delivered successfully', status: 'success' }
              ].map((activity, index) => (
                <div key={index} className="flex items-start space-x-3 text-sm">
                  <div className={`w-2 h-2 rounded-full mt-2 ${
                    activity.status === 'success' ? 'bg-green-500' :
                    activity.status === 'error' ? 'bg-red-500' : 'bg-blue-500'
                  }`} />
                  <div>
                    <div>{activity.event}</div>
                    <div className="text-gray-600">{activity.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ReportScheduler;