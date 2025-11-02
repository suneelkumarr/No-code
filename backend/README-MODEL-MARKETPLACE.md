# AI Model Marketplace Backend

A comprehensive backend system for managing and distributing AI models through a marketplace platform. This system provides model catalog management, search and filtering, rating/review system, usage tracking, billing integration, and intelligent recommendations.

## 🚀 Features

### Core Functionality
- **Model Catalog Management**: Comprehensive model metadata storage and management
- **Advanced Search & Filtering**: Multi-criteria search with sorting and pagination
- **Rating & Review System**: User reviews with verification and voting
- **Usage Tracking**: Detailed usage analytics and billing tracking
- **Recommendation Engine**: AI-powered recommendations based on user behavior
- **Performance Metrics**: Benchmark scores and performance tracking
- **Pricing Management**: Flexible pricing models with subscription tiers

### Technical Features
- **RESTful API**: Express.js-based API with comprehensive endpoints
- **PostgreSQL Database**: Robust schema with optimized indexes
- **TypeScript**: Full type safety and modern development practices
- **Authentication**: JWT-based authentication middleware
- **Rate Limiting**: Built-in rate limiting for API protection
- **Error Handling**: Comprehensive error handling and logging
- **Data Validation**: Input validation and sanitization

## 📁 Project Structure

```
backend/
├── src/
│   ├── routes/
│   │   └── modelMarketplace.ts          # API routes for model marketplace
│   ├── services/
│   │   └── modelMarketplaceService.ts   # Core marketplace service
│   ├── utils/
│   │   ├── databaseSeeder.ts            # Database seeding utilities
│   │   └── logger.ts                    # Logging utility
│   ├── middleware/
│   │   ├── auth.ts                      # Authentication middleware
│   │   └── errorHandler.ts              # Error handling middleware
│   └── index.ts                         # Main application entry point
├── database/
│   └── migration.sql                    # Database schema and initial data
└── package.json                         # Dependencies and scripts
```

## 🗄️ Database Schema

### Main Tables

#### ai_model_marketplace_models
- **Primary table** storing all AI model information
- Includes metadata, capabilities, pricing references, performance links
- Supports verification status, featured flags, and trending scores

#### ai_model_marketplace_pricing
- **Pricing information** for each model
- Supports free, freemium, and paid models
- Includes subscription tiers and discount information

#### ai_model_marketplace_performance
- **Performance metrics** and benchmark scores
- Accuracy, precision, recall, F1 scores
- Response times, throughput, and availability metrics

#### ai_model_marketplace_reviews
- **User reviews and ratings** (1-5 stars)
- Pros/cons lists, helpful voting system
- Review verification and response system

#### ai_model_marketplace_usage
- **Usage tracking** for billing and analytics
- Token usage, costs, success/failure tracking
- Session and request-level analytics

#### ai_model_marketplace_recommendations
- **AI-powered recommendations** for users
- Scoring and confidence metrics
- Click and usage feedback tracking

### Additional Tables
- `ai_model_marketplace_versions` - Model version management
- `ai_model_marketplace_favorites` - User favorites
- `ai_model_marketplace_comparisons` - Model comparison tools
- `ai_model_marketplace_usage_analytics` - Aggregated analytics
- `ai_model_marketplace_billing` - Billing and invoicing
- `ai_model_marketplace_categories` - Model categories

## 🔧 API Endpoints

### Model Discovery
```
GET /api/models                    # Get models with filtering
GET /api/models/featured           # Get featured models
GET /api/models/popular            # Get popular models
GET /api/models/recent             # Get recent models
GET /api/models/categories         # Get model categories
GET /api/models/providers          # Get all providers
GET /api/models/search/suggestions # Get search suggestions
```

### Model Details
```
GET /api/models/:id                # Get specific model
GET /api/models/:id/reviews        # Get model reviews
GET /api/models/:id/compatibility  # Check compatibility
```

### User Interactions
```
POST /api/models/:id/reviews       # Submit review
POST /api/models/:id/usage         # Track usage
GET /api/models/recommendations    # Get recommendations
```

### Administration
```
POST /api/models                   # Create new model
POST /api/models/seed              # Seed predefined models
```

### Analytics
```
GET /api/models/stats/overview     # Marketplace statistics
```

## 🤖 Pre-defined Models

The system comes with 15+ pre-trained AI models across multiple categories:

### Text Generation & NLP
- **GPT-4** (OpenAI) - Advanced language model
- **GPT-3.5-turbo** (OpenAI) - Fast and efficient
- **Claude-3 Opus** (Anthropic) - Complex reasoning
- **Claude-3 Sonnet** (Anthropic) - Balanced performance
- **Llama 2 70B** (Meta) - Open-source model
- **BERT-base-uncased** (Google) - NLP classification

### Image Generation
- **DALL-E 3** (OpenAI) - Advanced image generation
- **Stable Diffusion XL** (Stability AI) - Open-source alternative

### Computer Vision
- **ResNet-50** (Microsoft) - Image classification
- **YOLOv8** (Ultralytics) - Real-time object detection

### Audio & Speech
- **Whisper large-v2** (OpenAI) - Multilingual speech recognition

### Code Generation
- **CodeLlama 34B** (Meta) - Programming-focused model

