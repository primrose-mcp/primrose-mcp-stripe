/**
 * Connect and Transfer Tools
 *
 * MCP tools for Stripe Connect accounts, transfers, and payouts.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { StripeClient } from '../client.js';
import { formatErrorResponse, formatJsonResponse, formatSuccessResponse } from '../utils/formatters.js';

/**
 * Register all Connect and payout related tools
 */
export function registerConnectTools(server: McpServer, client: StripeClient): void {
  // ===========================================================================
  // Connect Accounts
  // ===========================================================================

  server.tool(
    'stripe_list_accounts',
    `List connected accounts with pagination.

Args:
  - limit: Number of results (1-100)
  - starting_after: Account ID for pagination

Returns:
  List of connected accounts`,
    {
      limit: z.number().int().min(1).max(100).default(10),
      starting_after: z.string().optional(),
    },
    async ({ limit, starting_after }) => {
      try {
        const result = await client.listAccounts({ limit, starting_after });
        return formatJsonResponse({
          accounts: result.data,
          hasMore: result.has_more,
          count: result.data.length,
        });
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_get_account',
    `Get a connected account by ID.

Args:
  - account_id: The Account ID (acct_...)

Returns:
  The account details.`,
    {
      account_id: z.string().describe('Account ID'),
    },
    async ({ account_id }) => {
      try {
        const account = await client.getAccount(account_id);
        return formatJsonResponse(account);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_create_account',
    `Create a connected account.

Args:
  - type: Account type ("custom", "express", or "standard")
  - country: Two-letter country code
  - email: Account holder email
  - capabilities: Requested capabilities
  - business_type: "company", "individual", etc.
  - metadata: Custom metadata

Returns:
  The created account.`,
    {
      type: z.enum(['custom', 'express', 'standard']).optional(),
      country: z.string().optional(),
      email: z.string().optional(),
      capabilities: z
        .record(z.string(), z.object({ requested: z.boolean() }))
        .optional()
        .describe('Capabilities to request'),
      business_type: z.enum(['company', 'government_entity', 'individual', 'non_profit']).optional(),
      metadata: z.record(z.string(), z.string()).optional(),
    },
    async (input) => {
      try {
        const account = await client.createAccount(input);
        return formatSuccessResponse('Account created', account);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_update_account',
    `Update a connected account.

Args:
  - account_id: The Account ID
  - email: New email
  - metadata: New metadata
  - business_profile: Business profile updates

Returns:
  The updated account.`,
    {
      account_id: z.string().describe('Account ID'),
      email: z.string().optional(),
      metadata: z.record(z.string(), z.string()).optional(),
    },
    async ({ account_id, ...input }) => {
      try {
        const account = await client.updateAccount(account_id, input);
        return formatSuccessResponse('Account updated', account);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_delete_account',
    `Delete a connected account.

Args:
  - account_id: The Account ID

Returns:
  Confirmation of deletion.`,
    {
      account_id: z.string().describe('Account ID'),
    },
    async ({ account_id }) => {
      try {
        const result = await client.deleteAccount(account_id);
        return formatSuccessResponse(`Account ${account_id} deleted`, result);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  // ===========================================================================
  // Transfers
  // ===========================================================================

  server.tool(
    'stripe_list_transfers',
    `List transfers with pagination.

Args:
  - limit: Number of results
  - starting_after: Transfer ID for pagination
  - destination: Filter by destination account ID

Returns:
  List of transfers`,
    {
      limit: z.number().int().min(1).max(100).default(10),
      starting_after: z.string().optional(),
      destination: z.string().optional(),
    },
    async ({ limit, starting_after, destination }) => {
      try {
        const result = await client.listTransfers({ limit, starting_after, destination });
        return formatJsonResponse({
          transfers: result.data,
          hasMore: result.has_more,
          count: result.data.length,
        });
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_get_transfer',
    `Get a transfer by ID.

Args:
  - transfer_id: The Transfer ID (tr_...)

Returns:
  The transfer details.`,
    {
      transfer_id: z.string().describe('Transfer ID'),
    },
    async ({ transfer_id }) => {
      try {
        const transfer = await client.getTransfer(transfer_id);
        return formatJsonResponse(transfer);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_create_transfer',
    `Create a transfer to a connected account.

Args:
  - amount: Amount in cents (required)
  - currency: Currency code (required)
  - destination: Destination account ID (required)
  - description: Description
  - metadata: Custom metadata
  - source_transaction: Source charge/payment
  - transfer_group: Transfer group ID

Returns:
  The created transfer.`,
    {
      amount: z.number().int().positive().describe('Amount in cents'),
      currency: z.string().describe('Currency code'),
      destination: z.string().describe('Destination account ID'),
      description: z.string().optional(),
      metadata: z.record(z.string(), z.string()).optional(),
      source_transaction: z.string().optional(),
      transfer_group: z.string().optional(),
    },
    async (input) => {
      try {
        const transfer = await client.createTransfer(input);
        return formatSuccessResponse('Transfer created', transfer);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_update_transfer',
    `Update a transfer.

Args:
  - transfer_id: The Transfer ID
  - description: New description
  - metadata: New metadata

Returns:
  The updated transfer.`,
    {
      transfer_id: z.string().describe('Transfer ID'),
      description: z.string().optional(),
      metadata: z.record(z.string(), z.string()).optional(),
    },
    async ({ transfer_id, ...input }) => {
      try {
        const transfer = await client.updateTransfer(transfer_id, input);
        return formatSuccessResponse('Transfer updated', transfer);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  // ===========================================================================
  // Payouts
  // ===========================================================================

  server.tool(
    'stripe_list_payouts',
    `List payouts with pagination.

Args:
  - limit: Number of results
  - starting_after: Payout ID for pagination
  - status: Filter by status (pending, paid, failed, canceled)

Returns:
  List of payouts`,
    {
      limit: z.number().int().min(1).max(100).default(10),
      starting_after: z.string().optional(),
      status: z.enum(['pending', 'paid', 'failed', 'canceled']).optional(),
    },
    async ({ limit, starting_after, status }) => {
      try {
        const result = await client.listPayouts({ limit, starting_after, status });
        return formatJsonResponse({
          payouts: result.data,
          hasMore: result.has_more,
          count: result.data.length,
        });
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_get_payout',
    `Get a payout by ID.

Args:
  - payout_id: The Payout ID (po_...)

Returns:
  The payout details.`,
    {
      payout_id: z.string().describe('Payout ID'),
    },
    async ({ payout_id }) => {
      try {
        const payout = await client.getPayout(payout_id);
        return formatJsonResponse(payout);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_create_payout',
    `Create a payout to your bank account.

Args:
  - amount: Amount in cents (required)
  - currency: Currency code (required)
  - description: Description
  - destination: Destination bank account/card ID
  - metadata: Custom metadata
  - method: "standard" or "instant"

Returns:
  The created payout.`,
    {
      amount: z.number().int().positive().describe('Amount in cents'),
      currency: z.string().describe('Currency code'),
      description: z.string().optional(),
      destination: z.string().optional(),
      metadata: z.record(z.string(), z.string()).optional(),
      method: z.enum(['standard', 'instant']).optional(),
    },
    async (input) => {
      try {
        const payout = await client.createPayout(input);
        return formatSuccessResponse('Payout created', payout);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_cancel_payout',
    `Cancel a pending payout.

Args:
  - payout_id: The Payout ID

Returns:
  The canceled payout.`,
    {
      payout_id: z.string().describe('Payout ID'),
    },
    async ({ payout_id }) => {
      try {
        const payout = await client.cancelPayout(payout_id);
        return formatSuccessResponse('Payout canceled', payout);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_reverse_payout',
    `Reverse a payout (returns funds to Stripe balance).

Args:
  - payout_id: The Payout ID
  - metadata: Custom metadata

Returns:
  The reversed payout.`,
    {
      payout_id: z.string().describe('Payout ID'),
      metadata: z.record(z.string(), z.string()).optional(),
    },
    async ({ payout_id, metadata }) => {
      try {
        const payout = await client.reversePayout(payout_id, { metadata });
        return formatSuccessResponse('Payout reversed', payout);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );
}
