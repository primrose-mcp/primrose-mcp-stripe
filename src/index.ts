/**
 * Stripe MCP Server - Main Entry Point
 *
 * This file sets up the MCP server using Cloudflare's Agents SDK.
 * It supports both stateless (McpServer) and stateful (McpAgent) modes.
 *
 * MULTI-TENANT ARCHITECTURE:
 * Tenant credentials (API keys) are parsed from request headers,
 * allowing a single server deployment to serve multiple customers.
 *
 * Required Headers:
 * - X-Stripe-API-Key: Stripe API key (sk_test_... or sk_live_...)
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { McpAgent } from 'agents/mcp';
import { createStripeClient } from './client.js';
import {
  registerBalanceTools,
  registerBillingTools,
  registerConnectTools,
  registerCustomerTools,
  registerInvoiceTools,
  registerPaymentTools,
  registerProductTools,
  registerSubscriptionTools,
} from './tools/index.js';
import {
  type Env,
  type TenantCredentials,
  parseTenantCredentials,
  validateCredentials,
} from './types/env.js';

// =============================================================================
// MCP Server Configuration
// =============================================================================

const SERVER_NAME = 'primrose-mcp-stripe';
const SERVER_VERSION = '1.0.0';

// =============================================================================
// MCP Agent (Stateful - uses Durable Objects)
// =============================================================================

/**
 * McpAgent provides stateful MCP sessions backed by Durable Objects.
 *
 * NOTE: For multi-tenant deployments, use the stateless mode instead.
 * The stateful McpAgent is better suited for single-tenant deployments where
 * credentials can be stored as wrangler secrets.
 *
 * @deprecated For multi-tenant support, use stateless mode with per-request credentials
 */
export class StripeMcpAgent extends McpAgent<Env> {
  server = new McpServer({
    name: SERVER_NAME,
    version: SERVER_VERSION,
  });

  async init() {
    throw new Error(
      'Stateful mode (McpAgent) is not supported for multi-tenant deployments. ' +
        'Use the stateless /mcp endpoint with X-Stripe-API-Key header instead.'
    );
  }
}

// =============================================================================
// Stateless MCP Server (Recommended - no Durable Objects needed)
// =============================================================================

/**
 * Creates a stateless MCP server instance with tenant-specific credentials.
 *
 * MULTI-TENANT: Each request provides credentials via headers, allowing
 * a single server deployment to serve multiple tenants.
 *
 * @param credentials - Tenant credentials parsed from request headers
 */
function createStatelessServer(credentials: TenantCredentials): McpServer {
  const server = new McpServer({
    name: SERVER_NAME,
    version: SERVER_VERSION,
  });

  // Create client with tenant-specific credentials
  const client = createStripeClient(credentials);

  // Register all tool categories
  registerCustomerTools(server, client);
  registerPaymentTools(server, client);
  registerProductTools(server, client);
  registerSubscriptionTools(server, client);
  registerInvoiceTools(server, client);
  registerBillingTools(server, client);
  registerConnectTools(server, client);
  registerBalanceTools(server, client);

  // Test connection tool
  server.tool('stripe_test_connection', 'Test the connection to the Stripe API', {}, async () => {
    try {
      const result = await client.testConnection();
      return {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Connection failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
          },
        ],
        isError: true,
      };
    }
  });

  return server;
}

// =============================================================================
// Worker Export
// =============================================================================

