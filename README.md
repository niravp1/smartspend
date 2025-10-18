# Budget App - Plaid Real-Time Transaction Integration

This application demonstrates how to integrate Plaid for real-time transaction updates into a NestJS backend with PostgreSQL database. The system automatically syncs new transactions, handles transaction modifications, and removes deleted transactions through Plaid webhooks.

## 🏗️ Architecture Overview

### Real-Time Transaction Flow

```mermaid
graph TD
    A[User's Bank Account] --> B[Plaid API]
    B --> C[Plaid Webhooks]
    C --> D[Our Webhook Endpoint]
    D --> E[Database Update]
    E --> F[Real-time Transaction Sync]
    
    G[User Connects Bank] --> H[Store Access Token]
    H --> I[Plaid Item Entity]
    I --> J[Webhook Processing]
```

### Key Components

1. **Plaid Integration Service** (`/backend/src/plaid/`)
   - `PlaidService`: Handles Plaid API calls
   - `PlaidItemService`: Manages user-bank account mappings
   - `PlaidItem` Entity: Stores access tokens and item metadata

2. **Webhook Processing** (`/backend/src/webhooks/`)
   - `WebhooksController`: Receives and processes Plaid webhooks
   - Real-time transaction sync, updates, and deletions

3. **Transaction Management** (`/backend/src/transactions/`)
   - `TransactionsService`: CRUD operations for transactions
   - `Transaction` Entity: Stores transaction data with Plaid metadata

## 🔧 Setup Instructions

### Prerequisites

- Node.js 18+ and npm
- PostgreSQL database
- Plaid account (sandbox or production)

### Environment Variables

Create a `.env` file in the backend directory:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=your_db_username
DB_PASSWORD=your_db_password
DB_DATABASE=budget_app

