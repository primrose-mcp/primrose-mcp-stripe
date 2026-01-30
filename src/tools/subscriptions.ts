/**
 * Subscription Tools
 *
 * MCP tools for Stripe subscriptions, subscription items, plans, and related billing.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { StripeClient } from '../client.js';
import { formatErrorResponse, formatJsonResponse, formatSuccessResponse } from '../utils/formatters.js';

/**
 * Register all subscription related tools
 */
export function registerSubscriptionTools(server: McpServer, client: StripeClient): void {
  // ===========================================================================
  // Subscriptions
  // ===========================================================================

  server.tool(
    'stripe_list_subscriptions',
    `List subscriptions with pagination.

Args:
  - limit: Number of results (1-100)
  - starting_after: Subscription ID for pagination
  - customer: Filter by customer ID
  - price: Filter by price ID
  - status: Filter by status (active, past_due, canceled, etc.)

Returns:
  List of subscriptions`,
    {
      limit: z.number().int().min(1).max(100).default(10),
      starting_after: z.string().optional(),
      customer: z.string().optional(),
      price: z.string().optional(),
      status: z
        .enum(['active', 'past_due', 'canceled', 'unpaid', 'incomplete', 'incomplete_expired', 'trialing', 'paused', 'all'])
        .optional(),
    },
    async ({ limit, starting_after, customer, price, status }) => {
      try {
        const result = await client.listSubscriptions({ limit, starting_after, customer, price, status });
        return formatJsonResponse({
          subscriptions: result.data,
          hasMore: result.has_more,
          count: result.data.length,
        });
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_get_subscription',
    `Get a subscription by ID.

Args:
  - subscription_id: The Subscription ID (sub_...)

Returns:
  The subscription details.`,
    {
      subscription_id: z.string().describe('Subscription ID'),
    },
    async ({ subscription_id }) => {
      try {
        const subscription = await client.getSubscription(subscription_id);
        return formatJsonResponse(subscription);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_create_subscription',
    `Create a new subscription.

Args:
  - customer: Customer ID (required)
  - items: Array of { price: "price_id", quantity?: number } (required)
  - default_payment_method: Payment method ID
  - collection_method: "charge_automatically" or "send_invoice"
  - days_until_due: Days until invoice is due (for send_invoice)
  - metadata: Custom metadata
  - trial_period_days: Number of trial days
  - cancel_at_period_end: Whether to cancel at period end

Returns:
  The created subscription.`,
    {
      customer: z.string().describe('Customer ID'),
      items: z
        .array(
          z.object({
            price: z.string(),
            quantity: z.number().int().optional(),
          })
        )
        .describe('Subscription items'),
      default_payment_method: z.string().optional(),
      collection_method: z.enum(['charge_automatically', 'send_invoice']).optional(),
      days_until_due: z.number().int().optional(),
      metadata: z.record(z.string(), z.string()).optional(),
      trial_period_days: z.number().int().optional(),
      cancel_at_period_end: z.boolean().optional(),
    },
    async (input) => {
      try {
        const subscription = await client.createSubscription(input);
        return formatSuccessResponse('Subscription created', subscription);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_update_subscription',
    `Update a subscription.

Args:
  - subscription_id: The Subscription ID
  - items: New items array (to change plans/quantities)
  - default_payment_method: New payment method
  - metadata: New metadata
  - cancel_at_period_end: Whether to cancel at period end
  - proration_behavior: "create_prorations", "none", or "always_invoice"

Returns:
  The updated subscription.`,
    {
      subscription_id: z.string().describe('Subscription ID'),
      items: z
        .array(
          z.object({
            id: z.string().optional(),
            price: z.string().optional(),
            quantity: z.number().int().optional(),
            deleted: z.boolean().optional(),
          })
        )
        .optional(),
      default_payment_method: z.string().optional(),
      metadata: z.record(z.string(), z.string()).optional(),
      cancel_at_period_end: z.boolean().optional(),
      proration_behavior: z.enum(['create_prorations', 'none', 'always_invoice']).optional(),
    },
    async ({ subscription_id, ...input }) => {
      try {
        const subscription = await client.updateSubscription(subscription_id, input);
        return formatSuccessResponse('Subscription updated', subscription);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_cancel_subscription',
    `Cancel a subscription.

Args:
  - subscription_id: The Subscription ID
  - invoice_now: Generate final invoice immediately
  - prorate: Prorate the cancellation

Returns:
  The canceled subscription.`,
    {
      subscription_id: z.string().describe('Subscription ID'),
      invoice_now: z.boolean().optional(),
      prorate: z.boolean().optional(),
    },
    async ({ subscription_id, invoice_now, prorate }) => {
      try {
        const subscription = await client.cancelSubscription(subscription_id, { invoice_now, prorate });
        return formatSuccessResponse('Subscription canceled', subscription);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_resume_subscription',
    `Resume a paused subscription.

Args:
  - subscription_id: The Subscription ID

Returns:
  The resumed subscription.`,
    {
      subscription_id: z.string().describe('Subscription ID'),
    },
    async ({ subscription_id }) => {
      try {
        const subscription = await client.resumeSubscription(subscription_id);
        return formatSuccessResponse('Subscription resumed', subscription);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_search_subscriptions',
    `Search subscriptions using Stripe search syntax.

Query examples:
  - status:"active"
  - customer:"cus_xxx"
  - metadata["plan"]:"premium"

Args:
  - query: Search query
  - limit: Maximum results

Returns:
  List of matching subscriptions.`,
    {
      query: z.string().describe('Search query'),
      limit: z.number().int().min(1).max(100).default(10),
    },
    async ({ query, limit }) => {
      try {
        const result = await client.searchSubscriptions({ query, limit });
        return formatJsonResponse({
          subscriptions: result.data,
          hasMore: result.has_more,
          count: result.data.length,
        });
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  // ===========================================================================
  // Subscription Items
  // ===========================================================================

  server.tool(
    'stripe_list_subscription_items',
    `List items in a subscription.

Args:
  - subscription: Subscription ID (required)
  - limit: Number of results

Returns:
  List of subscription items`,
    {
      subscription: z.string().describe('Subscription ID'),
      limit: z.number().int().min(1).max(100).default(10),
    },
    async ({ subscription, limit }) => {
      try {
        const result = await client.listSubscriptionItems({ subscription, limit });
        return formatJsonResponse({
          items: result.data,
          hasMore: result.has_more,
          count: result.data.length,
        });
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_get_subscription_item',
    `Get a subscription item by ID.

Args:
  - subscription_item_id: The Subscription Item ID (si_...)

Returns:
  The subscription item details.`,
    {
      subscription_item_id: z.string().describe('Subscription Item ID'),
    },
    async ({ subscription_item_id }) => {
      try {
        const item = await client.getSubscriptionItem(subscription_item_id);
        return formatJsonResponse(item);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_create_subscription_item',
    `Add an item to an existing subscription.

Args:
  - subscription: Subscription ID (required)
  - price: Price ID (required)
  - quantity: Quantity
  - metadata: Custom metadata

Returns:
  The created subscription item.`,
    {
      subscription: z.string().describe('Subscription ID'),
      price: z.string().describe('Price ID'),
      quantity: z.number().int().optional(),
      metadata: z.record(z.string(), z.string()).optional(),
    },
    async (input) => {
      try {
        const item = await client.createSubscriptionItem(input);
        return formatSuccessResponse('Subscription item created', item);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_update_subscription_item',
    `Update a subscription item.

Args:
  - subscription_item_id: The Subscription Item ID
  - price: New price ID
  - quantity: New quantity
  - metadata: New metadata

Returns:
  The updated subscription item.`,
    {
      subscription_item_id: z.string().describe('Subscription Item ID'),
      price: z.string().optional(),
      quantity: z.number().int().optional(),
      metadata: z.record(z.string(), z.string()).optional(),
    },
    async ({ subscription_item_id, ...input }) => {
      try {
        const item = await client.updateSubscriptionItem(subscription_item_id, input);
        return formatSuccessResponse('Subscription item updated', item);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_delete_subscription_item',
    `Remove an item from a subscription.

Args:
  - subscription_item_id: The Subscription Item ID

Returns:
  Confirmation of deletion.`,
    {
      subscription_item_id: z.string().describe('Subscription Item ID'),
    },
    async ({ subscription_item_id }) => {
      try {
        const result = await client.deleteSubscriptionItem(subscription_item_id);
        return formatSuccessResponse(`Subscription item ${subscription_item_id} deleted`, result);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  // ===========================================================================
  // Plans (Legacy)
  // ===========================================================================

  server.tool(
    'stripe_list_plans',
    `List plans (legacy, use prices instead).

Args:
  - limit: Number of results
  - starting_after: Plan ID for pagination
  - active: Filter by active status
  - product: Filter by product ID

Returns:
  List of plans`,
    {
      limit: z.number().int().min(1).max(100).default(10),
      starting_after: z.string().optional(),
      active: z.boolean().optional(),
      product: z.string().optional(),
    },
    async ({ limit, starting_after, active, product }) => {
      try {
        const result = await client.listPlans({ limit, starting_after, active, product });
        return formatJsonResponse({
          plans: result.data,
          hasMore: result.has_more,
          count: result.data.length,
        });
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_get_plan',
    `Get a plan by ID (legacy, use prices instead).

Args:
  - plan_id: The Plan ID

Returns:
  The plan details.`,
    {
      plan_id: z.string().describe('Plan ID'),
    },
    async ({ plan_id }) => {
      try {
        const plan = await client.getPlan(plan_id);
        return formatJsonResponse(plan);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );
}
