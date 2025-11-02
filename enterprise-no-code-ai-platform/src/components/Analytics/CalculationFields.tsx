import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Calculator, 
  Plus, 
  Zap, 
  TrendingUp,
  DollarSign,
  Percent,
  Clock,
  Settings
} from 'lucide-react';
import { CalculationField } from './types';

interface CalculationFieldsProps {
  userId: number;
  onCalculationCreate: (field: CalculationField) => void;
}

const CalculationFields: React.FC<CalculationFieldsProps> = ({
  userId,
  onCalculationCreate
}) => {
  const exampleCalculations = [
    {
      name: 'Profit Margin',
      description: 'Calculate profit margin percentage',
      formula: '(revenue - cost) / revenue * 100',
      field_type: 'percentage' as const,
      input_fields: ['revenue', 'cost']
    },
    {
      name: 'Customer Lifetime Value',
      description: 'Calculate CLV based on average order value and frequency',
      formula: 'avg_order_value * order_frequency * customer_lifespan',
      field_type: 'currency' as const,
      input_fields: ['avg_order_value', 'order_frequency', 'customer_lifespan']
    },
    {
      name: 'Growth Rate',
      description: 'Calculate period-over-period growth percentage',
      formula: '(current_value - previous_value) / previous_value * 100',
      field_type: 'percentage' as const,
      input_fields: ['current_value', 'previous_value']
    },
    {
      name: 'ROI',
      description: 'Return on investment calculation',
      formula: '(gain - cost) / cost * 100',
      field_type: 'percentage' as const,
      input_fields: ['gain', 'cost']
    }
  ];

  const calculationTypes = [
    { value: 'numeric', label: 'Number', icon: Calculator, color: 'text-blue-500' },
    { value: 'percentage', label: 'Percentage', icon: Percent, color: 'text-green-500' },
    { value: 'currency', label: 'Currency', icon: DollarSign, color: 'text-yellow-500' },
    { value: 'date', label: 'Date', icon: Clock, color: 'text-purple-500' },
    { value: 'text', label: 'Text', icon: Settings, color: 'text-gray-500' }
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Calculation Fields</h2>
          <p className="text-gray-600">Create custom formulas and calculated metrics</p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          New Calculation
        </Button>
      </div>

      {/* Calculation Examples */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Zap className="h-5 w-5" />
            <span>Popular Calculations</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {exampleCalculations.map((calc, index) => (
              <div 
                key={index} 
                className="p-4 border rounded-lg hover:bg-gray-50 cursor-pointer"
                onClick={() => onCalculationCreate(calc as any)}
              >
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-medium">{calc.name}</h3>
                  <Button size="sm" variant="ghost">
                    <Plus className="h-3 w-3" />
                  </Button>
                </div>
                <p className="text-sm text-gray-600 mb-3">{calc.description}</p>
                <div className="bg-gray-100 rounded p-2 mb-2">
                  <code className="text-xs font-mono">{calc.formula}</code>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-xs bg-gray-200 px-2 py-1 rounded">
                    {calc.field_type}
                  </span>
                  <span className="text-xs text-gray-600">
                    {calc.input_fields.length} fields
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Calculation Builder */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Formula Builder</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium">Calculation Name</label>
              <input 
                type="text" 
                className="w-full mt-1 p-2 border rounded"
                placeholder="e.g., Profit Margin"
              />
            </div>

            <div>
              <label className="text-sm font-medium">Formula</label>
              <textarea 
                className="w-full mt-1 p-2 border rounded font-mono text-sm"
                rows={4}
                placeholder="Enter your formula here..."
              />
              <p className="text-xs text-gray-600 mt-1">
                Use field names as variables. Supported operators: +, -, *, /, ()
              </p>
            </div>

            <div>
              <label className="text-sm font-medium">Output Type</label>
              <div className="grid grid-cols-5 gap-2 mt-2">
                {calculationTypes.map((type) => (
                  <div key={type.value} className="flex flex-col items-center p-2 border rounded cursor-pointer hover:bg-gray-50">
                    <type.icon className={`h-4 w-4 ${type.color} mb-1`} />
                    <span className="text-xs">{type.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium">Input Fields</label>
              <div className="mt-2 space-y-2">
                <div className="flex items-center space-x-2">
                  <input type="text" placeholder="Field name" className="flex-1 p-2 border rounded" />
                  <Button size="sm" variant="outline">Add</Button>
                </div>
              </div>
            </div>

            <Button className="w-full">
              <Calculator className="h-4 w-4 mr-2" />
              Create Calculation
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Preview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-gray-100 rounded-lg p-6 text-center">
              <Calculator className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <h3 className="text-lg font-medium mb-2">Calculation Preview</h3>
              <p className="text-gray-600">Your formula will be evaluated and displayed here</p>
              
              <div className="mt-6 space-y-4">
                <div className="bg-white rounded p-3 text-left">
                  <div className="text-sm text-gray-600">Formula:</div>
                  <div className="font-mono text-sm">No formula defined</div>
                </div>
                
                <div className="bg-white rounded p-3 text-left">
                  <div className="text-sm text-gray-600">Result:</div>
                  <div className="text-2xl font-bold text-gray-400">--</div>
                </div>
              </div>
            </div>

            {/* Formula Functions */}
            <div className="mt-6">
              <h4 className="font-medium mb-3">Available Functions</h4>
              <div className="space-y-2">
                {[
                  'SUM(values) - Sum of values',
                  'AVG(values) - Average of values',
                  'MAX(values) - Maximum value',
                  'MIN(values) - Minimum value',
                  'COUNT(values) - Count of values',
                  'ROUND(value, decimals) - Round to decimal places'
                ].map((func, index) => (
                  <div key={index} className="text-xs bg-gray-50 p-2 rounded font-mono">
                    {func}
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Button variant="outline" className="justify-start h-auto p-4">
              <div className="text-left">
                <TrendingUp className="h-6 w-6 mb-2 text-green-500" />
                <div className="font-medium">Growth Metrics</div>
                <div className="text-xs text-gray-600">YOY, MOM, QOQ growth</div>
              </div>
            </Button>
            
            <Button variant="outline" className="justify-start h-auto p-4">
              <div className="text-left">
                <DollarSign className="h-6 w-6 mb-2 text-yellow-500" />
                <div className="font-medium">Financial Ratios</div>
                <div className="text-xs text-gray-600">ROE, ROA, margins</div>
              </div>
            </Button>
            
            <Button variant="outline" className="justify-start h-auto p-4">
              <div className="text-left">
                <Percent className="h-6 w-6 mb-2 text-blue-500" />
                <div className="font-medium">Conversion Rates</div>
                <div className="text-xs text-gray-600">Funnel analytics</div>
              </div>
            </Button>
            
            <Button variant="outline" className="justify-start h-auto p-4">
              <div className="text-left">
                <Clock className="h-6 w-6 mb-2 text-purple-500" />
                <div className="font-medium">Time Series</div>
                <div className="text-xs text-gray-600">Moving averages</div>
              </div>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CalculationFields;