# Stripe Payment Integration

A comprehensive Stripe payment processing system with subscription management, one-time payments, usage-based billing, fraud detection, and financial reporting.

## Features

### 🔐 Core Payment Features
- **Subscription Management**: Create, modify, and cancel subscriptions with multiple plans
- **One-time Payments**: Process payments for components, templates, and services
- **Payment Methods**: Support for cards, digital wallets, and bank transfers
- **Usage-based Billing**: Metered pricing with usage tracking and forecasting

### 🛡️ Security & Fraud Prevention
- **Fraud Detection**: Real-time transaction monitoring with risk scoring
- **Refund Management**: Process refunds and handle dispute resolutions
- **Security Features**: PCI compliance, encryption, and secure payment processing

### 📊 Analytics & Reporting
- **Financial Analytics**: Revenue tracking, subscription metrics, and customer analytics
- **Usage Dashboard**: Real-time usage monitoring with cost breakdown
- **Billing History**: Complete invoice and payment history management
- **Forecasting**: Predictive analytics for usage and costs

### 💳 Payment Methods Supported
- **Credit/Debit Cards**: Visa, Mastercard, American Express, Discover
- **Digital Wallets**: Apple Pay, Google Pay, Samsung Pay, PayPal
- **Bank Transfers**: ACH Direct Debit, SEPA Direct Debit, Wire Transfer
- **Buy Now Pay Later**: Affirm, Klarna

## Architecture

### Backend Service (`backend/src/services/paymentService.ts`)

The comprehensive payment service handles all Stripe integration:

```typescript
import { PaymentService } from './services/paymentService';

const paymentService = new PaymentService();

// Initialize products and pricing
await paymentService.initializeProducts();

// Create customer
const customerId = await paymentService.createCustomer(
  'customer@example.com',
  'John Doe',
  { userId: 'user_123' }
);

// Create subscription
const subscription = await paymentService.createSubscription(
  customerId,
  'price_1234567890',
  'pm_1234567890'
);

// Process one-time payment
const payment = await paymentService.processOneTimePayment(
  customerId,
  99.00,
  'usd',
  'Premium Template Purchase'
);

// Record usage for metered billing
await paymentService.recordUsage(
  'subscription_id',
  'api_calls',
  1000,
  Math.floor(Date.now() / 1000),
  { userId: 'user_123' }
);
```

### Frontend Components

Complete React component library for payment processing:

#### PaymentDashboard
Main dashboard showing overview, usage, and recent transactions.

```tsx
import { PaymentDashboard } from '@/components/Payments';

function App() {
  return (
    <div>
      <PaymentDashboard />
    </div>
  );
}
```

#### SubscriptionManager
Manage subscription plans, upgrades, and billing preferences.

```tsx
import { SubscriptionManager } from '@/components/Payments';

function SubscriptionPage() {
  return <SubscriptionManager />;
}
```

#### PaymentMethods
Manage payment methods including cards, wallets, and bank accounts.

```tsx
import { PaymentMethods } from '@/components/Payments';

function PaymentMethodsPage() {
  return <PaymentMethods />;
}
```

#### BillingHistory
View invoices, payment history, and download receipts.

```tsx
import { BillingHistory } from '@/components/Payments';

function BillingPage() {
  return <BillingHistory />;
}
```

#### UsageDashboard
Monitor usage metrics and costs with forecasting.

```tsx
import { UsageDashboard } from '@/components/Payments';

function UsagePage() {
  return <UsageDashboard />;
}
```

#### PaymentForm
Handle secure payment processing with Stripe Elements.

```tsx
import { PaymentForm } from '@/components/Payments';

function CheckoutPage() {
  return (
    <PaymentForm 
      amount={99.00}
      description="Premium Subscription"
      onSuccess={(paymentIntentId) => {
        console.log('Payment successful:', paymentIntentId);
      }}
      isSubscription={true}
    />
  );
}
```

#### RefundManager
Process refunds and manage dispute resolutions.

```tsx
import { RefundManager } from '@/components/Payments';

function RefundsPage() {
  return <RefundManager />;
}
```

#### FraudDetection
Monitor fraud attempts and configure security rules.

```tsx
import { FraudDetection } from '@/components/Payments';

function SecurityPage() {
  return <FraudDetection />;
}
```

## Configuration

### Environment Variables

```bash
# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Database Configuration
DATABASE_URL=postgresql://...
```

### Stripe Setup

1. **Create Products and Prices**: The system automatically creates Stripe products and prices on initialization
2. **Configure Webhooks**: Set up webhooks for payment events
3. **Enable Payment Methods**: Configure supported payment methods in Stripe Dashboard
4. **Set up Radar**: Configure fraud detection rules

### Database Schema

The system uses the following main tables:

- `customers` - Customer information
- `subscriptions` - Subscription details
- `payment_methods` - Saved payment methods
- `invoices` - Invoice records
- `usage_records` - Usage tracking for metered billing
- `refunds` - Refund requests and status
- `fraud_alerts` - Fraud detection alerts

## API Endpoints

### Customer Management
```
POST /api/payments/customers         - Create customer
GET  /api/payments/customers/:id     - Get customer details
PUT  /api/payments/customers/:id     - Update customer
```

### Subscriptions
```
POST /api/payments/subscriptions     - Create subscription
GET  /api/payments/subscriptions     - List subscriptions
PUT  /api/payments/subscriptions/:id - Modify subscription
DELETE /api/payments/subscriptions/:id - Cancel subscription
```

### Payments
```
POST /api/payments/intents          - Create payment intent
GET  /api/payments/intents/:id      - Get payment status
POST /api/payments/confirm          - Confirm payment
```

