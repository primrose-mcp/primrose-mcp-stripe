/**
 * Balance and Event Tools
 *
 * MCP tools for Stripe balance, balance transactions, and events.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { StripeClient } from '../client.js';
import { formatErrorResponse, formatJsonResponse } from '../utils/formatters.js';

/**
 * Register balance and event tools
 */
export function registerBalanceTools(server: McpServer, client: StripeClient): void {
  // ===========================================================================
  // Balance
  // ===========================================================================

  server.tool(
    'stripe_get_balance',
    `Get the current account balance.

Returns the balance currently available in the Stripe account,
including available and pending amounts by currency.

Returns:
  Balance with available and pending amounts.`,
    {},
    async () => {
      try {
        const balance = await client.getBalance();
        return formatJsonResponse(balance);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  // ===========================================================================
  // Balance Transactions
  // ===========================================================================

  server.tool(
    'stripe_list_balance_transactions',
    `List balance transactions with pagination.

Balance transactions show funds moving through your Stripe account,
including payments, transfers, fees, and adjustments.

Args:
  - limit: Number of results (1-100)
  - starting_after: Balance transaction ID for pagination
  - type: Filter by type (charge, refund, adjustment, etc.)

Returns:
  List of balance transactions`,
    {
      limit: z.number().int().min(1).max(100).default(10),
      starting_after: z.string().optional(),
      type: z.string().optional().describe('Transaction type filter'),
    },
    async ({ limit, starting_after, type }) => {
      try {
        const result = await client.listBalanceTransactions({ limit, starting_after, type });
        return formatJsonResponse({
          transactions: result.data,
          hasMore: result.has_more,
          count: result.data.length,
        });
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_get_balance_transaction',
    `Get a balance transaction by ID.

Args:
  - transaction_id: The Balance Transaction ID (txn_...)

Returns:
  The balance transaction details.`,
    {
      transaction_id: z.string().describe('Balance Transaction ID'),
    },
    async ({ transaction_id }) => {
      try {
        const transaction = await client.getBalanceTransaction(transaction_id);
        return formatJsonResponse(transaction);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  // ===========================================================================
  // Events
  // ===========================================================================

  server.tool(
    'stripe_list_events',
    `List events (webhooks) with pagination.

Events represent things that happened in your account, like
payment succeeded, subscription created, etc.

Args:
  - limit: Number of results (1-100)
  - starting_after: Event ID for pagination
  - type: Filter by event type (e.g., "payment_intent.succeeded")
  - created_gte: Filter by created timestamp (Unix, greater than or equal)
  - created_lte: Filter by created timestamp (Unix, less than or equal)

Returns:
  List of events`,
    {
      limit: z.number().int().min(1).max(100).default(10),
      starting_after: z.string().optional(),
      type: z.string().optional().describe('Event type filter'),
      created_gte: z.number().int().optional().describe('Created after timestamp'),
      created_lte: z.number().int().optional().describe('Created before timestamp'),
    },
    async ({ limit, starting_after, type, created_gte, created_lte }) => {
      try {
        const created = created_gte || created_lte ? { gte: created_gte, lte: created_lte } : undefined;
        const result = await client.listEvents({ limit, starting_after, type, created });
        return formatJsonResponse({
          events: result.data,
          hasMore: result.has_more,
          count: result.data.length,
        });
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_get_event',
    `Get an event by ID.

Args:
  - event_id: The Event ID (evt_...)

Returns:
  The event details including the associated data object.`,
    {
      event_id: z.string().describe('Event ID'),
    },
    async ({ event_id }) => {
      try {
        const event = await client.getEvent(event_id);
        return formatJsonResponse(event);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );
}
