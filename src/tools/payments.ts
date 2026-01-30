/**
 * Payment Tools
 *
 * MCP tools for Stripe payment intents, setup intents, charges, and refunds.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { StripeClient } from '../client.js';
import { formatErrorResponse, formatJsonResponse, formatSuccessResponse } from '../utils/formatters.js';

/**
 * Register all payment-related tools
 */
export function registerPaymentTools(server: McpServer, client: StripeClient): void {
  // ===========================================================================
  // Payment Intents
  // ===========================================================================

  server.tool(
    'stripe_list_payment_intents',
    `List payment intents with pagination.

Args:
  - limit: Number of results (1-100, default: 10)
  - starting_after: PaymentIntent ID for pagination
  - customer: Filter by customer ID

Returns:
  List of payment intents`,
    {
      limit: z.number().int().min(1).max(100).default(10),
      starting_after: z.string().optional(),
      customer: z.string().optional().describe('Filter by customer ID'),
    },
    async ({ limit, starting_after, customer }) => {
      try {
        const result = await client.listPaymentIntents({ limit, starting_after, customer });
        return formatJsonResponse({
          paymentIntents: result.data,
          hasMore: result.has_more,
          count: result.data.length,
        });
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_get_payment_intent',
    `Get a payment intent by ID.

Args:
  - payment_intent_id: The PaymentIntent ID (pi_...)

Returns:
  The payment intent details.`,
    {
      payment_intent_id: z.string().describe('PaymentIntent ID'),
    },
    async ({ payment_intent_id }) => {
      try {
        const pi = await client.getPaymentIntent(payment_intent_id);
        return formatJsonResponse(pi);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_create_payment_intent',
    `Create a new payment intent.

Args:
  - amount: Amount in smallest currency unit (e.g., cents for USD)
  - currency: Three-letter ISO currency code (e.g., "usd")
  - customer: Customer ID to attach payment to
  - description: Description for the payment
  - metadata: Custom key-value data
  - payment_method_types: Allowed payment methods (default: ["card"])
  - capture_method: "automatic" or "manual"

Returns:
  The created PaymentIntent with client_secret for frontend.`,
    {
      amount: z.number().int().positive().describe('Amount in cents'),
      currency: z.string().length(3).describe('Currency code (e.g., usd)'),
      customer: z.string().optional().describe('Customer ID'),
      description: z.string().optional().describe('Payment description'),
      metadata: z.record(z.string(), z.string()).optional().describe('Custom metadata'),
      payment_method_types: z.array(z.string()).optional().describe('Allowed payment methods'),
      capture_method: z.enum(['automatic', 'manual']).optional().describe('Capture method'),
    },
    async (input) => {
      try {
        const pi = await client.createPaymentIntent(input);
        return formatSuccessResponse('PaymentIntent created', {
          id: pi.id,
          client_secret: pi.client_secret,
          status: pi.status,
          amount: pi.amount,
          currency: pi.currency,
        });
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_update_payment_intent',
    `Update a payment intent.

Args:
  - payment_intent_id: The PaymentIntent ID
  - amount: New amount
  - currency: New currency
  - customer: New customer ID
  - description: New description
  - metadata: New metadata

Returns:
  The updated PaymentIntent.`,
    {
      payment_intent_id: z.string().describe('PaymentIntent ID'),
      amount: z.number().int().positive().optional(),
      currency: z.string().length(3).optional(),
      customer: z.string().optional(),
      description: z.string().optional(),
      metadata: z.record(z.string(), z.string()).optional(),
    },
    async ({ payment_intent_id, ...input }) => {
      try {
        const pi = await client.updatePaymentIntent(payment_intent_id, input);
        return formatSuccessResponse('PaymentIntent updated', pi);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_confirm_payment_intent',
    `Confirm a payment intent to proceed with payment.

Args:
  - payment_intent_id: The PaymentIntent ID

Returns:
  The confirmed PaymentIntent.`,
    {
      payment_intent_id: z.string().describe('PaymentIntent ID'),
    },
    async ({ payment_intent_id }) => {
      try {
        const pi = await client.confirmPaymentIntent(payment_intent_id);
        return formatSuccessResponse('PaymentIntent confirmed', pi);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_capture_payment_intent',
    `Capture a PaymentIntent that was created with capture_method=manual.

Args:
  - payment_intent_id: The PaymentIntent ID
  - amount_to_capture: Amount to capture (optional, defaults to full amount)

Returns:
  The captured PaymentIntent.`,
    {
      payment_intent_id: z.string().describe('PaymentIntent ID'),
      amount_to_capture: z.number().int().positive().optional(),
    },
    async ({ payment_intent_id, amount_to_capture }) => {
      try {
        const pi = await client.capturePaymentIntent(payment_intent_id, { amount_to_capture });
        return formatSuccessResponse('PaymentIntent captured', pi);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_cancel_payment_intent',
    `Cancel a payment intent.

Args:
  - payment_intent_id: The PaymentIntent ID

Returns:
  The canceled PaymentIntent.`,
    {
      payment_intent_id: z.string().describe('PaymentIntent ID'),
    },
    async ({ payment_intent_id }) => {
      try {
        const pi = await client.cancelPaymentIntent(payment_intent_id);
        return formatSuccessResponse('PaymentIntent canceled', pi);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_search_payment_intents',
    `Search payment intents using Stripe search syntax.

Query examples:
  - status:"succeeded"
  - customer:"cus_xxx"
  - amount>1000

Args:
  - query: Search query
  - limit: Maximum results

Returns:
  List of matching payment intents.`,
    {
      query: z.string().describe('Search query'),
      limit: z.number().int().min(1).max(100).default(10),
    },
    async ({ query, limit }) => {
      try {
        const result = await client.searchPaymentIntents({ query, limit });
        return formatJsonResponse({
          paymentIntents: result.data,
          hasMore: result.has_more,
          count: result.data.length,
        });
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  // ===========================================================================
  // Setup Intents
  // ===========================================================================

  server.tool(
    'stripe_list_setup_intents',
    `List setup intents for saving payment methods.

Args:
  - limit: Number of results (1-100)
  - starting_after: SetupIntent ID for pagination
  - customer: Filter by customer ID

Returns:
  List of setup intents`,
    {
      limit: z.number().int().min(1).max(100).default(10),
      starting_after: z.string().optional(),
      customer: z.string().optional(),
    },
    async ({ limit, starting_after, customer }) => {
      try {
        const result = await client.listSetupIntents({ limit, starting_after, customer });
        return formatJsonResponse({
          setupIntents: result.data,
          hasMore: result.has_more,
          count: result.data.length,
        });
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_get_setup_intent',
    `Get a setup intent by ID.

Args:
  - setup_intent_id: The SetupIntent ID (seti_...)

Returns:
  The setup intent details.`,
    {
      setup_intent_id: z.string().describe('SetupIntent ID'),
    },
    async ({ setup_intent_id }) => {
      try {
        const si = await client.getSetupIntent(setup_intent_id);
        return formatJsonResponse(si);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_create_setup_intent',
    `Create a setup intent for saving a payment method.

Args:
  - customer: Customer ID to save payment method for
  - description: Description
  - metadata: Custom metadata
  - payment_method_types: Allowed payment method types
  - usage: "off_session" or "on_session"

Returns:
  The created SetupIntent with client_secret.`,
    {
      customer: z.string().optional(),
      description: z.string().optional(),
      metadata: z.record(z.string(), z.string()).optional(),
      payment_method_types: z.array(z.string()).optional(),
      usage: z.enum(['off_session', 'on_session']).optional(),
    },
    async (input) => {
      try {
        const si = await client.createSetupIntent(input);
        return formatSuccessResponse('SetupIntent created', {
          id: si.id,
          client_secret: si.client_secret,
          status: si.status,
        });
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_cancel_setup_intent',
    `Cancel a setup intent.

Args:
  - setup_intent_id: The SetupIntent ID

Returns:
  The canceled SetupIntent.`,
    {
      setup_intent_id: z.string().describe('SetupIntent ID'),
    },
    async ({ setup_intent_id }) => {
      try {
        const si = await client.cancelSetupIntent(setup_intent_id);
        return formatSuccessResponse('SetupIntent canceled', si);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  // ===========================================================================
  // Charges
  // ===========================================================================

  server.tool(
    'stripe_list_charges',
    `List charges with pagination.

Args:
  - limit: Number of results (1-100)
  - starting_after: Charge ID for pagination
  - customer: Filter by customer ID
  - payment_intent: Filter by PaymentIntent ID

Returns:
  List of charges`,
    {
      limit: z.number().int().min(1).max(100).default(10),
      starting_after: z.string().optional(),
      customer: z.string().optional(),
      payment_intent: z.string().optional(),
    },
    async ({ limit, starting_after, customer, payment_intent }) => {
      try {
        const result = await client.listCharges({ limit, starting_after, customer, payment_intent });
        return formatJsonResponse({
          charges: result.data,
          hasMore: result.has_more,
          count: result.data.length,
        });
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_get_charge',
    `Get a charge by ID.

Args:
  - charge_id: The Charge ID (ch_...)

Returns:
  The charge details.`,
    {
      charge_id: z.string().describe('Charge ID'),
    },
    async ({ charge_id }) => {
      try {
        const charge = await client.getCharge(charge_id);
        return formatJsonResponse(charge);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_update_charge',
    `Update a charge's description or metadata.

Args:
  - charge_id: The Charge ID
  - description: New description
  - metadata: New metadata

Returns:
  The updated charge.`,
    {
      charge_id: z.string().describe('Charge ID'),
      description: z.string().optional(),
      metadata: z.record(z.string(), z.string()).optional(),
    },
    async ({ charge_id, ...input }) => {
      try {
        const charge = await client.updateCharge(charge_id, input);
        return formatSuccessResponse('Charge updated', charge);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_search_charges',
    `Search charges using Stripe search syntax.

Query examples:
  - status:"succeeded"
  - customer:"cus_xxx"
  - amount>1000

Args:
  - query: Search query
  - limit: Maximum results

Returns:
  List of matching charges.`,
    {
      query: z.string().describe('Search query'),
      limit: z.number().int().min(1).max(100).default(10),
    },
    async ({ query, limit }) => {
      try {
        const result = await client.searchCharges({ query, limit });
        return formatJsonResponse({
          charges: result.data,
          hasMore: result.has_more,
          count: result.data.length,
        });
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  // ===========================================================================
  // Refunds
  // ===========================================================================

  server.tool(
    'stripe_list_refunds',
    `List refunds with pagination.

Args:
  - limit: Number of results (1-100)
  - starting_after: Refund ID for pagination
  - charge: Filter by charge ID
  - payment_intent: Filter by PaymentIntent ID

Returns:
  List of refunds`,
    {
      limit: z.number().int().min(1).max(100).default(10),
      starting_after: z.string().optional(),
      charge: z.string().optional(),
      payment_intent: z.string().optional(),
    },
    async ({ limit, starting_after, charge, payment_intent }) => {
      try {
        const result = await client.listRefunds({ limit, starting_after, charge, payment_intent });
        return formatJsonResponse({
          refunds: result.data,
          hasMore: result.has_more,
          count: result.data.length,
        });
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_get_refund',
    `Get a refund by ID.

Args:
  - refund_id: The Refund ID (re_...)

Returns:
  The refund details.`,
    {
      refund_id: z.string().describe('Refund ID'),
    },
    async ({ refund_id }) => {
      try {
        const refund = await client.getRefund(refund_id);
        return formatJsonResponse(refund);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_create_refund',
    `Create a refund for a charge or payment intent.

Args:
  - charge: Charge ID to refund (or use payment_intent)
  - payment_intent: PaymentIntent ID to refund (or use charge)
  - amount: Amount to refund in cents (optional, full amount if not specified)
  - reason: Reason for refund (duplicate, fraudulent, requested_by_customer)
  - metadata: Custom metadata

Returns:
  The created refund.`,
    {
      charge: z.string().optional().describe('Charge ID'),
      payment_intent: z.string().optional().describe('PaymentIntent ID'),
      amount: z.number().int().positive().optional().describe('Amount in cents'),
      reason: z.enum(['duplicate', 'fraudulent', 'requested_by_customer']).optional(),
      metadata: z.record(z.string(), z.string()).optional(),
    },
    async (input) => {
      try {
        const refund = await client.createRefund(input);
        return formatSuccessResponse('Refund created', refund);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_cancel_refund',
    `Cancel a refund (only possible if not yet processed).

Args:
  - refund_id: The Refund ID

Returns:
  The canceled refund.`,
    {
      refund_id: z.string().describe('Refund ID'),
    },
    async ({ refund_id }) => {
      try {
        const refund = await client.cancelRefund(refund_id);
        return formatSuccessResponse('Refund canceled', refund);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  // ===========================================================================
  // Payment Methods
  // ===========================================================================

  server.tool(
    'stripe_list_payment_methods',
    `List payment methods for a customer.

Args:
  - customer: Customer ID (required)
  - type: Payment method type (e.g., "card")
  - limit: Number of results

Returns:
  List of payment methods`,
    {
      customer: z.string().describe('Customer ID'),
      type: z.string().optional().describe('Payment method type'),
      limit: z.number().int().min(1).max(100).default(10),
    },
    async ({ customer, type, limit }) => {
      try {
        const result = await client.listPaymentMethods({ customer, type, limit });
        return formatJsonResponse({
          paymentMethods: result.data,
          hasMore: result.has_more,
          count: result.data.length,
        });
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_get_payment_method',
    `Get a payment method by ID.

Args:
  - payment_method_id: The PaymentMethod ID (pm_...)

Returns:
  The payment method details.`,
    {
      payment_method_id: z.string().describe('PaymentMethod ID'),
    },
    async ({ payment_method_id }) => {
      try {
        const pm = await client.getPaymentMethod(payment_method_id);
        return formatJsonResponse(pm);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_attach_payment_method',
    `Attach a payment method to a customer.

Args:
  - payment_method_id: The PaymentMethod ID
  - customer: Customer ID to attach to

Returns:
  The attached payment method.`,
    {
      payment_method_id: z.string().describe('PaymentMethod ID'),
      customer: z.string().describe('Customer ID'),
    },
    async ({ payment_method_id, customer }) => {
      try {
        const pm = await client.attachPaymentMethod(payment_method_id, customer);
        return formatSuccessResponse('PaymentMethod attached', pm);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_detach_payment_method',
    `Detach a payment method from its customer.

Args:
  - payment_method_id: The PaymentMethod ID

Returns:
  The detached payment method.`,
    {
      payment_method_id: z.string().describe('PaymentMethod ID'),
    },
    async ({ payment_method_id }) => {
      try {
        const pm = await client.detachPaymentMethod(payment_method_id);
        return formatSuccessResponse('PaymentMethod detached', pm);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  // ===========================================================================
  // Disputes
  // ===========================================================================

  server.tool(
    'stripe_list_disputes',
    `List disputes with pagination.

Args:
  - limit: Number of results (1-100)
  - starting_after: Dispute ID for pagination
  - charge: Filter by charge ID
  - payment_intent: Filter by PaymentIntent ID

Returns:
  List of disputes`,
    {
      limit: z.number().int().min(1).max(100).default(10),
      starting_after: z.string().optional(),
      charge: z.string().optional(),
      payment_intent: z.string().optional(),
    },
    async ({ limit, starting_after, charge, payment_intent }) => {
      try {
        const result = await client.listDisputes({ limit, starting_after, charge, payment_intent });
        return formatJsonResponse({
          disputes: result.data,
          hasMore: result.has_more,
          count: result.data.length,
        });
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_get_dispute',
    `Get a dispute by ID.

Args:
  - dispute_id: The Dispute ID (dp_...)

Returns:
  The dispute details.`,
    {
      dispute_id: z.string().describe('Dispute ID'),
    },
    async ({ dispute_id }) => {
      try {
        const dispute = await client.getDispute(dispute_id);
        return formatJsonResponse(dispute);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_close_dispute',
    `Close a dispute (accept the dispute and stop contesting).

Args:
  - dispute_id: The Dispute ID

Returns:
  The closed dispute.`,
    {
      dispute_id: z.string().describe('Dispute ID'),
    },
    async ({ dispute_id }) => {
      try {
        const dispute = await client.closeDispute(dispute_id);
        return formatSuccessResponse('Dispute closed', dispute);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );
}
