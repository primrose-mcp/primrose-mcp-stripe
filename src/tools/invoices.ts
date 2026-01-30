/**
 * Invoice Tools
 *
 * MCP tools for Stripe invoices and invoice items.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { StripeClient } from '../client.js';
import { formatErrorResponse, formatJsonResponse, formatSuccessResponse } from '../utils/formatters.js';

/**
 * Register all invoice related tools
 */
export function registerInvoiceTools(server: McpServer, client: StripeClient): void {
  // ===========================================================================
  // Invoices
  // ===========================================================================

  server.tool(
    'stripe_list_invoices',
    `List invoices with pagination.

Args:
  - limit: Number of results (1-100)
  - starting_after: Invoice ID for pagination
  - customer: Filter by customer ID
  - subscription: Filter by subscription ID
  - status: Filter by status (draft, open, paid, uncollectible, void)

Returns:
  List of invoices`,
    {
      limit: z.number().int().min(1).max(100).default(10),
      starting_after: z.string().optional(),
      customer: z.string().optional(),
      subscription: z.string().optional(),
      status: z.enum(['draft', 'open', 'paid', 'uncollectible', 'void']).optional(),
    },
    async ({ limit, starting_after, customer, subscription, status }) => {
      try {
        const result = await client.listInvoices({ limit, starting_after, customer, subscription, status });
        return formatJsonResponse({
          invoices: result.data,
          hasMore: result.has_more,
          count: result.data.length,
        });
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_get_invoice',
    `Get an invoice by ID.

Args:
  - invoice_id: The Invoice ID (in_...)

Returns:
  The invoice details.`,
    {
      invoice_id: z.string().describe('Invoice ID'),
    },
    async ({ invoice_id }) => {
      try {
        const invoice = await client.getInvoice(invoice_id);
        return formatJsonResponse(invoice);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_create_invoice',
    `Create a new invoice.

Args:
  - customer: Customer ID (required)
  - subscription: Subscription ID (optional)
  - description: Invoice description
  - metadata: Custom metadata
  - auto_advance: Auto-finalize after 1 hour
  - collection_method: "charge_automatically" or "send_invoice"
  - days_until_due: Days until due (for send_invoice)

Returns:
  The created invoice.`,
    {
      customer: z.string().describe('Customer ID'),
      subscription: z.string().optional(),
      description: z.string().optional(),
      metadata: z.record(z.string(), z.string()).optional(),
      auto_advance: z.boolean().optional(),
      collection_method: z.enum(['charge_automatically', 'send_invoice']).optional(),
      days_until_due: z.number().int().optional(),
    },
    async (input) => {
      try {
        const invoice = await client.createInvoice(input);
        return formatSuccessResponse('Invoice created', invoice);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_update_invoice',
    `Update an invoice (draft only for some fields).

Args:
  - invoice_id: The Invoice ID
  - description: New description
  - metadata: New metadata
  - auto_advance: Whether to auto-advance

Returns:
  The updated invoice.`,
    {
      invoice_id: z.string().describe('Invoice ID'),
      description: z.string().optional(),
      metadata: z.record(z.string(), z.string()).optional(),
      auto_advance: z.boolean().optional(),
    },
    async ({ invoice_id, ...input }) => {
      try {
        const invoice = await client.updateInvoice(invoice_id, input);
        return formatSuccessResponse('Invoice updated', invoice);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_delete_invoice',
    `Delete a draft invoice.

Args:
  - invoice_id: The Invoice ID

Returns:
  Confirmation of deletion.`,
    {
      invoice_id: z.string().describe('Invoice ID'),
    },
    async ({ invoice_id }) => {
      try {
        const result = await client.deleteInvoice(invoice_id);
        return formatSuccessResponse(`Invoice ${invoice_id} deleted`, result);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_finalize_invoice',
    `Finalize a draft invoice (makes it ready to pay).

Args:
  - invoice_id: The Invoice ID

Returns:
  The finalized invoice.`,
    {
      invoice_id: z.string().describe('Invoice ID'),
    },
    async ({ invoice_id }) => {
      try {
        const invoice = await client.finalizeInvoice(invoice_id);
        return formatSuccessResponse('Invoice finalized', invoice);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_pay_invoice',
    `Pay an open invoice.

Args:
  - invoice_id: The Invoice ID
  - payment_method: Payment method ID (optional)

Returns:
  The paid invoice.`,
    {
      invoice_id: z.string().describe('Invoice ID'),
      payment_method: z.string().optional().describe('Payment method ID'),
    },
    async ({ invoice_id, payment_method }) => {
      try {
        const invoice = await client.payInvoice(invoice_id, { payment_method });
        return formatSuccessResponse('Invoice paid', invoice);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_send_invoice',
    `Send an invoice to the customer (for manual collection).

Args:
  - invoice_id: The Invoice ID

Returns:
  The sent invoice.`,
    {
      invoice_id: z.string().describe('Invoice ID'),
    },
    async ({ invoice_id }) => {
      try {
        const invoice = await client.sendInvoice(invoice_id);
        return formatSuccessResponse('Invoice sent', invoice);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_void_invoice',
    `Void an open invoice.

Args:
  - invoice_id: The Invoice ID

Returns:
  The voided invoice.`,
    {
      invoice_id: z.string().describe('Invoice ID'),
    },
    async ({ invoice_id }) => {
      try {
        const invoice = await client.voidInvoice(invoice_id);
        return formatSuccessResponse('Invoice voided', invoice);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_mark_invoice_uncollectible',
    `Mark an invoice as uncollectible.

Args:
  - invoice_id: The Invoice ID

Returns:
  The uncollectible invoice.`,
    {
      invoice_id: z.string().describe('Invoice ID'),
    },
    async ({ invoice_id }) => {
      try {
        const invoice = await client.markInvoiceUncollectible(invoice_id);
        return formatSuccessResponse('Invoice marked uncollectible', invoice);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_search_invoices',
    `Search invoices using Stripe search syntax.

Query examples:
  - status:"paid"
  - customer:"cus_xxx"
  - total>1000

Args:
  - query: Search query
  - limit: Maximum results

Returns:
  List of matching invoices.`,
    {
      query: z.string().describe('Search query'),
      limit: z.number().int().min(1).max(100).default(10),
    },
    async ({ query, limit }) => {
      try {
        const result = await client.searchInvoices({ query, limit });
        return formatJsonResponse({
          invoices: result.data,
          hasMore: result.has_more,
          count: result.data.length,
        });
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  // ===========================================================================
  // Invoice Items
  // ===========================================================================

  server.tool(
    'stripe_list_invoice_items',
    `List invoice items with pagination.

Args:
  - limit: Number of results
  - starting_after: Invoice item ID for pagination
  - customer: Filter by customer ID
  - invoice: Filter by invoice ID

Returns:
  List of invoice items`,
    {
      limit: z.number().int().min(1).max(100).default(10),
      starting_after: z.string().optional(),
      customer: z.string().optional(),
      invoice: z.string().optional(),
    },
    async ({ limit, starting_after, customer, invoice }) => {
      try {
        const result = await client.listInvoiceItems({ limit, starting_after, customer, invoice });
        return formatJsonResponse({
          invoiceItems: result.data,
          hasMore: result.has_more,
          count: result.data.length,
        });
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_get_invoice_item',
    `Get an invoice item by ID.

Args:
  - invoice_item_id: The Invoice Item ID (ii_...)

Returns:
  The invoice item details.`,
    {
      invoice_item_id: z.string().describe('Invoice Item ID'),
    },
    async ({ invoice_item_id }) => {
      try {
        const item = await client.getInvoiceItem(invoice_item_id);
        return formatJsonResponse(item);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_create_invoice_item',
    `Create an invoice item (line item for a future invoice).

Args:
  - customer: Customer ID (required)
  - amount: Amount in cents
  - currency: Currency code
  - description: Description
  - invoice: Add to specific invoice
  - price: Use a price ID instead of amount
  - quantity: Quantity (for price-based)
  - metadata: Custom metadata

Returns:
  The created invoice item.`,
    {
      customer: z.string().describe('Customer ID'),
      amount: z.number().int().optional().describe('Amount in cents'),
      currency: z.string().optional(),
      description: z.string().optional(),
      invoice: z.string().optional().describe('Invoice ID'),
      price: z.string().optional().describe('Price ID'),
      quantity: z.number().int().optional(),
      metadata: z.record(z.string(), z.string()).optional(),
    },
    async (input) => {
      try {
        const item = await client.createInvoiceItem(input);
        return formatSuccessResponse('Invoice item created', item);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_update_invoice_item',
    `Update an invoice item.

Args:
  - invoice_item_id: The Invoice Item ID
  - amount: New amount
  - description: New description
  - metadata: New metadata
  - quantity: New quantity

Returns:
  The updated invoice item.`,
    {
      invoice_item_id: z.string().describe('Invoice Item ID'),
      amount: z.number().int().optional(),
      description: z.string().optional(),
      metadata: z.record(z.string(), z.string()).optional(),
      quantity: z.number().int().optional(),
    },
    async ({ invoice_item_id, ...input }) => {
      try {
        const item = await client.updateInvoiceItem(invoice_item_id, input);
        return formatSuccessResponse('Invoice item updated', item);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_delete_invoice_item',
    `Delete an invoice item.

Args:
  - invoice_item_id: The Invoice Item ID

Returns:
  Confirmation of deletion.`,
    {
      invoice_item_id: z.string().describe('Invoice Item ID'),
    },
    async ({ invoice_item_id }) => {
      try {
        const result = await client.deleteInvoiceItem(invoice_item_id);
        return formatSuccessResponse(`Invoice item ${invoice_item_id} deleted`, result);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );
}