export default {
  /**
   * Main fetch handler for the Worker
   */
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    // Health check endpoint
    if (url.pathname === '/health') {
      return new Response(JSON.stringify({ status: 'ok', server: SERVER_NAME }), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // ==========================================================================
    // Stateless MCP with Streamable HTTP (Recommended for multi-tenant)
    // ==========================================================================
    if (url.pathname === '/mcp' && request.method === 'POST') {
      // Parse tenant credentials from request headers
      const credentials = parseTenantCredentials(request);

      // Validate credentials are present
      try {
        validateCredentials(credentials);
      } catch (error) {
        return new Response(
          JSON.stringify({
            error: 'Unauthorized',
            message: error instanceof Error ? error.message : 'Invalid credentials',
            required_headers: ['X-Stripe-API-Key'],
          }),
          {
            status: 401,
            headers: { 'Content-Type': 'application/json' },
          }
        );
      }

      // Create server with tenant-specific credentials
      const server = createStatelessServer(credentials);

      // Import and use createMcpHandler for streamable HTTP
      const { createMcpHandler } = await import('agents/mcp');
      const handler = createMcpHandler(server);
      return handler(request, env, ctx);
    }

    // SSE endpoint for legacy clients
    if (url.pathname === '/sse') {
      return new Response('SSE endpoint requires Durable Objects. Enable in wrangler.jsonc.', {
        status: 501,
      });
    }

    // Default response
    return new Response(
      JSON.stringify({
        name: SERVER_NAME,
        version: SERVER_VERSION,
        description: 'Stripe MCP Server - Multi-tenant Stripe API access',
        endpoints: {
          mcp: '/mcp (POST) - Streamable HTTP MCP endpoint',
          health: '/health - Health check',
        },
        authentication: {
          description: 'Pass tenant credentials via request headers',
          required_headers: {
            'X-Stripe-API-Key': 'Your Stripe API key (sk_test_... or sk_live_...)',
          },
        },
        tools: {
          customers: [
            'stripe_list_customers',
            'stripe_get_customer',
            'stripe_create_customer',
            'stripe_update_customer',
            'stripe_delete_customer',
            'stripe_search_customers',
          ],
          payments: [
            'stripe_list_payment_intents',
            'stripe_get_payment_intent',
            'stripe_create_payment_intent',
            'stripe_update_payment_intent',
            'stripe_confirm_payment_intent',
            'stripe_capture_payment_intent',
            'stripe_cancel_payment_intent',
            'stripe_search_payment_intents',
            'stripe_list_setup_intents',
            'stripe_get_setup_intent',
            'stripe_create_setup_intent',
            'stripe_cancel_setup_intent',
            'stripe_list_charges',
            'stripe_get_charge',
            'stripe_update_charge',
            'stripe_search_charges',
            'stripe_list_refunds',
            'stripe_get_refund',
            'stripe_create_refund',
            'stripe_cancel_refund',
            'stripe_list_payment_methods',
            'stripe_get_payment_method',
            'stripe_attach_payment_method',
            'stripe_detach_payment_method',
            'stripe_list_disputes',
            'stripe_get_dispute',
            'stripe_close_dispute',
          ],
          products: [
            'stripe_list_products',
            'stripe_get_product',
            'stripe_create_product',
            'stripe_update_product',
            'stripe_delete_product',
            'stripe_search_products',
            'stripe_list_prices',
            'stripe_get_price',
            'stripe_create_price',
            'stripe_update_price',
            'stripe_search_prices',
          ],
          subscriptions: [
            'stripe_list_subscriptions',
            'stripe_get_subscription',
            'stripe_create_subscription',
            'stripe_update_subscription',
            'stripe_cancel_subscription',
            'stripe_resume_subscription',
            'stripe_search_subscriptions',
            'stripe_list_subscription_items',
            'stripe_get_subscription_item',
            'stripe_create_subscription_item',
            'stripe_update_subscription_item',
            'stripe_delete_subscription_item',
            'stripe_list_plans',
            'stripe_get_plan',
          ],
          invoices: [
            'stripe_list_invoices',
            'stripe_get_invoice',
            'stripe_create_invoice',
            'stripe_update_invoice',
            'stripe_delete_invoice',
            'stripe_finalize_invoice',
            'stripe_pay_invoice',
            'stripe_send_invoice',
            'stripe_void_invoice',
            'stripe_mark_invoice_uncollectible',
            'stripe_search_invoices',
            'stripe_list_invoice_items',
            'stripe_get_invoice_item',
            'stripe_create_invoice_item',
            'stripe_update_invoice_item',
            'stripe_delete_invoice_item',
          ],
          billing: [
            'stripe_list_coupons',
            'stripe_get_coupon',
            'stripe_create_coupon',
            'stripe_update_coupon',
            'stripe_delete_coupon',
            'stripe_list_promotion_codes',
            'stripe_get_promotion_code',
            'stripe_create_promotion_code',
            'stripe_update_promotion_code',
            'stripe_list_tax_rates',
            'stripe_get_tax_rate',
            'stripe_create_tax_rate',
            'stripe_update_tax_rate',
            'stripe_list_checkout_sessions',
            'stripe_get_checkout_session',
            'stripe_create_checkout_session',
            'stripe_expire_checkout_session',
          ],
          connect: [
            'stripe_list_accounts',
            'stripe_get_account',
            'stripe_create_account',
            'stripe_update_account',
            'stripe_delete_account',
            'stripe_list_transfers',
            'stripe_get_transfer',
            'stripe_create_transfer',
            'stripe_update_transfer',
            'stripe_list_payouts',
            'stripe_get_payout',
            'stripe_create_payout',
            'stripe_cancel_payout',
            'stripe_reverse_payout',
          ],
          balance: [
            'stripe_get_balance',
            'stripe_list_balance_transactions',
            'stripe_get_balance_transaction',
            'stripe_list_events',
            'stripe_get_event',
          ],
          utility: ['stripe_test_connection'],
        },
      }),
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
  },
};
