/**
 * Billing Tools
 *
 * MCP tools for Stripe coupons, promotion codes, tax rates, and checkout sessions.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { StripeClient } from '../client.js';
import { formatErrorResponse, formatJsonResponse, formatSuccessResponse } from '../utils/formatters.js';

/**
 * Register all billing related tools
 */
export function registerBillingTools(server: McpServer, client: StripeClient): void {
  // ===========================================================================
  // Coupons
  // ===========================================================================

  server.tool(
    'stripe_list_coupons',
    `List coupons with pagination.

Args:
  - limit: Number of results (1-100)
  - starting_after: Coupon ID for pagination

Returns:
  List of coupons`,
    {
      limit: z.number().int().min(1).max(100).default(10),
      starting_after: z.string().optional(),
    },
    async ({ limit, starting_after }) => {
      try {
        const result = await client.listCoupons({ limit, starting_after });
        return formatJsonResponse({
          coupons: result.data,
          hasMore: result.has_more,
          count: result.data.length,
        });
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_get_coupon',
    `Get a coupon by ID.

Args:
  - coupon_id: The Coupon ID

Returns:
  The coupon details.`,
    {
      coupon_id: z.string().describe('Coupon ID'),
    },
    async ({ coupon_id }) => {
      try {
        const coupon = await client.getCoupon(coupon_id);
        return formatJsonResponse(coupon);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_create_coupon',
    `Create a new coupon.

Args:
  - id: Custom coupon ID (optional)
  - percent_off: Percentage discount (use this OR amount_off)
  - amount_off: Fixed amount discount in cents (use this OR percent_off)
  - currency: Currency for amount_off
  - duration: "forever", "once", or "repeating"
  - duration_in_months: Months for repeating coupons
  - max_redemptions: Maximum times coupon can be used
  - name: Coupon name
  - redeem_by: Unix timestamp expiration date
  - metadata: Custom metadata

Returns:
  The created coupon.`,
    {
      id: z.string().optional(),
      percent_off: z.number().optional(),
      amount_off: z.number().int().optional(),
      currency: z.string().optional(),
      duration: z.enum(['forever', 'once', 'repeating']),
      duration_in_months: z.number().int().optional(),
      max_redemptions: z.number().int().optional(),
      name: z.string().optional(),
      redeem_by: z.number().int().optional(),
      metadata: z.record(z.string(), z.string()).optional(),
    },
    async (input) => {
      try {
        const coupon = await client.createCoupon(input);
        return formatSuccessResponse('Coupon created', coupon);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_update_coupon',
    `Update a coupon.

Args:
  - coupon_id: The Coupon ID
  - name: New name
  - metadata: New metadata

Returns:
  The updated coupon.`,
    {
      coupon_id: z.string().describe('Coupon ID'),
      name: z.string().optional(),
      metadata: z.record(z.string(), z.string()).optional(),
    },
    async ({ coupon_id, ...input }) => {
      try {
        const coupon = await client.updateCoupon(coupon_id, input);
        return formatSuccessResponse('Coupon updated', coupon);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_delete_coupon',
    `Delete a coupon.

Args:
  - coupon_id: The Coupon ID

Returns:
  Confirmation of deletion.`,
    {
      coupon_id: z.string().describe('Coupon ID'),
    },
    async ({ coupon_id }) => {
      try {
        const result = await client.deleteCoupon(coupon_id);
        return formatSuccessResponse(`Coupon ${coupon_id} deleted`, result);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  // ===========================================================================
  // Promotion Codes
  // ===========================================================================

  server.tool(
    'stripe_list_promotion_codes',
    `List promotion codes with pagination.

Args:
  - limit: Number of results
  - starting_after: Promotion code ID for pagination
  - active: Filter by active status
  - coupon: Filter by coupon ID
  - code: Filter by exact code

Returns:
  List of promotion codes`,
    {
      limit: z.number().int().min(1).max(100).default(10),
      starting_after: z.string().optional(),
      active: z.boolean().optional(),
      coupon: z.string().optional(),
      code: z.string().optional(),
    },
    async ({ limit, starting_after, active, coupon, code }) => {
      try {
        const result = await client.listPromotionCodes({ limit, starting_after, active, coupon, code });
        return formatJsonResponse({
          promotionCodes: result.data,
          hasMore: result.has_more,
          count: result.data.length,
        });
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_get_promotion_code',
    `Get a promotion code by ID.

Args:
  - promotion_code_id: The Promotion Code ID (promo_...)

Returns:
  The promotion code details.`,
    {
      promotion_code_id: z.string().describe('Promotion Code ID'),
    },
    async ({ promotion_code_id }) => {
      try {
        const promo = await client.getPromotionCode(promotion_code_id);
        return formatJsonResponse(promo);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_create_promotion_code',
    `Create a promotion code for a coupon.

Args:
  - coupon: Coupon ID (required)
  - code: Custom code string (optional, auto-generated if not provided)
  - active: Whether the code is active
  - customer: Restrict to specific customer
  - expires_at: Unix timestamp expiration
  - max_redemptions: Maximum redemptions
  - metadata: Custom metadata

Returns:
  The created promotion code.`,
    {
      coupon: z.string().describe('Coupon ID'),
      code: z.string().optional(),
      active: z.boolean().optional(),
      customer: z.string().optional(),
      expires_at: z.number().int().optional(),
      max_redemptions: z.number().int().optional(),
      metadata: z.record(z.string(), z.string()).optional(),
    },
    async (input) => {
      try {
        const promo = await client.createPromotionCode(input);
        return formatSuccessResponse('Promotion code created', promo);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_update_promotion_code',
    `Update a promotion code.

Args:
  - promotion_code_id: The Promotion Code ID
  - active: New active status
  - metadata: New metadata

Returns:
  The updated promotion code.`,
    {
      promotion_code_id: z.string().describe('Promotion Code ID'),
      active: z.boolean().optional(),
      metadata: z.record(z.string(), z.string()).optional(),
    },
    async ({ promotion_code_id, ...input }) => {
      try {
        const promo = await client.updatePromotionCode(promotion_code_id, input);
        return formatSuccessResponse('Promotion code updated', promo);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  // ===========================================================================
  // Tax Rates
  // ===========================================================================

  server.tool(
    'stripe_list_tax_rates',
    `List tax rates with pagination.

Args:
  - limit: Number of results
  - starting_after: Tax rate ID for pagination
  - active: Filter by active status

Returns:
  List of tax rates`,
    {
      limit: z.number().int().min(1).max(100).default(10),
      starting_after: z.string().optional(),
      active: z.boolean().optional(),
    },
    async ({ limit, starting_after, active }) => {
      try {
        const result = await client.listTaxRates({ limit, starting_after, active });
        return formatJsonResponse({
          taxRates: result.data,
          hasMore: result.has_more,
          count: result.data.length,
        });
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_get_tax_rate',
    `Get a tax rate by ID.

Args:
  - tax_rate_id: The Tax Rate ID (txr_...)

Returns:
  The tax rate details.`,
    {
      tax_rate_id: z.string().describe('Tax Rate ID'),
    },
    async ({ tax_rate_id }) => {
      try {
        const taxRate = await client.getTaxRate(tax_rate_id);
        return formatJsonResponse(taxRate);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_create_tax_rate',
    `Create a new tax rate.

Args:
  - display_name: Display name (required)
  - percentage: Tax percentage (required)
  - inclusive: Whether tax is inclusive (required)
  - active: Whether tax rate is active
  - country: Country code
  - description: Description
  - jurisdiction: Jurisdiction name
  - state: State code
  - metadata: Custom metadata

Returns:
  The created tax rate.`,
    {
      display_name: z.string().describe('Display name'),
      percentage: z.number().describe('Tax percentage'),
      inclusive: z.boolean().describe('Tax inclusive'),
      active: z.boolean().optional(),
      country: z.string().optional(),
      description: z.string().optional(),
      jurisdiction: z.string().optional(),
      state: z.string().optional(),
      metadata: z.record(z.string(), z.string()).optional(),
    },
    async (input) => {
      try {
        const taxRate = await client.createTaxRate(input);
        return formatSuccessResponse('Tax rate created', taxRate);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_update_tax_rate',
    `Update a tax rate.

Args:
  - tax_rate_id: The Tax Rate ID
  - active: New active status
  - description: New description
  - display_name: New display name
  - metadata: New metadata

Returns:
  The updated tax rate.`,
    {
      tax_rate_id: z.string().describe('Tax Rate ID'),
      active: z.boolean().optional(),
      description: z.string().optional(),
      display_name: z.string().optional(),
      metadata: z.record(z.string(), z.string()).optional(),
    },
    async ({ tax_rate_id, ...input }) => {
      try {
        const taxRate = await client.updateTaxRate(tax_rate_id, input);
        return formatSuccessResponse('Tax rate updated', taxRate);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  // ===========================================================================
  // Checkout Sessions
  // ===========================================================================

  server.tool(
    'stripe_list_checkout_sessions',
    `List checkout sessions with pagination.

Args:
  - limit: Number of results
  - starting_after: Session ID for pagination
  - customer: Filter by customer ID
  - payment_intent: Filter by PaymentIntent ID
  - subscription: Filter by subscription ID

Returns:
  List of checkout sessions`,
    {
      limit: z.number().int().min(1).max(100).default(10),
      starting_after: z.string().optional(),
      customer: z.string().optional(),
      payment_intent: z.string().optional(),
      subscription: z.string().optional(),
    },
    async ({ limit, starting_after, customer, payment_intent, subscription }) => {
      try {
        const result = await client.listCheckoutSessions({
          limit,
          starting_after,
          customer,
          payment_intent,
          subscription,
        });
        return formatJsonResponse({
          sessions: result.data,
          hasMore: result.has_more,
          count: result.data.length,
        });
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_get_checkout_session',
    `Get a checkout session by ID.

Args:
  - session_id: The Checkout Session ID (cs_...)

Returns:
  The checkout session details.`,
    {
      session_id: z.string().describe('Checkout Session ID'),
    },
    async ({ session_id }) => {
      try {
        const session = await client.getCheckoutSession(session_id);
        return formatJsonResponse(session);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_create_checkout_session',
    `Create a checkout session for hosted payment page.

Args:
  - mode: "payment", "setup", or "subscription" (required)
  - success_url: Redirect URL after success
  - cancel_url: Redirect URL after cancel
  - line_items: Array of items to purchase
  - customer: Existing customer ID
  - customer_email: Customer email (for new customers)
  - metadata: Custom metadata
  - payment_method_types: Allowed payment methods
  - allow_promotion_codes: Allow promo codes

Returns:
  The created checkout session with URL.`,
    {
      mode: z.enum(['payment', 'setup', 'subscription']),
      success_url: z.string().optional(),
      cancel_url: z.string().optional(),
      line_items: z
        .array(
          z.object({
            price: z.string().optional(),
            price_data: z
              .object({
                currency: z.string(),
                product: z.string().optional(),
                product_data: z
                  .object({
                    name: z.string(),
                    description: z.string().optional(),
                  })
                  .optional(),
                unit_amount: z.number().int().optional(),
                recurring: z
                  .object({
                    interval: z.enum(['day', 'week', 'month', 'year']),
                  })
                  .optional(),
              })
              .optional(),
            quantity: z.number().int().optional(),
          })
        )
        .optional(),
      customer: z.string().optional(),
      customer_email: z.string().optional(),
      metadata: z.record(z.string(), z.string()).optional(),
      payment_method_types: z.array(z.string()).optional(),
      allow_promotion_codes: z.boolean().optional(),
    },
    async (input) => {
      try {
        const session = await client.createCheckoutSession(input);
        return formatSuccessResponse('Checkout session created', {
          id: session.id,
          url: session.url,
          status: session.status,
          payment_status: session.payment_status,
        });
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_expire_checkout_session',
    `Expire a checkout session.

Args:
  - session_id: The Checkout Session ID

Returns:
  The expired session.`,
    {
      session_id: z.string().describe('Checkout Session ID'),
    },
    async ({ session_id }) => {
      try {
        const session = await client.expireCheckoutSession(session_id);
        return formatSuccessResponse('Checkout session expired', session);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );
}
