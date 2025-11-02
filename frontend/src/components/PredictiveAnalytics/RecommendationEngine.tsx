import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Target, 
  Star, 
  TrendingUp,
  Users,
  Search,
  Filter,
  Download,
  RefreshCw,
  ThumbsUp,
  ThumbsDown,
  Heart
} from 'lucide-react';

interface RecommendationEngineProps {}

interface Recommendation {
  id: string;
  userId: string;
  userName: string;
  itemId: string;
  itemName: string;
  itemCategory: string;
  recommendationType: string;
  recommendationScore: number;
  recommendationReason: string;
  contentBasedScore: number;
  collaborativeScore: number;
  hybridScore: number;
  itemMetadata: {
    price: number;
    rating: number;
    tags: string[];
    description: string;
    imageUrl: string;
  };
  userContext: {
    preferences: Record<string, any>;
    history: string[];
    demographics: Record<string, any>;
  };
}

const RecommendationEngine: React.FC<RecommendationEngineProps> = () => {
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [filteredRecommendations, setFilteredRecommendations] = useState<Recommendation[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [userFilter, setUserFilter] = useState('all');
  const [scoreFilter, setScoreFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedRecommendation, setSelectedRecommendation] = useState<Recommendation | null>(null);

  useEffect(() => {
    loadRecommendations();
  }, []);

  useEffect(() => {
    filterRecommendations();
  }, [recommendations, searchTerm, userFilter, scoreFilter]);

  const loadRecommendations = async () => {
    try {
      // Simulate API call to load recommendations
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const mockData: Recommendation[] = [
        {
          id: 'rec_001',
          userId: 'user_123',
          userName: 'Alice Johnson',
          itemId: 'prod_001',
          itemName: 'Wireless Noise-Cancelling Headphones',
          itemCategory: 'Electronics',
          recommendationType: 'product',
          recommendationScore: 0.89,
          recommendationReason: 'Matches your preferences and Highly rated by similar users',
          contentBasedScore: 0.92,
          collaborativeScore: 0.85,
          hybridScore: 0.89,
          itemMetadata: {
            price: 299.99,
            rating: 4.7,
            tags: ['audio', 'wireless', 'premium'],
            description: 'Premium wireless headphones with active noise cancellation',
            imageUrl: '/api/placeholder/200/200'
          },
          userContext: {
            preferences: { categories: ['electronics', 'audio'], price_range: [200, 400] },
            history: ['prod_002', 'prod_003'],
            demographics: { age: 28, location: 'New York' }
          }
        },
        {
          id: 'rec_002',
          userId: 'user_123',
          userName: 'Alice Johnson',
          itemId: 'prod_004',
          itemName: 'Smart Home Security Camera',
          itemCategory: 'Smart Home',
          recommendationType: 'product',
          recommendationScore: 0.76,
          recommendationReason: 'Matches your preferences',
          contentBasedScore: 0.81,
          collaborativeScore: 0.68,
          hybridScore: 0.76,
          itemMetadata: {
            price: 149.99,
            rating: 4.4,
            tags: ['security', 'smart home', 'wifi'],
            description: 'HD security camera with night vision and mobile app',
            imageUrl: '/api/placeholder/200/200'
          },
          userContext: {
            preferences: { categories: ['smart home'], price_range: [100, 200] },
            history: ['prod_001', 'prod_002'],
            demographics: { age: 28, location: 'New York' }
          }
        },
        {
          id: 'rec_003',
          userId: 'user_456',
          userName: 'Bob Smith',
          itemId: 'prod_005',
          itemName: 'Organic Protein Powder',
          itemCategory: 'Health & Fitness',
          recommendationType: 'product',
          recommendationScore: 0.92,
          recommendationReason: 'Highly rated by similar users and Popular in health & fitness',
          contentBasedScore: 0.88,
          collaborativeScore: 0.96,
          hybridScore: 0.92,
          itemMetadata: {
            price: 49.99,
            rating: 4.8,
            tags: ['health', 'protein', 'organic'],
            description: 'Premium organic protein powder for athletes',
            imageUrl: '/api/placeholder/200/200'
          },
          userContext: {
            preferences: { categories: ['health', 'fitness'], price_range: [30, 80] },
            history: ['prod_006', 'prod_007'],
            demographics: { age: 35, location: 'Los Angeles' }
          }
        },
        {
          id: 'rec_004',
          userId: 'user_456',
          userName: 'Bob Smith',
          itemId: 'prod_008',
          itemName: 'Yoga Mat Premium',
          itemCategory: 'Health & Fitness',
          recommendationType: 'product',
          recommendationScore: 0.84,
          recommendationReason: 'Matches your preferences and Highly rated',
          contentBasedScore: 0.86,
          collaborativeScore: 0.81,
          hybridScore: 0.84,
          itemMetadata: {
            price: 79.99,
            rating: 4.6,
            tags: ['yoga', 'fitness', 'premium'],
            description: 'High-quality yoga mat with excellent grip',
            imageUrl: '/api/placeholder/200/200'
          },
          userContext: {
            preferences: { categories: ['fitness'], price_range: [50, 100] },
            history: ['prod_005', 'prod_006'],
            demographics: { age: 35, location: 'Los Angeles' }
          }
        },
        {
          id: 'rec_005',
          userId: 'user_789',
          userName: 'Carol Davis',
          itemId: 'prod_009',
          itemName: 'French Press Coffee Maker',
          itemCategory: 'Kitchen',
          recommendationType: 'product',
          recommendationScore: 0.78,
          recommendationReason: 'Highly rated by similar users',
          contentBasedScore: 0.72,
          collaborativeScore: 0.84,
          hybridScore: 0.78,
          itemMetadata: {
            price: 35.99,
            rating: 4.5,
            tags: ['coffee', 'kitchen', 'brew'],
            description: 'Classic French press for perfect coffee brewing',
            imageUrl: '/api/placeholder/200/200'
          },
          userContext: {
            preferences: { categories: ['kitchen', 'coffee'], price_range: [20, 60] },
            history: ['prod_010', 'prod_011'],
            demographics: { age: 42, location: 'Chicago' }
          }
        }
      ];

      setRecommendations(mockData);
      setSelectedRecommendation(mockData[0]);
    } catch (error) {
      console.error('Failed to load recommendations:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filterRecommendations = () => {
    let filtered = recommendations;

    if (searchTerm) {
      filtered = filtered.filter(rec =>
        rec.itemName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        rec.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        rec.itemCategory.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (userFilter !== 'all') {
      filtered = filtered.filter(rec => rec.userId === userFilter);
    }

    if (scoreFilter !== 'all') {
      const threshold = scoreFilter === 'high' ? 0.8 : scoreFilter === 'medium' ? 0.6 : 0;
      filtered = filtered.filter(rec => rec.recommendationScore >= threshold);
    }

    setFilteredRecommendations(filtered);
  };

  const getUniqueUsers = () => {
    const users = [...new Set(recommendations.map(r => ({ id: r.userId, name: r.userName })))];
    return users;
  };

  const getScoreColor = (score: number) => {
    if (score >= 0.8) return 'text-green-600';
    if (score >= 0.6) return 'text-yellow-600';
    return 'text-red-600';
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const exportData = () => {
    const dataStr = JSON.stringify(filteredRecommendations, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `recommendations_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
  };

  const runNewRecommendations = () => {
    setIsLoading(true);
    loadRecommendations();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const totalRecommendations = recommendations.length;
  const avgScore = recommendations.reduce((sum, r) => sum + r.recommendationScore, 0) / recommendations.length;
  const highScoreCount = recommendations.filter(r => r.recommendationScore >= 0.8).length;
  const uniqueUsers = getUniqueUsers().length;

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Recommendation Engine</h2>
          <p className="text-gray-600 mt-1">Personalized recommendations using collaborative and content-based filtering</p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={exportData}>
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button onClick={runNewRecommendations}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Generate Recommendations
          </Button>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Recommendations</p>
                <p className="text-2xl font-bold text-blue-600">{totalRecommendations}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <Target className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Average Score</p>
                <p className={`text-2xl font-bold ${getScoreColor(avgScore)}`}>
                  {(avgScore * 100).toFixed(1)}%
                </p>
              </div>
              <div className="p-3 bg-purple-100 rounded-full">
                <Star className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">High Score Recs</p>
                <p className="text-2xl font-bold text-green-600">{highScoreCount}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Users Served</p>
                <p className="text-2xl font-bold text-orange-600">{uniqueUsers}</p>
              </div>
              <div className="p-3 bg-orange-100 rounded-full">
                <Users className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center space-x-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search recommendations..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <select
                value={userFilter}
                onChange={(e) => setUserFilter(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 text-sm"
              >
                <option value="all">All Users</option>
                {getUniqueUsers().map(user => (
                  <option key={user.id} value={user.id}>{user.name}</option>
                ))}
              </select>
              <select
                value={scoreFilter}
                onChange={(e) => setScoreFilter(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 text-sm"
              >
                <option value="all">All Scores</option>
                <option value="high">High Score (80%+)</option>
                <option value="medium">Medium Score (60-79%)</option>
                <option value="low">Low Score (<60%)</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recommendations List and Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Active Recommendations</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {filteredRecommendations.map((recommendation) => (
              <div
                key={recommendation.id}
                className="p-4 border border-gray-200 rounded-lg hover:border-gray-300 cursor-pointer transition-colors"
                onClick={() => setSelectedRecommendation(recommendation)}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900">{recommendation.itemName}</h3>
                    <p className="text-sm text-gray-500">{recommendation.itemCategory}</p>
                    <p className="text-xs text-gray-400">For: {recommendation.userName}</p>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center space-x-1 mb-1">
                      <Star className="w-4 h-4 text-yellow-500" />
                      <span className="text-sm font-bold">{recommendation.itemMetadata.rating}</span>
                    </div>
                    <div className="text-sm font-bold text-green-600">
                      {formatCurrency(recommendation.itemMetadata.price)}
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Recommendation Score</span>
                    <span className={`text-sm font-medium ${getScoreColor(recommendation.recommendationScore)}`}>
                      {(recommendation.recommendationScore * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${
                        recommendation.recommendationScore >= 0.8 ? 'bg-green-500' :
                        recommendation.recommendationScore >= 0.6 ? 'bg-yellow-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${recommendation.recommendationScore * 100}%` }}
                    />
                  </div>

                  <p className="text-xs text-gray-600">{recommendation.recommendationReason}</p>

                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <div className="flex space-x-3">
                      <span>Content: {(recommendation.contentBasedScore * 100).toFixed(0)}%</span>
                      <span>Collab: {(recommendation.collaborativeScore * 100).toFixed(0)}%</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1 mt-2">
                    {recommendation.itemMetadata.tags.slice(0, 3).map((tag, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Recommendation Details */}
        <Card>
          <CardHeader>
            <CardTitle>Recommendation Details</CardTitle>
          </CardHeader>
          <CardContent>
            {selectedRecommendation ? (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{selectedRecommendation.itemName}</h3>
                  <p className="text-gray-600">{selectedRecommendation.itemCategory}</p>
                  <p className="text-sm text-gray-500">ID: {selectedRecommendation.itemId}</p>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Item Information</h4>
                  <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Price:</span>
                      <span className="font-bold">{formatCurrency(selectedRecommendation.itemMetadata.price)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Rating:</span>
                      <div className="flex items-center space-x-1">
                        <Star className="w-4 h-4 text-yellow-500" />
                        <span className="font-medium">{selectedRecommendation.itemMetadata.rating}</span>
                      </div>
                    </div>
                    <div>
                      <span className="text-gray-600">Description:</span>
                      <p className="text-sm mt-1">{selectedRecommendation.itemMetadata.description}</p>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Recommendation Analysis</h4>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm text-gray-600">Hybrid Score</span>
                        <span className={`text-lg font-bold ${getScoreColor(selectedRecommendation.recommendationScore)}`}>
                          {(selectedRecommendation.recommendationScore * 100).toFixed(1)}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <div 
                          className={`h-3 rounded-full ${
                            selectedRecommendation.recommendationScore >= 0.8 ? 'bg-green-500' :
                            selectedRecommendation.recommendationScore >= 0.6 ? 'bg-yellow-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${selectedRecommendation.recommendationScore * 100}%` }}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center">
                        <div className={`text-lg font-semibold ${getScoreColor(selectedRecommendation.contentBasedScore)}`}>
                          {(selectedRecommendation.contentBasedScore * 100).toFixed(0)}%
                        </div>
                        <div className="text-sm text-gray-500">Content-Based</div>
                      </div>
                      <div className="text-center">
                        <div className={`text-lg font-semibold ${getScoreColor(selectedRecommendation.collaborativeScore)}`}>
                          {(selectedRecommendation.collaborativeScore * 100).toFixed(0)}%
                        </div>
                        <div className="text-sm text-gray-500">Collaborative</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Recommendation Reason</h4>
                  <p className="text-sm text-gray-700 bg-blue-50 p-3 rounded-lg">
                    {selectedRecommendation.recommendationReason}
                  </p>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-3">User Context</h4>
                  <div className="space-y-3">
                    <div>
                      <span className="text-sm text-gray-600">User:</span>
                      <span className="ml-2 font-medium">{selectedRecommendation.userName}</span>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600">Preferences:</span>
                      <div className="mt-1">
                        {Object.entries(selectedRecommendation.userContext.preferences).map(([key, value]) => (
                          <div key={key} className="text-sm">
                            <span className="text-gray-500 capitalize">{key}:</span>
                            <span className="ml-2">
                              {Array.isArray(value) ? value.join(', ') : value}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600">Demographics:</span>
                      <div className="mt-1 text-sm">
                        {Object.entries(selectedRecommendation.userContext.demographics).map(([key, value]) => (
                          <div key={key}>
                            <span className="text-gray-500 capitalize">{key}:</span>
                            <span className="ml-2">{value}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Tags</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedRecommendation.itemMetadata.tags.map((tag, index) => (
                      <Badge key={index} variant="default">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="flex space-x-2">
                  <Button variant="outline" size="sm">
                    <ThumbsUp className="w-4 h-4 mr-2" />
                    Like
                  </Button>
                  <Button variant="outline" size="sm">
                    <ThumbsDown className="w-4 h-4 mr-2" />
                    Dislike
                  </Button>
                  <Button variant="outline" size="sm">
                    <Heart className="w-4 h-4 mr-2" />
                    Save
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center text-gray-500 py-8">
                <Target className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>Select a recommendation to view detailed analysis</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default RecommendationEngine;