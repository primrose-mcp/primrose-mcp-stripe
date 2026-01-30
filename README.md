# Stripe MCP Server

A Model Context Protocol (MCP) server that enables AI assistants to interact with the Stripe API. Manage customers, process payments, handle subscriptions, and more.

[![Primrose MCP](https://img.shields.io/badge/Primrose-MCP-6366f1)](https://primrose.dev/mcp/stripe)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

**[View on Primrose](https://primrose.dev/mcp/stripe)** | **[Documentation](https://primrose.dev/docs)**

---

## Features

- **Customers** - Create, update, and manage customer records
- **Payments** - Process payments and manage payment methods
- **Subscriptions** - Create and manage recurring billing
- **Invoices** - Generate and send invoices
- **Products & Prices** - Manage your product catalog
- **Balance** - Check account balance and transactions
- **Connect** - Manage connected accounts for platforms
- **Billing** - Handle billing portal and meters

## Quick Start

### Using Primrose SDK (Recommended)

The fastest way to get started is with the [Primrose SDK](https://github.com/primrose-mcp/primrose-sdk), which handles authentication and provides tool definitions formatted for your LLM provider.

```bash
npm install primrose-mcp
```

```typescript
import { Primrose } from 'primrose-mcp';

const primrose = new Primrose({
  apiKey: 'prm_xxxxx',
  provider: 'anthropic', // or 'openai', 'google', 'amazon', etc.
});

// List available Stripe tools
const tools = await primrose.listTools({ mcpServer: 'stripe' });

// Call a tool
const result = await primrose.callTool('stripe_create_customer', {
  email: 'customer@example.com',
  name: 'Jane Doe',
});
```

[Get your Primrose API key](https://primrose.dev) to start building.

### Manual Installation

If you prefer to self-host, you can deploy this MCP server directly to Cloudflare Workers.

```bash
# Clone the repository
git clone https://github.com/primrose-mcp/primrose-mcp-stripe.git
cd primrose-mcp-stripe

# Install dependencies
bun install

# Deploy to Cloudflare Workers
bun run deploy
```

## Configuration

This server uses a multi-tenant architecture where credentials are passed via request headers.

### Required Headers

| Header | Description |
|--------|-------------|
| `X-Stripe-API-Key` | Your Stripe API key (`sk_test_...` or `sk_live_...`) |

The API key determines whether you're in test or live mode automatically.

### Getting Your API Key

1. Go to [dashboard.stripe.com/apikeys](https://dashboard.stripe.com/apikeys)
2. Copy your **Secret key** (use test mode key for development)
3. Never expose your secret key in client-side code

## Available Tools

### Customers
- `stripe_create_customer` - Create a new customer
- `stripe_get_customer` - Retrieve customer details
- `stripe_update_customer` - Update customer information
- `stripe_list_customers` - List all customers
- `stripe_delete_customer` - Delete a customer

### Payments
- `stripe_create_payment_intent` - Create a payment intent
- `stripe_confirm_payment_intent` - Confirm a payment
- `stripe_capture_payment_intent` - Capture an authorized payment
- `stripe_cancel_payment_intent` - Cancel a payment intent
- `stripe_list_payment_intents` - List payment intents

### Subscriptions
- `stripe_create_subscription` - Create a subscription
- `stripe_get_subscription` - Get subscription details
- `stripe_update_subscription` - Modify a subscription
- `stripe_cancel_subscription` - Cancel a subscription
- `stripe_list_subscriptions` - List all subscriptions

### Invoices
- `stripe_create_invoice` - Create an invoice
- `stripe_get_invoice` - Retrieve invoice details
- `stripe_finalize_invoice` - Finalize a draft invoice
- `stripe_send_invoice` - Email an invoice to customer
- `stripe_void_invoice` - Void an invoice
- `stripe_list_invoices` - List all invoices

### Products & Prices
- `stripe_create_product` - Create a product
- `stripe_update_product` - Update product details
- `stripe_list_products` - List all products
- `stripe_create_price` - Create a price for a product
- `stripe_list_prices` - List all prices

### Balance
- `stripe_get_balance` - Get current account balance
- `stripe_list_balance_transactions` - List balance transactions

### Connect
- `stripe_create_account` - Create a connected account
- `stripe_get_account` - Get connected account details
- `stripe_create_account_link` - Create onboarding link
- `stripe_list_accounts` - List connected accounts

### Billing
- `stripe_create_billing_portal_session` - Create customer portal session
- `stripe_create_billing_meter` - Create a usage meter
- `stripe_record_meter_event` - Record usage for billing

## Development

```bash
# Run locally
bun run dev

# Type check
bun run typecheck

# Lint
bun run lint

# Test with MCP Inspector
bun run inspector
```

## Related Resources

- [Primrose SDK](https://github.com/primrose-mcp/primrose-sdk)
- [Stripe API Documentation](https://stripe.com/docs/api)
- [Model Context Protocol](https://modelcontextprotocol.io)

## License

MIT License - see [LICENSE](LICENSE) for details.