### Translation & Embeddings
- **text-embedding-ada-002** (OpenAI) - Semantic embeddings
- **mBART-large-50** (Facebook) - Multilingual translation

## 💰 Pricing Models

### Supported Pricing Types
- **Free** - No cost for usage
- **Freemium** - Free tier with paid upgrades
- **Paid** - Direct payment per usage

### Cost Units
- **per_token** - Token-based billing (GPT models)
- **per_request** - Per API call (DALL-E)
- **per_minute** - Time-based (Whisper)
- **per_month** - Subscription model

### Subscription Tiers
- Free tier with usage limits
- Pro tier with increased limits
- Enterprise tier with custom features

## 📊 Performance Metrics

### Standard Metrics
- **Accuracy** - Model accuracy score (0-1)
- **Precision** - Precision score (0-1)
- **Recall** - Recall score (0-1)
- **F1 Score** - F1 score (0-1)
- **Response Time** - Average response time (ms)
- **Throughput** - Requests per second
- **Success Rate** - Success percentage

### Benchmarks
Each model includes benchmark scores from industry-standard tests:
- **MMLU** - Language understanding
- **HumanEval** - Code generation
- **COCO** - Object detection
- **ImageNet** - Image classification
- **Common Voice** - Speech recognition

## 🔍 Search & Filtering

### Search Capabilities
- **Text Search** - Name, description, tags
- **Category Filtering** - NLP, Computer Vision, Audio, etc.
- **Provider Filtering** - OpenAI, Anthropic, Meta, etc.
- **Model Type** - Text generation, image generation, etc.
- **License** - Open source vs proprietary

### Advanced Filters
- **Price Range** - Filter by cost
- **Performance** - Minimum accuracy threshold
- **Verification** - Verified provider models
- **Open Source** - Open source models only
- **Free Models** - Free tier available
- **Featured** - Featured/popular models

### Sorting Options
- **Name** - Alphabetical
- **Rating** - User ratings
- **Downloads** - Popularity
- **Recent** - Latest releases
- **Price** - Cost-based
- **Performance** - Accuracy scores

## 🎯 Recommendation Engine

### Recommendation Types
- **Usage-based** - Based on user history
- **Category-based** - Similar category models
- **Popular** - Trending models for new users
- **Collaborative** - Similar user preferences

### Factors Considered
- User usage history
- Model category preferences
- Provider preferences
- Price sensitivity
- Performance requirements

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- npm or yarn

### Installation

1. **Install Dependencies**
```bash
npm install
```

2. **Setup Database**
```bash
# Create PostgreSQL database
createdb ai_platform

# Run migrations
npm run migrate
```

3. **Seed Database**
```bash
# Run seeding script
npm run seed
```

4. **Start Development Server**
```bash
npm run dev
```

### Environment Variables

```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=ai_platform
DB_USER=postgres
DB_PASSWORD=password

# Application
PORT=8000
NODE_ENV=development
JWT_SECRET=your-jwt-secret
FRONTEND_URL=http://localhost:3000

# External APIs
OPENAI_API_KEY=your-openai-key
ANTHROPIC_API_KEY=your-anthropic-key
HUGGINGFACE_API_KEY=your-huggingface-key
```

### API Usage Examples

#### Get Models with Filtering
```javascript
GET /api/models?category=NLP&provider=openai&free=true&limit=10
```

#### Search Models
```javascript
GET /api/models?search=text generation&sortBy=rating&sortOrder=desc
```

#### Get Model Details
```javascript
GET /api/models/{model-id}
```

#### Submit Review
```javascript
POST /api/models/{model-id}/reviews
{
  "rating": 5,
  "title": "Excellent model",
  "content": "Great performance...",
  "pros": ["Fast", "Accurate"],
  "cons": ["Expensive"]
}
```

## 🔒 Security Features

### Authentication
- JWT token-based authentication
- Role-based access control
- API key management for providers

### Rate Limiting
- Configurable rate limits per endpoint
- User-based and IP-based limiting
- Burst protection

### Data Validation
- Input sanitization
- SQL injection prevention
- XSS protection
- CSRF protection

## 📈 Analytics & Monitoring

### Usage Analytics
- Request tracking
- Cost monitoring
- Performance metrics
- User behavior analysis

### Business Intelligence
- Revenue tracking
- Model popularity trends
- Provider performance
- User engagement metrics

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm run test:coverage

# Run linting
npm run lint
```

## 🚢 Deployment

### Docker Deployment
```bash
# Build image
docker build -t ai-marketplace-backend .

# Run container
docker run -p 8000:8000 ai-marketplace-backend
```

### Production Deployment
```bash
# Build for production
npm run build

# Start production server
npm start
```

## 📝 API Documentation

### Response Format
All API responses follow a consistent format:

```json
{
  "success": true,
  "data": { /* response data */ },
  "pagination": { /* pagination info */ },
  "message": "Optional success message"
}
```

### Error Response
```json
{
  "success": false,
  "error": "Error type",
  "message": "Human-readable error message",
  "details": { /* additional error details */ }
}
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- OpenAI for GPT models
- Anthropic for Claude models
- Meta for LLaMA models
- Hugging Face for model hosting and APIs
- The open-source AI community

## 📞 Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation wiki

---

**AI Model Marketplace Backend** - Empowering the future of AI model distribution and access.