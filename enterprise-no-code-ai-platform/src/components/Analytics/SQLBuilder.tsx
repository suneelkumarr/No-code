import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Database, 
  Plus, 
  Play, 
  Save, 
  Download, 
  Code,
  Table,
  Filter,
  Settings,
  Zap
} from 'lucide-react';

interface SQLBuilderProps {
  onQueryBuild: (sql: string) => void;
}

const SQLBuilder: React.FC<SQLBuilderProps> = ({ onQueryBuild }) => {
  const [builderState, setBuilderState] = useState({
    select: [] as string[],
    from: '',
    joins: [] as string[],
    where: [] as string[],
    groupBy: [] as string[],
    orderBy: [] as string[],
    limit: 100
  });

  const [currentQuery, setCurrentQuery] = useState('');
  const [availableTables, setAvailableTables] = useState([
    'sales', 'customers', 'products', 'orders', 'transactions', 'users', 'campaigns'
  ]);

  const [availableColumns, setAvailableColumns] = useState({
    sales: ['id', 'date', 'amount', 'product_id', 'customer_id', 'quantity'],
    customers: ['id', 'name', 'email', 'created_at', 'segment'],
    products: ['id', 'name', 'category', 'price', 'cost'],
    orders: ['id', 'customer_id', 'date', 'total', 'status'],
    transactions: ['id', 'order_id', 'amount', 'date', 'type'],
    users: ['id', 'username', 'email', 'created_at', 'role'],
    campaigns: ['id', 'name', 'start_date', 'end_date', 'budget']
  });

  const buildQuery = () => {
    let query = 'SELECT ';
    
    if (builderState.select.length > 0) {
      query += builderState.select.join(', ');
    } else {
      query += '*';
    }
    
    query += ` FROM ${builderState.from}`;
    
    if (builderState.joins.length > 0) {
      query += ' ' + builderState.joins.join(' ');
    }
    
    if (builderState.where.length > 0) {
      query += ' WHERE ' + builderState.where.join(' AND ');
    }
    
    if (builderState.groupBy.length > 0) {
      query += ' GROUP BY ' + builderState.groupBy.join(', ');
    }
    
    if (builderState.orderBy.length > 0) {
      query += ' ORDER BY ' + builderState.orderBy.join(', ');
    }
    
    if (builderState.limit > 0) {
      query += ` LIMIT ${builderState.limit}`;
    }

    setCurrentQuery(query);
    onQueryBuild(query);
  };

  const addCondition = (field: string, operator: string, value: string) => {
    const condition = `${field} ${operator} ${value}`;
    setBuilderState(prev => ({
      ...prev,
      where: [...prev.where, condition]
    }));
  };

  const removeCondition = (index: number) => {
    setBuilderState(prev => ({
      ...prev,
      where: prev.where.filter((_, i) => i !== index)
    }));
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">SQL Builder</h2>
        <p className="text-gray-600">Build complex SQL queries with visual interface</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Query Builder */}
        <div className="lg:col-span-2 space-y-6">
          {/* SELECT Statement */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Select className="h-4 w-4" />
                <span>SELECT Fields</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {builderState.select.map((field, index) => (
                  <div key={index} className="flex items-center space-x-2 bg-blue-50 px-2 py-1 rounded">
                    <span className="text-sm">{field}</span>
                    <button 
                      onClick={() => setBuilderState(prev => ({
                        ...prev,
                        select: prev.select.filter((_, i) => i !== index)
                      }))}
                      className="text-red-500 hover:text-red-700"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex space-x-2">
                <Input 
                  placeholder="Add field..." 
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      const value = (e.target as HTMLInputElement).value;
                      if (value) {
                        setBuilderState(prev => ({
                          ...prev,
                          select: [...prev.select, value]
                        }));
                        (e.target as HTMLInputElement).value = '';
                      }
                    }
                  }}
                />
                <Button size="sm">Add</Button>
              </div>
            </CardContent>
          </Card>

          {/* FROM Statement */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Table className="h-4 w-4" />
                <span>FROM Table</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Select 
                value={builderState.from} 
                onValueChange={(value) => setBuilderState(prev => ({ ...prev, from: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select main table" />
                </SelectTrigger>
                <SelectContent>
                  {availableTables.map(table => (
                    <SelectItem key={table} value={table}>{table}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {/* WHERE Conditions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Filter className="h-4 w-4" />
                <span>WHERE Conditions</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {builderState.where.map((condition, index) => (
                <div key={index} className="flex items-center space-x-2 bg-yellow-50 p-2 rounded">
                  <span className="text-sm flex-1">{condition}</span>
                  <button 
                    onClick={() => removeCondition(index)}
                    className="text-red-500 hover:text-red-700"
                  >
                    ×
                  </button>
                </div>
              ))}
              
              <div className="grid grid-cols-3 gap-2">
                <Input placeholder="Field" />
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Operator" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="=">=</SelectItem>
                    <SelectItem value="!=">!=</SelectItem>
                    <SelectItem value=">">&gt;</SelectItem>
                    <SelectItem value="<">&lt;</SelectItem>
                    <SelectItem value="LIKE">LIKE</SelectItem>
                    <SelectItem value="IN">IN</SelectItem>
                  </SelectContent>
                </Select>
                <Input placeholder="Value" />
              </div>
              <Button size="sm" variant="outline">Add Condition</Button>
            </CardContent>
          </Card>

          {/* Generated Query */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Code className="h-4 w-4" />
                <span>Generated SQL</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={currentQuery}
                onChange={(e) => setCurrentQuery(e.target.value)}
                placeholder="Your SQL query will appear here..."
                rows={8}
                className="font-mono text-sm"
              />
              <div className="flex justify-end space-x-2 mt-4">
                <Button variant="outline" onClick={buildQuery}>
                  <Zap className="h-4 w-4 mr-2" />
                  Build Query
                </Button>
                <Button onClick={() => onQueryBuild(currentQuery)}>
                  <Play className="h-4 w-4 mr-2" />
                  Execute
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Available Tables and Columns */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Database className="h-4 w-4" />
                <span>Schema</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {Object.entries(availableColumns).map(([table, columns]) => (
                <div key={table} className="border rounded p-2">
                  <div className="font-medium text-sm mb-2">{table}</div>
                  <div className="space-y-1">
                    {columns.map(col => (
                      <div 
                        key={col} 
                        className="text-xs cursor-pointer hover:bg-gray-100 p-1 rounded"
                        onClick={() => setBuilderState(prev => ({
                          ...prev,
                          select: [...prev.select, `${table}.${col}`]
                        }))}
                      >
                        {col}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button variant="outline" size="sm" className="w-full justify-start">
                <Plus className="h-4 w-4 mr-2" />
                Add JOIN
              </Button>
              <Button variant="outline" size="sm" className="w-full justify-start">
                <Filter className="h-4 w-4 mr-2" />
                Add GROUP BY
              </Button>
              <Button variant="outline" size="sm" className="w-full justify-start">
                <Settings className="h-4 w-4 mr-2" />
                ORDER BY
              </Button>
              <Button variant="outline" size="sm" className="w-full justify-start">
                <Download className="h-4 w-4 mr-2" />
                Export Results
              </Button>
            </CardContent>
          </Card>

          {/* Sample Queries */}
          <Card>
            <CardHeader>
              <CardTitle>Sample Queries</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {[
                'Sales by month',
                'Customer segmentation',
                'Top products',
                'Revenue trends'
              ].map((sample, index) => (
                <Button 
                  key={index}
                  variant="ghost" 
                  size="sm" 
                  className="w-full justify-start text-xs"
                >
                  {sample}
                </Button>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default SQLBuilder;