# Plaid Configuration
PLAID_CLIENT_ID=your_plaid_client_id
PLAID_SECRET=your_plaid_secret
PLAID_ENV=sandbox  # or 'production' for live environment
```

### Installation

1. **Install Dependencies**
   ```bash
   cd backend
   npm install
   ```

2. **Database Setup**
   ```bash
   # Create PostgreSQL database
   createdb budget_app
   
   # The application will automatically create tables using TypeORM synchronize
   ```

3. **Start the Application**
   ```bash
   # Development mode
   npm run start:dev
   
   # Production mode
   npm run build
   npm run start:prod
   ```

## 🔄 How Plaid Real-Time Transactions Work

### 1. Initial Bank Connection

When a user connects their bank account:

```typescript
// Store the Plaid item and access token
const plaidItem = await plaidItemService.create(
  userId,
  itemId,        // Plaid's unique item identifier
  accessToken,   // Used for API calls
  institutionId,
  institutionName
);
```

### 2. Webhook Configuration

Configure your Plaid webhook URL in the Plaid dashboard:
```
https://your-domain.com/webhooks/plaid
```

### 3. Real-Time Processing

When transactions occur in the user's bank account:

1. **Plaid detects changes** and sends webhook to your endpoint
2. **Webhook handler** processes the payload:
   ```typescript
   // New transactions
   if (new_transactions > 0) {
     await transactionsService.syncTransactionsFromPlaid(
       plaidItem.userId,
       plaidItem.accessToken
     );
   }
   ```
3. **Database is updated** with new/updated/removed transactions

## 📊 Database Schema

### Plaid Items Table
```sql
CREATE TABLE plaid_items (
  plaid_item_id SERIAL PRIMARY KEY,
  user_id INT NOT NULL,
  item_id VARCHAR(255) UNIQUE NOT NULL,
  access_token TEXT NOT NULL,
  institution_id VARCHAR(255),
  institution_name VARCHAR(255),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Transactions Table
```sql
CREATE TABLE transactions (
  transaction_id SERIAL PRIMARY KEY,
  user_id INT NOT NULL,
  item_purchased VARCHAR(255) NOT NULL,
  cost DECIMAL(10, 2) NOT NULL,
  time TIMESTAMP NOT NULL,
  plaid_transaction_id VARCHAR(255) UNIQUE,
  plaid_account_id VARCHAR(255),
  plaid_category VARCHAR(255),
  is_pending BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## 🚀 API Endpoints

### Transaction Management
- `GET /transactions` - Get user's transactions
- `POST /transactions/sync-plaid` - Manual sync from Plaid
- `POST /transactions` - Create manual transaction
- `PATCH /transactions/:id` - Update transaction
- `DELETE /transactions/:id` - Delete transaction

### Webhook Endpoint
- `POST /webhooks/plaid` - Plaid webhook receiver

## 🔍 Webhook Event Types

The system handles various Plaid webhook events:

### Transaction Events
- **NEW_TRANSACTIONS**: New transactions detected
- **REMOVED_TRANSACTIONS**: Transactions removed by bank
- **MODIFIED_TRANSACTIONS**: Transaction details updated

### Item Events
- **ERROR**: Item connection error
- **NEW_ACCOUNTS_AVAILABLE**: New accounts added
- **PENDING_EXPIRATION**: Item will expire soon
- **USER_PERMISSION_REVOKED**: User revoked access

## 🛠️ Code Examples

### Manual Transaction Sync
```typescript
// Sync transactions for a user
const result = await transactionsService.syncTransactionsFromPlaid(
  userId,
  accessToken,
  cursor // Optional: for pagination
);

console.log(`Synced ${result.synced} transactions`);
```

### Webhook Processing
```typescript
// Handle new transactions
if (new_transactions > 0) {
  const plaidItem = await plaidItemService.findByItemId(item_id);
  await transactionsService.syncTransactionsFromPlaid(
    plaidItem.userId,
    plaidItem.accessToken
  );
}
```

### Transaction Data Structure
```typescript
interface PlaidTransactionDto {
  transaction_id: string;
  account_id: string;
  amount: number;
  date: string;
  name: string;
  category: string[];
  pending: boolean;
  merchant_name?: string;
  iso_currency_code?: string;
}
```

## 🔒 Security Considerations

1. **Access Token Storage**: Access tokens are encrypted and stored securely
2. **Webhook Verification**: Implement Plaid webhook verification for production
3. **User Isolation**: All transactions are scoped to specific users
4. **Error Handling**: Comprehensive error handling and logging

## 🧪 Testing

### Webhook Testing
Use Plaid's webhook testing tools or ngrok for local development:

```bash
# Install ngrok
npm install -g ngrok

# Expose local server
ngrok http 3000

# Use the ngrok URL in Plaid dashboard
```

### Manual Testing
```bash
# Test webhook endpoint
curl -X POST http://localhost:3000/webhooks/plaid \
  -H "Content-Type: application/json" \
  -d '{"webhook_type": "TRANSACTIONS", "webhook_code": "NEW_TRANSACTIONS", "item_id": "test_item", "new_transactions": 1}'
```

## 📈 Monitoring and Logging

The application includes comprehensive logging for:
- Webhook events received
- Transaction sync operations
- Error conditions
- Performance metrics

Check logs for debugging:
```bash
# View application logs
npm run start:dev  # Logs will appear in console
```

## 🚨 Troubleshooting

### Common Issues

1. **Webhook not receiving events**
   - Verify webhook URL in Plaid dashboard
   - Check firewall/network configuration
   - Ensure HTTPS in production

2. **Transactions not syncing**
   - Verify access token is valid
   - Check Plaid item is active
   - Review error logs

3. **Database connection issues**
   - Verify PostgreSQL is running
   - Check connection string
   - Ensure database exists

### Debug Mode
Enable debug logging by setting log level in your environment:
```env
LOG_LEVEL=debug
```

## 🔄 Production Deployment

### Environment Setup
1. Use production Plaid environment
2. Set up proper webhook verification
3. Configure database connection pooling
4. Set up monitoring and alerting

### Security Checklist
- [ ] Webhook verification enabled
- [ ] Access tokens encrypted
- [ ] HTTPS enabled
- [ ] Database credentials secured
- [ ] Error handling implemented

## 📚 Additional Resources

- [Plaid API Documentation](https://plaid.com/docs/)
- [Plaid Webhooks Guide](https://plaid.com/docs/link/webhooks/)
- [NestJS Documentation](https://docs.nestjs.com/)
- [TypeORM Documentation](https://typeorm.io/)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.