### Usage Tracking
```
POST /api/payments/usage            - Record usage
GET  /api/payments/usage/:id        - Get usage records
GET  /api/payments/usage/forecast   - Usage forecasting
```

### Invoices
```
GET  /api/payments/invoices         - List invoices
GET  /api/payments/invoices/:id     - Get invoice details
POST /api/payments/invoices/:id/pay - Pay invoice
```

### Webhooks
```
POST /api/payments/webhooks         - Stripe webhook handler
```

## Webhook Events

The system handles the following Stripe webhook events:

- `payment_intent.succeeded` - Payment completed
- `payment_intent.payment_failed` - Payment failed
- `customer.subscription.created` - New subscription
- `customer.subscription.updated` - Subscription changed
- `customer.subscription.deleted` - Subscription canceled
- `invoice.payment_succeeded` - Invoice paid
- `invoice.payment_failed` - Invoice payment failed
- `charge.dispute.created` - New dispute
- `charge.refunded` - Payment refunded

## Security Features

### Fraud Detection
- **Real-time Monitoring**: Transactions are screened for fraud patterns
- **Risk Scoring**: Each transaction receives a risk score (0-100)
- **Machine Learning**: ML models detect suspicious patterns
- **Custom Rules**: Configurable fraud detection rules
- **Block Lists**: Automatic blocking of known fraudulent patterns

### PCI Compliance
- **Secure Payment Processing**: All payments processed through Stripe
- **No Card Storage**: Card details never stored on servers
- **Encrypted Communication**: All data transmitted over HTTPS
- **Tokenization**: Sensitive data replaced with tokens

### Access Control
- **API Authentication**: All endpoints require valid API keys
- **Rate Limiting**: Prevent abuse with rate limits
- **Audit Logging**: All payment actions logged for compliance

## Usage Examples

### Setting Up a New Subscription

```typescript
// 1. Create or get customer
const customer = await paymentService.createCustomer(
  'user@example.com',
  'John Doe',
  { userId: 'user_123' }
);

// 2. Create subscription
const subscription = await paymentService.createSubscription(
  customer.id,
  'price_professional_monthly',
  undefined, // Use default payment method
  { 
    trial_period_days: 14,
    metadata: { plan: 'professional' }
  }
);

// 3. Handle subscription events via webhooks
app.post('/webhooks', (req, res) => {
  paymentService.handleWebhook(req.body, req.headers['stripe-signature']);
});
```

### Processing One-time Payment

```typescript
// Create payment intent for template purchase
const payment = await paymentService.processOneTimePayment(
  customerId,
  49.99,
  'usd',
  'Premium Template: Dashboard Kit',
  { 
    template_id: 'template_123',
    user_id: 'user_456'
  }
);

// Client-side: Confirm payment with Stripe
const { error } = await stripe.confirmCardPayment(payment.clientSecret);
if (error) {
  console.error('Payment failed:', error.message);
} else {
  console.log('Payment successful!');
}
```

### Recording Usage for Metered Billing

```typescript
// Record API usage
await paymentService.recordUsage(
  'subscription_id',
  'api_calls',
  1000,
  Math.floor(Date.now() / 1000),
  { 
    user_id: 'user_123',
    endpoint: '/api/analyze'
  }
);
```

## Monitoring & Analytics

### Key Metrics Tracked
- **Revenue Metrics**: Daily, monthly, yearly revenue tracking
- **Subscription Metrics**: Active subscriptions, churn rate, trial conversion
- **Customer Metrics**: New customers, retention rate, lifetime value
- **Payment Metrics**: Success rate, failure rate, dispute rate
- **Usage Metrics**: API calls, storage, users, projects

### Alert System
- **High-value Transactions**: Alerts for transactions above threshold
- **Usage Limits**: Notifications when approaching usage limits
- **Failed Payments**: Alerts for payment failures
- **Fraud Alerts**: Real-time fraud detection notifications

### Reports Available
- **Financial Reports**: Revenue, refunds, disputes
- **Subscription Reports**: Growth, churn, upgrade/downgrade
- **Usage Reports**: Resource utilization, cost analysis
- **Security Reports**: Fraud attempts, blocked transactions

## Deployment

### Backend Setup
```bash
# Install dependencies
npm install stripe @types/stripe

# Set environment variables
export STRIPE_SECRET_KEY=sk_live_...
export STRIPE_WEBHOOK_SECRET=whsec_...

# Run database migrations
npm run migrate

# Start service
npm start
```

### Frontend Setup
```bash
# Install dependencies
npm install @stripe/stripe-js @stripe/react-stripe-js

# Configure Stripe
const stripe = loadStripe(process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY);

# Start development server
npm start
```

### Production Considerations
- **HTTPS Required**: All payment processing must use HTTPS
- **Webhook Security**: Verify webhook signatures
- **Error Handling**: Implement comprehensive error handling
- **Logging**: Monitor payment events and errors
- **Backup**: Regular database backups for financial data

## Support & Documentation

### Getting Help
- [Stripe Documentation](https://stripe.com/docs)
- [Stripe API Reference](https://stripe.com/docs/api)
- [Stripe Webhooks Guide](https://stripe.com/docs/webhooks)

### Common Issues
1. **Webhook Verification Failures**: Check webhook secret and signature
2. **Payment Method Errors**: Verify payment method is properly saved
3. **Subscription Activation**: Ensure customer has valid payment method
4. **Usage Tracking**: Verify subscription item IDs for usage records

### Testing
- Use Stripe test cards for development
- Test webhook events in Stripe CLI
- Verify error handling for failed payments
- Test subscription edge cases (trials, cancellations)

## License

This payment integration system is part of the enterprise no-code AI platform and follows the same licensing terms.