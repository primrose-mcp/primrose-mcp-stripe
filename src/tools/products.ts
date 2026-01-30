/**
 * Product and Price Tools
 *
 * MCP tools for Stripe products and prices management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { StripeClient } from '../client.js';
import { formatErrorResponse, formatJsonResponse, formatSuccessResponse } from '../utils/formatters.js';

/**
 * Register all product and price related tools
 */
export function registerProductTools(server: McpServer, client: StripeClient): void {
  // ===========================================================================
  // Products
  // ===========================================================================

  server.tool(
    'stripe_list_products',
    `List products with pagination.

Args:
  - limit: Number of results (1-100)
  - starting_after: Product ID for pagination
  - active: Filter by active status

Returns:
  List of products`,
    {
      limit: z.number().int().min(1).max(100).default(10),
      starting_after: z.string().optional(),
      active: z.boolean().optional(),
    },
    async ({ limit, starting_after, active }) => {
      try {
        const result = await client.listProducts({ limit, starting_after, active });
        return formatJsonResponse({
          products: result.data,
          hasMore: result.has_more,
          count: result.data.length,
        });
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_get_product',
    `Get a product by ID.

Args:
  - product_id: The Product ID (prod_...)

Returns:
  The product details.`,
    {
      product_id: z.string().describe('Product ID'),
    },
    async ({ product_id }) => {
      try {
        const product = await client.getProduct(product_id);
        return formatJsonResponse(product);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_create_product',
    `Create a new product.

Args:
  - name: Product name (required)
  - description: Product description
  - active: Whether the product is active
  - metadata: Custom metadata
  - images: Array of image URLs
  - url: Product URL

Returns:
  The created product.`,
    {
      name: z.string().describe('Product name'),
      description: z.string().optional(),
      active: z.boolean().optional(),
      metadata: z.record(z.string(), z.string()).optional(),
      images: z.array(z.string()).optional(),
      url: z.string().optional(),
    },
    async (input) => {
      try {
        const product = await client.createProduct(input);
        return formatSuccessResponse('Product created', product);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_update_product',
    `Update a product.

Args:
  - product_id: The Product ID
  - name: New name
  - description: New description
  - active: New active status
  - metadata: New metadata
  - images: New image URLs

Returns:
  The updated product.`,
    {
      product_id: z.string().describe('Product ID'),
      name: z.string().optional(),
      description: z.string().optional(),
      active: z.boolean().optional(),
      metadata: z.record(z.string(), z.string()).optional(),
      images: z.array(z.string()).optional(),
    },
    async ({ product_id, ...input }) => {
      try {
        const product = await client.updateProduct(product_id, input);
        return formatSuccessResponse('Product updated', product);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_delete_product',
    `Delete a product.

Args:
  - product_id: The Product ID

Returns:
  Confirmation of deletion.`,
    {
      product_id: z.string().describe('Product ID'),
    },
    async ({ product_id }) => {
      try {
        const result = await client.deleteProduct(product_id);
        return formatSuccessResponse(`Product ${product_id} deleted`, result);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_search_products',
    `Search products using Stripe search syntax.

Query examples:
  - name~"Premium"
  - active:"true"
  - metadata["type"]:"subscription"

Args:
  - query: Search query
  - limit: Maximum results

Returns:
  List of matching products.`,
    {
      query: z.string().describe('Search query'),
      limit: z.number().int().min(1).max(100).default(10),
    },
    async ({ query, limit }) => {
      try {
        const result = await client.searchProducts({ query, limit });
        return formatJsonResponse({
          products: result.data,
          hasMore: result.has_more,
          count: result.data.length,
        });
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  // ===========================================================================
  // Prices
  // ===========================================================================

  server.tool(
    'stripe_list_prices',
    `List prices with pagination.

Args:
  - limit: Number of results (1-100)
  - starting_after: Price ID for pagination
  - active: Filter by active status
  - product: Filter by product ID
  - type: Filter by type ("one_time" or "recurring")

Returns:
  List of prices`,
    {
      limit: z.number().int().min(1).max(100).default(10),
      starting_after: z.string().optional(),
      active: z.boolean().optional(),
      product: z.string().optional(),
      type: z.enum(['one_time', 'recurring']).optional(),
    },
    async ({ limit, starting_after, active, product, type }) => {
      try {
        const result = await client.listPrices({ limit, starting_after, active, product, type });
        return formatJsonResponse({
          prices: result.data,
          hasMore: result.has_more,
          count: result.data.length,
        });
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_get_price',
    `Get a price by ID.

Args:
  - price_id: The Price ID (price_...)

Returns:
  The price details.`,
    {
      price_id: z.string().describe('Price ID'),
    },
    async ({ price_id }) => {
      try {
        const price = await client.getPrice(price_id);
        return formatJsonResponse(price);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_create_price',
    `Create a new price for a product.

Args:
  - product: Product ID (required)
  - currency: Three-letter currency code (required)
  - unit_amount: Price in cents
  - recurring: For subscriptions - { interval: "day"|"week"|"month"|"year", interval_count?: number }
  - active: Whether the price is active
  - nickname: A brief description
  - metadata: Custom metadata

Returns:
  The created price.`,
    {
      product: z.string().describe('Product ID'),
      currency: z.string().length(3).describe('Currency code'),
      unit_amount: z.number().int().optional().describe('Amount in cents'),
      recurring: z
        .object({
          interval: z.enum(['day', 'week', 'month', 'year']),
          interval_count: z.number().int().optional(),
        })
        .optional(),
      active: z.boolean().optional(),
      nickname: z.string().optional(),
      metadata: z.record(z.string(), z.string()).optional(),
    },
    async (input) => {
      try {
        const price = await client.createPrice(input);
        return formatSuccessResponse('Price created', price);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_update_price',
    `Update a price (only active, nickname, and metadata can be updated).

Args:
  - price_id: The Price ID
  - active: New active status
  - nickname: New nickname
  - metadata: New metadata

Returns:
  The updated price.`,
    {
      price_id: z.string().describe('Price ID'),
      active: z.boolean().optional(),
      nickname: z.string().optional(),
      metadata: z.record(z.string(), z.string()).optional(),
    },
    async ({ price_id, ...input }) => {
      try {
        const price = await client.updatePrice(price_id, input);
        return formatSuccessResponse('Price updated', price);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  server.tool(
    'stripe_search_prices',
    `Search prices using Stripe search syntax.

Query examples:
  - product:"prod_xxx"
  - active:"true"
  - type:"recurring"

Args:
  - query: Search query
  - limit: Maximum results

Returns:
  List of matching prices.`,
    {
      query: z.string().describe('Search query'),
      limit: z.number().int().min(1).max(100).default(10),
    },
    async ({ query, limit }) => {
      try {
        const result = await client.searchPrices({ query, limit });
        return formatJsonResponse({
          prices: result.data,
          hasMore: result.has_more,
          count: result.data.length,
        });
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );
}
