/**
 * Customer Tools
 *
 * MCP tools for Stripe customer management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { StripeClient } from '../client.js';
import { formatErrorResponse, formatJsonResponse, formatSuccessResponse } from '../utils/formatters.js';

/**
 * Register all customer-related tools
 */
export function registerCustomerTools(server: McpServer, client: StripeClient): void {
  // ===========================================================================
  // List Customers
  // ===========================================================================
  server.tool(
    'stripe_list_customers',
    `List customers from Stripe with pagination.

Returns a paginated list of customers. Use starting_after from the last customer to fetch the next page.

Args:
  - limit: Number of customers to return (1-100, default: 10)
  - starting_after: Customer ID to start after for pagination
  - email: Filter by email address

Returns:
  List of customers with pagination info`,
    {
      limit: z.number().int().min(1).max(100).default(10).describe('Number of customers to return'),
      starting_after: z.string().optional().describe('Customer ID for pagination'),
      email: z.string().optional().describe('Filter by email address'),
    },
    async ({ limit, starting_after, email }) => {
      try {
        const result = await client.listCustomers({ limit, starting_after, email });
        return formatJsonResponse({
          customers: result.data,
          hasMore: result.has_more,
          count: result.data.length,
        });
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  // ===========================================================================
  // Get Customer
  // ===========================================================================
  server.tool(
    'stripe_get_customer',
    `Get a single customer by ID.

Args:
  - customer_id: The Stripe customer ID (cus_...)

Returns:
  The customer record with all available fields.`,
    {
      customer_id: z.string().describe('Stripe customer ID'),
    },
    async ({ customer_id }) => {
      try {
        const customer = await client.getCustomer(customer_id);
        return formatJsonResponse(customer);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  // ===========================================================================
  // Create Customer
  // ===========================================================================
  server.tool(
    'stripe_create_customer',
    `Create a new customer in Stripe.

Args:
  - email: Email address
  - name: Customer name
  - phone: Phone number
  - description: Description of the customer
  - metadata: Key-value pairs for custom data

Returns:
  The created customer record.`,
    {
      email: z.string().email().optional().describe('Email address'),
      name: z.string().optional().describe('Customer name'),
      phone: z.string().optional().describe('Phone number'),
      description: z.string().optional().describe('Description'),
      metadata: z.record(z.string(), z.string()).optional().describe('Custom metadata'),
    },
    async (input) => {
      try {
        const customer = await client.createCustomer(input);
        return formatSuccessResponse('Customer created', customer);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  // ===========================================================================
  // Update Customer
  // ===========================================================================
  server.tool(
    'stripe_update_customer',
    `Update an existing customer.

Args:
  - customer_id: The Stripe customer ID to update
  - email: New email address
  - name: New name
  - phone: New phone number
  - description: New description
  - metadata: New metadata (replaces existing)

Returns:
  The updated customer record.`,
    {
      customer_id: z.string().describe('Stripe customer ID'),
      email: z.string().email().optional().describe('Email address'),
      name: z.string().optional().describe('Customer name'),
      phone: z.string().optional().describe('Phone number'),
      description: z.string().optional().describe('Description'),
      metadata: z.record(z.string(), z.string()).optional().describe('Custom metadata'),
    },
    async ({ customer_id, ...input }) => {
      try {
        const customer = await client.updateCustomer(customer_id, input);
        return formatSuccessResponse('Customer updated', customer);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  // ===========================================================================
  // Delete Customer
  // ===========================================================================
  server.tool(
    'stripe_delete_customer',
    `Delete a customer from Stripe.

Args:
  - customer_id: The Stripe customer ID to delete

Returns:
  Confirmation of deletion.`,
    {
      customer_id: z.string().describe('Stripe customer ID'),
    },
    async ({ customer_id }) => {
      try {
        const result = await client.deleteCustomer(customer_id);
        return formatSuccessResponse(`Customer ${customer_id} deleted`, result);
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  // ===========================================================================
  // Search Customers
  // ===========================================================================
  server.tool(
    'stripe_search_customers',
    `Search for customers using Stripe's search syntax.

Query syntax examples:
  - email:"test@example.com"
  - name~"John"
  - metadata["key"]:"value"
  - created>1609459200

Args:
  - query: Search query string
  - limit: Maximum results to return

Returns:
  List of matching customers.`,
    {
      query: z.string().describe('Search query'),
      limit: z.number().int().min(1).max(100).default(10).describe('Maximum results'),
    },
    async ({ query, limit }) => {
      try {
        const result = await client.searchCustomers({ query, limit });
        return formatJsonResponse({
          customers: result.data,
          hasMore: result.has_more,
          count: result.data.length,
        });
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );
}
