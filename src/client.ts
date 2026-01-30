/**
 * Stripe API Client
 *
 * Handles all HTTP communication with the Stripe API.
 *
 * MULTI-TENANT: This client receives credentials per-request via TenantCredentials,
 * allowing a single server to serve multiple tenants with different API keys.
 */

import type { TenantCredentials } from './types/env.js';
import type {
  StripeAccount,
  StripeBalance,
  StripeBalanceTransaction,
  StripeCharge,
  StripeCheckoutSession,
  StripeCoupon,
  StripeCustomer,
  StripeDispute,
  StripeError,
  StripeEvent,
  StripeInvoice,
  StripeInvoiceItem,
  StripeListResponse,
  StripePaymentIntent,
  StripePaymentMethod,
  StripePayout,
  StripePlan,
  StripePrice,
  StripeProduct,
  StripePromotionCode,
  StripeRefund,
  StripeSearchResponse,
  StripeSetupIntent,
  StripeSubscription,
  StripeSubscriptionItem,
  StripeTaxRate,
  StripeTransfer,
} from './types/stripe.js';
import { AuthenticationError, RateLimitError, StripeApiError } from './utils/errors.js';

// =============================================================================
// Configuration
// =============================================================================

const API_BASE_URL = 'https://api.stripe.com/v1';

// =============================================================================
// Stripe Client Interface
// =============================================================================

export interface StripeClient {
  // Connection
  testConnection(): Promise<{ connected: boolean; message: string }>;

  // Balance
  getBalance(): Promise<StripeBalance>;
  listBalanceTransactions(params?: {
    limit?: number;
    starting_after?: string;
    type?: string;
  }): Promise<StripeListResponse<StripeBalanceTransaction>>;
  getBalanceTransaction(id: string): Promise<StripeBalanceTransaction>;

  // Customers
  listCustomers(params?: {
    limit?: number;
    starting_after?: string;
    email?: string;
  }): Promise<StripeListResponse<StripeCustomer>>;
  getCustomer(id: string): Promise<StripeCustomer>;
  createCustomer(params: {
    email?: string;
    name?: string;
    phone?: string;
    description?: string;
    metadata?: Record<string, string>;
    address?: {
      line1?: string;
      line2?: string;
      city?: string;
      state?: string;
      postal_code?: string;
      country?: string;
    };
  }): Promise<StripeCustomer>;
  updateCustomer(
    id: string,
    params: {
      email?: string;
      name?: string;
      phone?: string;
      description?: string;
      metadata?: Record<string, string>;
    }
  ): Promise<StripeCustomer>;
  deleteCustomer(id: string): Promise<{ id: string; deleted: boolean }>;
  searchCustomers(params: {
    query: string;
    limit?: number;
  }): Promise<StripeSearchResponse<StripeCustomer>>;

  // Payment Intents
  listPaymentIntents(params?: {
    limit?: number;
    starting_after?: string;
    customer?: string;
  }): Promise<StripeListResponse<StripePaymentIntent>>;
  getPaymentIntent(id: string): Promise<StripePaymentIntent>;
  createPaymentIntent(params: {
    amount: number;
    currency: string;
    customer?: string;
    description?: string;
    metadata?: Record<string, string>;
    payment_method_types?: string[];
    capture_method?: 'automatic' | 'manual';
    confirm?: boolean;
  }): Promise<StripePaymentIntent>;
  updatePaymentIntent(
    id: string,
    params: {
      amount?: number;
      currency?: string;
      customer?: string;
      description?: string;
      metadata?: Record<string, string>;
    }
  ): Promise<StripePaymentIntent>;
  confirmPaymentIntent(id: string): Promise<StripePaymentIntent>;
  capturePaymentIntent(id: string, params?: { amount_to_capture?: number }): Promise<StripePaymentIntent>;
  cancelPaymentIntent(id: string): Promise<StripePaymentIntent>;
  searchPaymentIntents(params: {
    query: string;
    limit?: number;
  }): Promise<StripeSearchResponse<StripePaymentIntent>>;

  // Setup Intents
  listSetupIntents(params?: {
    limit?: number;
    starting_after?: string;
    customer?: string;
  }): Promise<StripeListResponse<StripeSetupIntent>>;
  getSetupIntent(id: string): Promise<StripeSetupIntent>;
  createSetupIntent(params: {
    customer?: string;
    description?: string;
    metadata?: Record<string, string>;
    payment_method_types?: string[];
    usage?: 'off_session' | 'on_session';
  }): Promise<StripeSetupIntent>;
  updateSetupIntent(
    id: string,
    params: {
      customer?: string;
      description?: string;
      metadata?: Record<string, string>;
    }
  ): Promise<StripeSetupIntent>;
  confirmSetupIntent(id: string): Promise<StripeSetupIntent>;
  cancelSetupIntent(id: string): Promise<StripeSetupIntent>;

  // Payment Methods
  listPaymentMethods(params: {
    customer: string;
    type?: string;
    limit?: number;
  }): Promise<StripeListResponse<StripePaymentMethod>>;
  getPaymentMethod(id: string): Promise<StripePaymentMethod>;
  attachPaymentMethod(id: string, customer: string): Promise<StripePaymentMethod>;
  detachPaymentMethod(id: string): Promise<StripePaymentMethod>;

  // Charges
  listCharges(params?: {
    limit?: number;
    starting_after?: string;
    customer?: string;
    payment_intent?: string;
  }): Promise<StripeListResponse<StripeCharge>>;
  getCharge(id: string): Promise<StripeCharge>;
  createCharge(params: {
    amount: number;
    currency: string;
    customer?: string;
    source?: string;
    description?: string;
    metadata?: Record<string, string>;
    capture?: boolean;
  }): Promise<StripeCharge>;
  updateCharge(
    id: string,
    params: {
      description?: string;
      metadata?: Record<string, string>;
    }
  ): Promise<StripeCharge>;
  captureCharge(id: string, params?: { amount?: number }): Promise<StripeCharge>;
  searchCharges(params: {
    query: string;
    limit?: number;
  }): Promise<StripeSearchResponse<StripeCharge>>;

  // Refunds
  listRefunds(params?: {
    limit?: number;
    starting_after?: string;
    charge?: string;
    payment_intent?: string;
  }): Promise<StripeListResponse<StripeRefund>>;
  getRefund(id: string): Promise<StripeRefund>;
  createRefund(params: {
    charge?: string;
    payment_intent?: string;
    amount?: number;
    reason?: 'duplicate' | 'fraudulent' | 'requested_by_customer';
    metadata?: Record<string, string>;
  }): Promise<StripeRefund>;
  updateRefund(
    id: string,
    params: {
      metadata?: Record<string, string>;
    }
  ): Promise<StripeRefund>;
  cancelRefund(id: string): Promise<StripeRefund>;

  // Disputes
  listDisputes(params?: {
    limit?: number;
    starting_after?: string;
    charge?: string;
    payment_intent?: string;
  }): Promise<StripeListResponse<StripeDispute>>;
  getDispute(id: string): Promise<StripeDispute>;
  updateDispute(
    id: string,
    params: {
      evidence?: Record<string, string>;
      metadata?: Record<string, string>;
      submit?: boolean;
    }
  ): Promise<StripeDispute>;
  closeDispute(id: string): Promise<StripeDispute>;

  // Products
  listProducts(params?: {
    limit?: number;
    starting_after?: string;
    active?: boolean;
  }): Promise<StripeListResponse<StripeProduct>>;
  getProduct(id: string): Promise<StripeProduct>;
  createProduct(params: {
    name: string;
    description?: string;
    active?: boolean;
    metadata?: Record<string, string>;
    images?: string[];
    url?: string;
  }): Promise<StripeProduct>;
  updateProduct(
    id: string,
    params: {
      name?: string;
      description?: string;
      active?: boolean;
      metadata?: Record<string, string>;
      images?: string[];
    }
  ): Promise<StripeProduct>;
  deleteProduct(id: string): Promise<{ id: string; deleted: boolean }>;
  searchProducts(params: {
    query: string;
    limit?: number;
  }): Promise<StripeSearchResponse<StripeProduct>>;

  // Prices
  listPrices(params?: {
    limit?: number;
    starting_after?: string;
    active?: boolean;
    product?: string;
    type?: 'one_time' | 'recurring';
  }): Promise<StripeListResponse<StripePrice>>;
  getPrice(id: string): Promise<StripePrice>;
  createPrice(params: {
    currency: string;
    product: string;
    unit_amount?: number;
    recurring?: {
      interval: 'day' | 'week' | 'month' | 'year';
      interval_count?: number;
    };
    active?: boolean;
    metadata?: Record<string, string>;
    nickname?: string;
  }): Promise<StripePrice>;
  updatePrice(
    id: string,
    params: {
      active?: boolean;
      metadata?: Record<string, string>;
      nickname?: string;
    }
  ): Promise<StripePrice>;
  searchPrices(params: {
    query: string;
    limit?: number;
  }): Promise<StripeSearchResponse<StripePrice>>;

  // Subscriptions
  listSubscriptions(params?: {
    limit?: number;
    starting_after?: string;
    customer?: string;
    price?: string;
    status?: 'active' | 'past_due' | 'canceled' | 'unpaid' | 'incomplete' | 'incomplete_expired' | 'trialing' | 'paused' | 'all';
  }): Promise<StripeListResponse<StripeSubscription>>;
  getSubscription(id: string): Promise<StripeSubscription>;
  createSubscription(params: {
    customer: string;
    items: Array<{ price: string; quantity?: number }>;
    default_payment_method?: string;
    collection_method?: 'charge_automatically' | 'send_invoice';
    days_until_due?: number;
    metadata?: Record<string, string>;
    trial_period_days?: number;
    cancel_at_period_end?: boolean;
  }): Promise<StripeSubscription>;
  updateSubscription(
    id: string,
    params: {
      items?: Array<{ id?: string; price?: string; quantity?: number; deleted?: boolean }>;
      default_payment_method?: string;
      metadata?: Record<string, string>;
      cancel_at_period_end?: boolean;
      proration_behavior?: 'create_prorations' | 'none' | 'always_invoice';
    }
  ): Promise<StripeSubscription>;
  cancelSubscription(id: string, params?: { invoice_now?: boolean; prorate?: boolean }): Promise<StripeSubscription>;
  resumeSubscription(id: string): Promise<StripeSubscription>;
  searchSubscriptions(params: {
    query: string;
    limit?: number;
  }): Promise<StripeSearchResponse<StripeSubscription>>;

  // Subscription Items
  listSubscriptionItems(params: {
    subscription: string;
    limit?: number;
  }): Promise<StripeListResponse<StripeSubscriptionItem>>;
  getSubscriptionItem(id: string): Promise<StripeSubscriptionItem>;
  createSubscriptionItem(params: {
    subscription: string;
    price: string;
    quantity?: number;
    metadata?: Record<string, string>;
  }): Promise<StripeSubscriptionItem>;
  updateSubscriptionItem(
    id: string,
    params: {
      price?: string;
      quantity?: number;
      metadata?: Record<string, string>;
    }
  ): Promise<StripeSubscriptionItem>;
  deleteSubscriptionItem(id: string): Promise<{ id: string; deleted: boolean }>;

  // Invoices
  listInvoices(params?: {
    limit?: number;
    starting_after?: string;
    customer?: string;
    subscription?: string;
    status?: 'draft' | 'open' | 'paid' | 'uncollectible' | 'void';
  }): Promise<StripeListResponse<StripeInvoice>>;
  getInvoice(id: string): Promise<StripeInvoice>;
  createInvoice(params: {
    customer: string;
    subscription?: string;
    description?: string;
    metadata?: Record<string, string>;
    auto_advance?: boolean;
    collection_method?: 'charge_automatically' | 'send_invoice';
    days_until_due?: number;
  }): Promise<StripeInvoice>;
  updateInvoice(
    id: string,
    params: {
      description?: string;
      metadata?: Record<string, string>;
      auto_advance?: boolean;
    }
  ): Promise<StripeInvoice>;
  deleteInvoice(id: string): Promise<{ id: string; deleted: boolean }>;
  finalizeInvoice(id: string): Promise<StripeInvoice>;
  payInvoice(id: string, params?: { payment_method?: string }): Promise<StripeInvoice>;
  sendInvoice(id: string): Promise<StripeInvoice>;
  voidInvoice(id: string): Promise<StripeInvoice>;
  markInvoiceUncollectible(id: string): Promise<StripeInvoice>;
  searchInvoices(params: {
    query: string;
    limit?: number;
  }): Promise<StripeSearchResponse<StripeInvoice>>;

  // Invoice Items
  listInvoiceItems(params?: {
    limit?: number;
    starting_after?: string;
    customer?: string;
    invoice?: string;
  }): Promise<StripeListResponse<StripeInvoiceItem>>;
  getInvoiceItem(id: string): Promise<StripeInvoiceItem>;
  createInvoiceItem(params: {
    customer: string;
    amount?: number;
    currency?: string;
    description?: string;
    invoice?: string;
    price?: string;
    quantity?: number;
    metadata?: Record<string, string>;
  }): Promise<StripeInvoiceItem>;
  updateInvoiceItem(
    id: string,
    params: {
      amount?: number;
      description?: string;
      metadata?: Record<string, string>;
      quantity?: number;
    }
  ): Promise<StripeInvoiceItem>;
  deleteInvoiceItem(id: string): Promise<{ id: string; deleted: boolean }>;

  // Coupons
  listCoupons(params?: {
    limit?: number;
    starting_after?: string;
  }): Promise<StripeListResponse<StripeCoupon>>;
  getCoupon(id: string): Promise<StripeCoupon>;
  createCoupon(params: {
    id?: string;
    percent_off?: number;
    amount_off?: number;
    currency?: string;
    duration: 'forever' | 'once' | 'repeating';
    duration_in_months?: number;
    max_redemptions?: number;
    name?: string;
    redeem_by?: number;
    metadata?: Record<string, string>;
  }): Promise<StripeCoupon>;
  updateCoupon(
    id: string,
    params: {
      name?: string;
      metadata?: Record<string, string>;
    }
  ): Promise<StripeCoupon>;
  deleteCoupon(id: string): Promise<{ id: string; deleted: boolean }>;

  // Promotion Codes
  listPromotionCodes(params?: {
    limit?: number;
    starting_after?: string;
    active?: boolean;
    coupon?: string;
    code?: string;
  }): Promise<StripeListResponse<StripePromotionCode>>;
  getPromotionCode(id: string): Promise<StripePromotionCode>;
  createPromotionCode(params: {
    coupon: string;
    code?: string;
    active?: boolean;
    customer?: string;
    expires_at?: number;
    max_redemptions?: number;
    metadata?: Record<string, string>;
  }): Promise<StripePromotionCode>;
  updatePromotionCode(
    id: string,
    params: {
      active?: boolean;
      metadata?: Record<string, string>;
    }
  ): Promise<StripePromotionCode>;

  // Tax Rates
  listTaxRates(params?: {
    limit?: number;
    starting_after?: string;
    active?: boolean;
  }): Promise<StripeListResponse<StripeTaxRate>>;
  getTaxRate(id: string): Promise<StripeTaxRate>;
  createTaxRate(params: {
    display_name: string;
    percentage: number;
    inclusive: boolean;
    active?: boolean;
    country?: string;
    description?: string;
    jurisdiction?: string;
    state?: string;
    metadata?: Record<string, string>;
  }): Promise<StripeTaxRate>;
  updateTaxRate(
    id: string,
    params: {
      active?: boolean;
      description?: string;
      display_name?: string;
      metadata?: Record<string, string>;
    }
  ): Promise<StripeTaxRate>;

  // Checkout Sessions
  listCheckoutSessions(params?: {
    limit?: number;
    starting_after?: string;
    customer?: string;
    payment_intent?: string;
    subscription?: string;
  }): Promise<StripeListResponse<StripeCheckoutSession>>;
  getCheckoutSession(id: string): Promise<StripeCheckoutSession>;
  createCheckoutSession(params: {
    success_url?: string;
    cancel_url?: string;
    mode: 'payment' | 'setup' | 'subscription';
    line_items?: Array<{
      price?: string;
      price_data?: {
        currency: string;
        product?: string;
        product_data?: { name: string; description?: string };
        unit_amount?: number;
        recurring?: { interval: 'day' | 'week' | 'month' | 'year' };
      };
      quantity?: number;
    }>;
    customer?: string;
    customer_email?: string;
    metadata?: Record<string, string>;
    payment_method_types?: string[];
    allow_promotion_codes?: boolean;
  }): Promise<StripeCheckoutSession>;
  expireCheckoutSession(id: string): Promise<StripeCheckoutSession>;

  // Payouts
  listPayouts(params?: {
    limit?: number;
    starting_after?: string;
    status?: 'pending' | 'paid' | 'failed' | 'canceled';
  }): Promise<StripeListResponse<StripePayout>>;
  getPayout(id: string): Promise<StripePayout>;
  createPayout(params: {
    amount: number;
    currency: string;
    description?: string;
    destination?: string;
    metadata?: Record<string, string>;
    method?: 'standard' | 'instant';
  }): Promise<StripePayout>;
  updatePayout(
    id: string,
    params: {
      metadata?: Record<string, string>;
    }
  ): Promise<StripePayout>;
  cancelPayout(id: string): Promise<StripePayout>;
  reversePayout(id: string, params?: { metadata?: Record<string, string> }): Promise<StripePayout>;

  // Transfers (Connect)
  listTransfers(params?: {
    limit?: number;
    starting_after?: string;
    destination?: string;
  }): Promise<StripeListResponse<StripeTransfer>>;
  getTransfer(id: string): Promise<StripeTransfer>;
  createTransfer(params: {
    amount: number;
    currency: string;
    destination: string;
    description?: string;
    metadata?: Record<string, string>;
    source_transaction?: string;
    transfer_group?: string;
  }): Promise<StripeTransfer>;
  updateTransfer(
    id: string,
    params: {
      description?: string;
      metadata?: Record<string, string>;
    }
  ): Promise<StripeTransfer>;

  // Connect Accounts
  listAccounts(params?: {
    limit?: number;
    starting_after?: string;
  }): Promise<StripeListResponse<StripeAccount>>;
  getAccount(id: string): Promise<StripeAccount>;
  createAccount(params: {
    type?: 'custom' | 'express' | 'standard';
    country?: string;
    email?: string;
    capabilities?: Record<string, { requested: boolean }>;
    business_type?: 'company' | 'government_entity' | 'individual' | 'non_profit';
    metadata?: Record<string, string>;
  }): Promise<StripeAccount>;
  updateAccount(
    id: string,
    params: {
      email?: string;
      metadata?: Record<string, string>;
      business_profile?: object;
    }
  ): Promise<StripeAccount>;
  deleteAccount(id: string): Promise<{ id: string; deleted: boolean }>;

  // Events
  listEvents(params?: {
    limit?: number;
    starting_after?: string;
    type?: string;
    created?: { gte?: number; lte?: number };
  }): Promise<StripeListResponse<StripeEvent>>;
  getEvent(id: string): Promise<StripeEvent>;

  // Plans (Legacy)
  listPlans(params?: {
    limit?: number;
    starting_after?: string;
    active?: boolean;
    product?: string;
  }): Promise<StripeListResponse<StripePlan>>;
  getPlan(id: string): Promise<StripePlan>;
  createPlan(params: {
    amount: number;
    currency: string;
    interval: 'day' | 'week' | 'month' | 'year';
    product: string | { name: string };
    interval_count?: number;
    active?: boolean;
    metadata?: Record<string, string>;
    nickname?: string;
    trial_period_days?: number;
  }): Promise<StripePlan>;
  updatePlan(
    id: string,
    params: {
      active?: boolean;
      metadata?: Record<string, string>;
      nickname?: string;
    }
  ): Promise<StripePlan>;
  deletePlan(id: string): Promise<{ id: string; deleted: boolean }>;
}

// =============================================================================
// Stripe Client Implementation
// =============================================================================

class StripeClientImpl implements StripeClient {
  private credentials: TenantCredentials;

  constructor(credentials: TenantCredentials) {
    this.credentials = credentials;
  }

  // ===========================================================================
  // HTTP Request Helpers
  // ===========================================================================

  private getAuthHeaders(): Record<string, string> {
    const credentials = btoa(`${this.credentials.apiKey}:`);
    return {
      Authorization: `Basic ${credentials}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    };
  }

  private encodeParams(params: Record<string, unknown>, prefix = ''): string {
    const parts: string[] = [];
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined || value === null) continue;
      const fullKey = prefix ? `${prefix}[${key}]` : key;
      if (typeof value === 'object' && !Array.isArray(value)) {
        parts.push(this.encodeParams(value as Record<string, unknown>, fullKey));
      } else if (Array.isArray(value)) {
        for (let i = 0; i < value.length; i++) {
          const item = value[i];
          if (typeof item === 'object' && item !== null) {
            parts.push(this.encodeParams(item as Record<string, unknown>, `${fullKey}[${i}]`));
          } else {
            parts.push(`${fullKey}[${i}]=${encodeURIComponent(String(item))}`);
          }
        }
      } else {
        parts.push(`${fullKey}=${encodeURIComponent(String(value))}`);
      }
    }
    return parts.filter(Boolean).join('&');
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
    params?: Record<string, unknown>
  ): Promise<T> {
    let url = `${API_BASE_URL}${endpoint}`;

    let body: string | undefined;
    if (params) {
      if (options.method === 'GET' || !options.method) {
        const queryString = this.encodeParams(params);
        if (queryString) {
          url += `?${queryString}`;
        }
      } else {
        body = this.encodeParams(params);
      }
    }

    const response = await fetch(url, {
      ...options,
      headers: {
        ...this.getAuthHeaders(),
        ...(options.headers || {}),
      },
      body,
    });

    // Handle rate limiting
    if (response.status === 429) {
      const retryAfter = response.headers.get('Retry-After');
      throw new RateLimitError('Rate limit exceeded', retryAfter ? Number.parseInt(retryAfter, 10) : 60);
    }

    // Handle authentication errors
    if (response.status === 401) {
      throw new AuthenticationError('Invalid API key');
    }

    // Handle other errors
    if (!response.ok) {
      const errorBody = (await response.json()) as StripeError;
      throw new StripeApiError(
        errorBody.error?.message || `Stripe API error: ${response.status}`,
        response.status,
        errorBody.error?.code
      );
    }

    return response.json() as Promise<T>;
  }

  // ===========================================================================
  // Connection
  // ===========================================================================

  async testConnection(): Promise<{ connected: boolean; message: string }> {
    try {
      await this.request<StripeBalance>('/balance');
      return { connected: true, message: 'Connected to Stripe' };
    } catch (error) {
      return {
        connected: false,
        message: error instanceof Error ? error.message : 'Connection failed',
      };
    }
  }

  // ===========================================================================
  // Balance
  // ===========================================================================

  async getBalance(): Promise<StripeBalance> {
    return this.request<StripeBalance>('/balance');
  }

  async listBalanceTransactions(params?: {
    limit?: number;
    starting_after?: string;
    type?: string;
  }): Promise<StripeListResponse<StripeBalanceTransaction>> {
    return this.request<StripeListResponse<StripeBalanceTransaction>>('/balance_transactions', { method: 'GET' }, params);
  }

  async getBalanceTransaction(id: string): Promise<StripeBalanceTransaction> {
    return this.request<StripeBalanceTransaction>(`/balance_transactions/${id}`);
  }

  // ===========================================================================
  // Customers
  // ===========================================================================

  async listCustomers(params?: {
    limit?: number;
    starting_after?: string;
    email?: string;
  }): Promise<StripeListResponse<StripeCustomer>> {
    return this.request<StripeListResponse<StripeCustomer>>('/customers', { method: 'GET' }, params);
  }

  async getCustomer(id: string): Promise<StripeCustomer> {
    return this.request<StripeCustomer>(`/customers/${id}`);
  }

  async createCustomer(params: {
    email?: string;
    name?: string;
    phone?: string;
    description?: string;
    metadata?: Record<string, string>;
    address?: {
      line1?: string;
      line2?: string;
      city?: string;
      state?: string;
      postal_code?: string;
      country?: string;
    };
  }): Promise<StripeCustomer> {
    return this.request<StripeCustomer>('/customers', { method: 'POST' }, params);
  }

  async updateCustomer(
    id: string,
    params: {
      email?: string;
      name?: string;
      phone?: string;
      description?: string;
      metadata?: Record<string, string>;
    }
  ): Promise<StripeCustomer> {
    return this.request<StripeCustomer>(`/customers/${id}`, { method: 'POST' }, params);
  }

  async deleteCustomer(id: string): Promise<{ id: string; deleted: boolean }> {
    return this.request<{ id: string; deleted: boolean }>(`/customers/${id}`, { method: 'DELETE' });
  }

  async searchCustomers(params: {
    query: string;
    limit?: number;
  }): Promise<StripeSearchResponse<StripeCustomer>> {
    return this.request<StripeSearchResponse<StripeCustomer>>('/customers/search', { method: 'GET' }, params);
  }

  // ===========================================================================
  // Payment Intents
  // ===========================================================================

  async listPaymentIntents(params?: {
    limit?: number;
    starting_after?: string;
    customer?: string;
  }): Promise<StripeListResponse<StripePaymentIntent>> {
    return this.request<StripeListResponse<StripePaymentIntent>>('/payment_intents', { method: 'GET' }, params);
  }

  async getPaymentIntent(id: string): Promise<StripePaymentIntent> {
    return this.request<StripePaymentIntent>(`/payment_intents/${id}`);
  }

  async createPaymentIntent(params: {
    amount: number;
    currency: string;
    customer?: string;
    description?: string;
    metadata?: Record<string, string>;
    payment_method_types?: string[];
    capture_method?: 'automatic' | 'manual';
    confirm?: boolean;
  }): Promise<StripePaymentIntent> {
    return this.request<StripePaymentIntent>('/payment_intents', { method: 'POST' }, params);
  }

  async updatePaymentIntent(
    id: string,
    params: {
      amount?: number;
      currency?: string;
      customer?: string;
      description?: string;
      metadata?: Record<string, string>;
    }
  ): Promise<StripePaymentIntent> {
    return this.request<StripePaymentIntent>(`/payment_intents/${id}`, { method: 'POST' }, params);
  }

  async confirmPaymentIntent(id: string): Promise<StripePaymentIntent> {
    return this.request<StripePaymentIntent>(`/payment_intents/${id}/confirm`, { method: 'POST' });
  }

  async capturePaymentIntent(id: string, params?: { amount_to_capture?: number }): Promise<StripePaymentIntent> {
    return this.request<StripePaymentIntent>(`/payment_intents/${id}/capture`, { method: 'POST' }, params);
  }

  async cancelPaymentIntent(id: string): Promise<StripePaymentIntent> {
    return this.request<StripePaymentIntent>(`/payment_intents/${id}/cancel`, { method: 'POST' });
  }

  async searchPaymentIntents(params: {
    query: string;
    limit?: number;
  }): Promise<StripeSearchResponse<StripePaymentIntent>> {
    return this.request<StripeSearchResponse<StripePaymentIntent>>('/payment_intents/search', { method: 'GET' }, params);
  }

  // ===========================================================================
  // Setup Intents
  // ===========================================================================

  async listSetupIntents(params?: {
    limit?: number;
    starting_after?: string;
    customer?: string;
  }): Promise<StripeListResponse<StripeSetupIntent>> {
    return this.request<StripeListResponse<StripeSetupIntent>>('/setup_intents', { method: 'GET' }, params);
  }

  async getSetupIntent(id: string): Promise<StripeSetupIntent> {
    return this.request<StripeSetupIntent>(`/setup_intents/${id}`);
  }

  async createSetupIntent(params: {
    customer?: string;
    description?: string;
    metadata?: Record<string, string>;
    payment_method_types?: string[];
    usage?: 'off_session' | 'on_session';
  }): Promise<StripeSetupIntent> {
    return this.request<StripeSetupIntent>('/setup_intents', { method: 'POST' }, params);
  }

  async updateSetupIntent(
    id: string,
    params: {
      customer?: string;
      description?: string;
      metadata?: Record<string, string>;
    }
  ): Promise<StripeSetupIntent> {
    return this.request<StripeSetupIntent>(`/setup_intents/${id}`, { method: 'POST' }, params);
  }

  async confirmSetupIntent(id: string): Promise<StripeSetupIntent> {
    return this.request<StripeSetupIntent>(`/setup_intents/${id}/confirm`, { method: 'POST' });
  }

  async cancelSetupIntent(id: string): Promise<StripeSetupIntent> {
    return this.request<StripeSetupIntent>(`/setup_intents/${id}/cancel`, { method: 'POST' });
  }

  // ===========================================================================
  // Payment Methods
  // ===========================================================================

  async listPaymentMethods(params: {
    customer: string;
    type?: string;
    limit?: number;
  }): Promise<StripeListResponse<StripePaymentMethod>> {
    return this.request<StripeListResponse<StripePaymentMethod>>('/payment_methods', { method: 'GET' }, params);
  }

  async getPaymentMethod(id: string): Promise<StripePaymentMethod> {
    return this.request<StripePaymentMethod>(`/payment_methods/${id}`);
  }

  async attachPaymentMethod(id: string, customer: string): Promise<StripePaymentMethod> {
    return this.request<StripePaymentMethod>(`/payment_methods/${id}/attach`, { method: 'POST' }, { customer });
  }

  async detachPaymentMethod(id: string): Promise<StripePaymentMethod> {
    return this.request<StripePaymentMethod>(`/payment_methods/${id}/detach`, { method: 'POST' });
  }

  // ===========================================================================
  // Charges
  // ===========================================================================

  async listCharges(params?: {
    limit?: number;
    starting_after?: string;
    customer?: string;
    payment_intent?: string;
  }): Promise<StripeListResponse<StripeCharge>> {
    return this.request<StripeListResponse<StripeCharge>>('/charges', { method: 'GET' }, params);
  }

  async getCharge(id: string): Promise<StripeCharge> {
    return this.request<StripeCharge>(`/charges/${id}`);
  }

  async createCharge(params: {
    amount: number;
    currency: string;
    customer?: string;
    source?: string;
    description?: string;
    metadata?: Record<string, string>;
    capture?: boolean;
  }): Promise<StripeCharge> {
    return this.request<StripeCharge>('/charges', { method: 'POST' }, params);
  }

  async updateCharge(
    id: string,
    params: {
      description?: string;
      metadata?: Record<string, string>;
    }
  ): Promise<StripeCharge> {
    return this.request<StripeCharge>(`/charges/${id}`, { method: 'POST' }, params);
  }

  async captureCharge(id: string, params?: { amount?: number }): Promise<StripeCharge> {
    return this.request<StripeCharge>(`/charges/${id}/capture`, { method: 'POST' }, params);
  }

  async searchCharges(params: {
    query: string;
    limit?: number;
  }): Promise<StripeSearchResponse<StripeCharge>> {
    return this.request<StripeSearchResponse<StripeCharge>>('/charges/search', { method: 'GET' }, params);
  }

  // ===========================================================================
  // Refunds
  // ===========================================================================

  async listRefunds(params?: {
    limit?: number;
    starting_after?: string;
    charge?: string;
    payment_intent?: string;
  }): Promise<StripeListResponse<StripeRefund>> {
    return this.request<StripeListResponse<StripeRefund>>('/refunds', { method: 'GET' }, params);
  }

  async getRefund(id: string): Promise<StripeRefund> {
    return this.request<StripeRefund>(`/refunds/${id}`);
  }

  async createRefund(params: {
    charge?: string;
    payment_intent?: string;
    amount?: number;
    reason?: 'duplicate' | 'fraudulent' | 'requested_by_customer';
    metadata?: Record<string, string>;
  }): Promise<StripeRefund> {
    return this.request<StripeRefund>('/refunds', { method: 'POST' }, params);
  }

  async updateRefund(
    id: string,
    params: {
      metadata?: Record<string, string>;
    }
  ): Promise<StripeRefund> {
    return this.request<StripeRefund>(`/refunds/${id}`, { method: 'POST' }, params);
  }

  async cancelRefund(id: string): Promise<StripeRefund> {
    return this.request<StripeRefund>(`/refunds/${id}/cancel`, { method: 'POST' });
  }

  // ===========================================================================
  // Disputes
  // ===========================================================================

  async listDisputes(params?: {
    limit?: number;
    starting_after?: string;
    charge?: string;
    payment_intent?: string;
  }): Promise<StripeListResponse<StripeDispute>> {
    return this.request<StripeListResponse<StripeDispute>>('/disputes', { method: 'GET' }, params);
  }

  async getDispute(id: string): Promise<StripeDispute> {
    return this.request<StripeDispute>(`/disputes/${id}`);
  }

  async updateDispute(
    id: string,
    params: {
      evidence?: Record<string, string>;
      metadata?: Record<string, string>;
      submit?: boolean;
    }
  ): Promise<StripeDispute> {
    return this.request<StripeDispute>(`/disputes/${id}`, { method: 'POST' }, params);
  }

  async closeDispute(id: string): Promise<StripeDispute> {
    return this.request<StripeDispute>(`/disputes/${id}/close`, { method: 'POST' });
  }

  // ===========================================================================
  // Products
  // ===========================================================================

  async listProducts(params?: {
    limit?: number;
    starting_after?: string;
    active?: boolean;
  }): Promise<StripeListResponse<StripeProduct>> {
    return this.request<StripeListResponse<StripeProduct>>('/products', { method: 'GET' }, params);
  }

  async getProduct(id: string): Promise<StripeProduct> {
    return this.request<StripeProduct>(`/products/${id}`);
  }

  async createProduct(params: {
    name: string;
    description?: string;
    active?: boolean;
    metadata?: Record<string, string>;
    images?: string[];
    url?: string;
  }): Promise<StripeProduct> {
    return this.request<StripeProduct>('/products', { method: 'POST' }, params);
  }

  async updateProduct(
    id: string,
    params: {
      name?: string;
      description?: string;
      active?: boolean;
      metadata?: Record<string, string>;
      images?: string[];
    }
  ): Promise<StripeProduct> {
    return this.request<StripeProduct>(`/products/${id}`, { method: 'POST' }, params);
  }

  async deleteProduct(id: string): Promise<{ id: string; deleted: boolean }> {
    return this.request<{ id: string; deleted: boolean }>(`/products/${id}`, { method: 'DELETE' });
  }

  async searchProducts(params: {
    query: string;
    limit?: number;
  }): Promise<StripeSearchResponse<StripeProduct>> {
    return this.request<StripeSearchResponse<StripeProduct>>('/products/search', { method: 'GET' }, params);
  }

  // ===========================================================================
  // Prices
  // ===========================================================================

  async listPrices(params?: {
    limit?: number;
    starting_after?: string;
    active?: boolean;
    product?: string;
    type?: 'one_time' | 'recurring';
  }): Promise<StripeListResponse<StripePrice>> {
    return this.request<StripeListResponse<StripePrice>>('/prices', { method: 'GET' }, params);
  }

  async getPrice(id: string): Promise<StripePrice> {
    return this.request<StripePrice>(`/prices/${id}`);
  }

  async createPrice(params: {
    currency: string;
    product: string;
    unit_amount?: number;
    recurring?: {
      interval: 'day' | 'week' | 'month' | 'year';
      interval_count?: number;
    };
    active?: boolean;
    metadata?: Record<string, string>;
    nickname?: string;
  }): Promise<StripePrice> {
    return this.request<StripePrice>('/prices', { method: 'POST' }, params);
  }

  async updatePrice(
    id: string,
    params: {
      active?: boolean;
      metadata?: Record<string, string>;
      nickname?: string;
    }
  ): Promise<StripePrice> {
    return this.request<StripePrice>(`/prices/${id}`, { method: 'POST' }, params);
  }

  async searchPrices(params: {
    query: string;
    limit?: number;
  }): Promise<StripeSearchResponse<StripePrice>> {
    return this.request<StripeSearchResponse<StripePrice>>('/prices/search', { method: 'GET' }, params);
  }

  // ===========================================================================
  // Subscriptions
  // ===========================================================================

  async listSubscriptions(params?: {
    limit?: number;
    starting_after?: string;
    customer?: string;
    price?: string;
    status?: 'active' | 'past_due' | 'canceled' | 'unpaid' | 'incomplete' | 'incomplete_expired' | 'trialing' | 'paused' | 'all';
  }): Promise<StripeListResponse<StripeSubscription>> {
    return this.request<StripeListResponse<StripeSubscription>>('/subscriptions', { method: 'GET' }, params);
  }

  async getSubscription(id: string): Promise<StripeSubscription> {
    return this.request<StripeSubscription>(`/subscriptions/${id}`);
  }

  async createSubscription(params: {
    customer: string;
    items: Array<{ price: string; quantity?: number }>;
    default_payment_method?: string;
    collection_method?: 'charge_automatically' | 'send_invoice';
    days_until_due?: number;
    metadata?: Record<string, string>;
    trial_period_days?: number;
    cancel_at_period_end?: boolean;
  }): Promise<StripeSubscription> {
    return this.request<StripeSubscription>('/subscriptions', { method: 'POST' }, params);
  }

  async updateSubscription(
    id: string,
    params: {
      items?: Array<{ id?: string; price?: string; quantity?: number; deleted?: boolean }>;
      default_payment_method?: string;
      metadata?: Record<string, string>;
      cancel_at_period_end?: boolean;
      proration_behavior?: 'create_prorations' | 'none' | 'always_invoice';
    }
  ): Promise<StripeSubscription> {
    return this.request<StripeSubscription>(`/subscriptions/${id}`, { method: 'POST' }, params);
  }

  async cancelSubscription(id: string, params?: { invoice_now?: boolean; prorate?: boolean }): Promise<StripeSubscription> {
    return this.request<StripeSubscription>(`/subscriptions/${id}`, { method: 'DELETE' }, params);
  }

  async resumeSubscription(id: string): Promise<StripeSubscription> {
    return this.request<StripeSubscription>(`/subscriptions/${id}/resume`, { method: 'POST' });
  }

  async searchSubscriptions(params: {
    query: string;
    limit?: number;
  }): Promise<StripeSearchResponse<StripeSubscription>> {
    return this.request<StripeSearchResponse<StripeSubscription>>('/subscriptions/search', { method: 'GET' }, params);
  }

  // ===========================================================================
  // Subscription Items
  // ===========================================================================

  async listSubscriptionItems(params: {
    subscription: string;
    limit?: number;
  }): Promise<StripeListResponse<StripeSubscriptionItem>> {
    return this.request<StripeListResponse<StripeSubscriptionItem>>('/subscription_items', { method: 'GET' }, params);
  }

  async getSubscriptionItem(id: string): Promise<StripeSubscriptionItem> {
    return this.request<StripeSubscriptionItem>(`/subscription_items/${id}`);
  }

  async createSubscriptionItem(params: {
    subscription: string;
    price: string;
    quantity?: number;
    metadata?: Record<string, string>;
  }): Promise<StripeSubscriptionItem> {
    return this.request<StripeSubscriptionItem>('/subscription_items', { method: 'POST' }, params);
  }

  async updateSubscriptionItem(
    id: string,
    params: {
      price?: string;
      quantity?: number;
      metadata?: Record<string, string>;
    }
  ): Promise<StripeSubscriptionItem> {
    return this.request<StripeSubscriptionItem>(`/subscription_items/${id}`, { method: 'POST' }, params);
  }

  async deleteSubscriptionItem(id: string): Promise<{ id: string; deleted: boolean }> {
    return this.request<{ id: string; deleted: boolean }>(`/subscription_items/${id}`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Invoices
  // ===========================================================================

  async listInvoices(params?: {
    limit?: number;
    starting_after?: string;
    customer?: string;
    subscription?: string;
    status?: 'draft' | 'open' | 'paid' | 'uncollectible' | 'void';
  }): Promise<StripeListResponse<StripeInvoice>> {
    return this.request<StripeListResponse<StripeInvoice>>('/invoices', { method: 'GET' }, params);
  }

  async getInvoice(id: string): Promise<StripeInvoice> {
    return this.request<StripeInvoice>(`/invoices/${id}`);
  }

  async createInvoice(params: {
    customer: string;
    subscription?: string;
    description?: string;
    metadata?: Record<string, string>;
    auto_advance?: boolean;
    collection_method?: 'charge_automatically' | 'send_invoice';
    days_until_due?: number;
  }): Promise<StripeInvoice> {
    return this.request<StripeInvoice>('/invoices', { method: 'POST' }, params);
  }

  async updateInvoice(
    id: string,
    params: {
      description?: string;
      metadata?: Record<string, string>;
      auto_advance?: boolean;
    }
  ): Promise<StripeInvoice> {
    return this.request<StripeInvoice>(`/invoices/${id}`, { method: 'POST' }, params);
  }

  async deleteInvoice(id: string): Promise<{ id: string; deleted: boolean }> {
    return this.request<{ id: string; deleted: boolean }>(`/invoices/${id}`, { method: 'DELETE' });
  }

  async finalizeInvoice(id: string): Promise<StripeInvoice> {
    return this.request<StripeInvoice>(`/invoices/${id}/finalize`, { method: 'POST' });
  }

  async payInvoice(id: string, params?: { payment_method?: string }): Promise<StripeInvoice> {
    return this.request<StripeInvoice>(`/invoices/${id}/pay`, { method: 'POST' }, params);
  }

  async sendInvoice(id: string): Promise<StripeInvoice> {
    return this.request<StripeInvoice>(`/invoices/${id}/send`, { method: 'POST' });
  }

  async voidInvoice(id: string): Promise<StripeInvoice> {
    return this.request<StripeInvoice>(`/invoices/${id}/void`, { method: 'POST' });
  }

  async markInvoiceUncollectible(id: string): Promise<StripeInvoice> {
    return this.request<StripeInvoice>(`/invoices/${id}/mark_uncollectible`, { method: 'POST' });
  }

  async searchInvoices(params: {
    query: string;
    limit?: number;
  }): Promise<StripeSearchResponse<StripeInvoice>> {
    return this.request<StripeSearchResponse<StripeInvoice>>('/invoices/search', { method: 'GET' }, params);
  }

  // ===========================================================================
  // Invoice Items
  // ===========================================================================

  async listInvoiceItems(params?: {
    limit?: number;
    starting_after?: string;
    customer?: string;
    invoice?: string;
  }): Promise<StripeListResponse<StripeInvoiceItem>> {
    return this.request<StripeListResponse<StripeInvoiceItem>>('/invoiceitems', { method: 'GET' }, params);
  }

  async getInvoiceItem(id: string): Promise<StripeInvoiceItem> {
    return this.request<StripeInvoiceItem>(`/invoiceitems/${id}`);
  }

  async createInvoiceItem(params: {
    customer: string;
    amount?: number;
    currency?: string;
    description?: string;
    invoice?: string;
    price?: string;
    quantity?: number;
    metadata?: Record<string, string>;
  }): Promise<StripeInvoiceItem> {
    return this.request<StripeInvoiceItem>('/invoiceitems', { method: 'POST' }, params);
  }

  async updateInvoiceItem(
    id: string,
    params: {
      amount?: number;
      description?: string;
      metadata?: Record<string, string>;
      quantity?: number;
    }
  ): Promise<StripeInvoiceItem> {
    return this.request<StripeInvoiceItem>(`/invoiceitems/${id}`, { method: 'POST' }, params);
  }

  async deleteInvoiceItem(id: string): Promise<{ id: string; deleted: boolean }> {
    return this.request<{ id: string; deleted: boolean }>(`/invoiceitems/${id}`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Coupons
  // ===========================================================================

  async listCoupons(params?: {
    limit?: number;
    starting_after?: string;
  }): Promise<StripeListResponse<StripeCoupon>> {
    return this.request<StripeListResponse<StripeCoupon>>('/coupons', { method: 'GET' }, params);
  }

  async getCoupon(id: string): Promise<StripeCoupon> {
    return this.request<StripeCoupon>(`/coupons/${id}`);
  }

  async createCoupon(params: {
    id?: string;
    percent_off?: number;
    amount_off?: number;
    currency?: string;
    duration: 'forever' | 'once' | 'repeating';
    duration_in_months?: number;
    max_redemptions?: number;
    name?: string;
    redeem_by?: number;
    metadata?: Record<string, string>;
  }): Promise<StripeCoupon> {
    return this.request<StripeCoupon>('/coupons', { method: 'POST' }, params);
  }

  async updateCoupon(
    id: string,
    params: {
      name?: string;
      metadata?: Record<string, string>;
    }
  ): Promise<StripeCoupon> {
    return this.request<StripeCoupon>(`/coupons/${id}`, { method: 'POST' }, params);
  }

  async deleteCoupon(id: string): Promise<{ id: string; deleted: boolean }> {
    return this.request<{ id: string; deleted: boolean }>(`/coupons/${id}`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Promotion Codes
  // ===========================================================================

  async listPromotionCodes(params?: {
    limit?: number;
    starting_after?: string;
    active?: boolean;
    coupon?: string;
    code?: string;
  }): Promise<StripeListResponse<StripePromotionCode>> {
    return this.request<StripeListResponse<StripePromotionCode>>('/promotion_codes', { method: 'GET' }, params);
  }

  async getPromotionCode(id: string): Promise<StripePromotionCode> {
    return this.request<StripePromotionCode>(`/promotion_codes/${id}`);
  }

  async createPromotionCode(params: {
    coupon: string;
    code?: string;
    active?: boolean;
    customer?: string;
    expires_at?: number;
    max_redemptions?: number;
    metadata?: Record<string, string>;
  }): Promise<StripePromotionCode> {
    return this.request<StripePromotionCode>('/promotion_codes', { method: 'POST' }, params);
  }

  async updatePromotionCode(
    id: string,
    params: {
      active?: boolean;
      metadata?: Record<string, string>;
    }
  ): Promise<StripePromotionCode> {
    return this.request<StripePromotionCode>(`/promotion_codes/${id}`, { method: 'POST' }, params);
  }

  // ===========================================================================
  // Tax Rates
  // ===========================================================================

  async listTaxRates(params?: {
    limit?: number;
    starting_after?: string;
    active?: boolean;
  }): Promise<StripeListResponse<StripeTaxRate>> {
    return this.request<StripeListResponse<StripeTaxRate>>('/tax_rates', { method: 'GET' }, params);
  }

  async getTaxRate(id: string): Promise<StripeTaxRate> {
    return this.request<StripeTaxRate>(`/tax_rates/${id}`);
  }

  async createTaxRate(params: {
    display_name: string;
    percentage: number;
    inclusive: boolean;
    active?: boolean;
    country?: string;
    description?: string;
    jurisdiction?: string;
    state?: string;
    metadata?: Record<string, string>;
  }): Promise<StripeTaxRate> {
    return this.request<StripeTaxRate>('/tax_rates', { method: 'POST' }, params);
  }

  async updateTaxRate(
    id: string,
    params: {
      active?: boolean;
      description?: string;
      display_name?: string;
      metadata?: Record<string, string>;
    }
  ): Promise<StripeTaxRate> {
    return this.request<StripeTaxRate>(`/tax_rates/${id}`, { method: 'POST' }, params);
  }

  // ===========================================================================
  // Checkout Sessions
  // ===========================================================================

  async listCheckoutSessions(params?: {
    limit?: number;
    starting_after?: string;
    customer?: string;
    payment_intent?: string;
    subscription?: string;
  }): Promise<StripeListResponse<StripeCheckoutSession>> {
    return this.request<StripeListResponse<StripeCheckoutSession>>('/checkout/sessions', { method: 'GET' }, params);
  }

  async getCheckoutSession(id: string): Promise<StripeCheckoutSession> {
    return this.request<StripeCheckoutSession>(`/checkout/sessions/${id}`);
  }

  async createCheckoutSession(params: {
    success_url?: string;
    cancel_url?: string;
    mode: 'payment' | 'setup' | 'subscription';
    line_items?: Array<{
      price?: string;
      price_data?: {
        currency: string;
        product?: string;
        product_data?: { name: string; description?: string };
        unit_amount?: number;
        recurring?: { interval: 'day' | 'week' | 'month' | 'year' };
      };
      quantity?: number;
    }>;
    customer?: string;
    customer_email?: string;
    metadata?: Record<string, string>;
    payment_method_types?: string[];
    allow_promotion_codes?: boolean;
  }): Promise<StripeCheckoutSession> {
    return this.request<StripeCheckoutSession>('/checkout/sessions', { method: 'POST' }, params);
  }

  async expireCheckoutSession(id: string): Promise<StripeCheckoutSession> {
    return this.request<StripeCheckoutSession>(`/checkout/sessions/${id}/expire`, { method: 'POST' });
  }

  // ===========================================================================
  // Payouts
  // ===========================================================================

  async listPayouts(params?: {
    limit?: number;
    starting_after?: string;
    status?: 'pending' | 'paid' | 'failed' | 'canceled';
  }): Promise<StripeListResponse<StripePayout>> {
    return this.request<StripeListResponse<StripePayout>>('/payouts', { method: 'GET' }, params);
  }

  async getPayout(id: string): Promise<StripePayout> {
    return this.request<StripePayout>(`/payouts/${id}`);
  }

  async createPayout(params: {
    amount: number;
    currency: string;
    description?: string;
    destination?: string;
    metadata?: Record<string, string>;
    method?: 'standard' | 'instant';
  }): Promise<StripePayout> {
    return this.request<StripePayout>('/payouts', { method: 'POST' }, params);
  }

  async updatePayout(
    id: string,
    params: {
      metadata?: Record<string, string>;
    }
  ): Promise<StripePayout> {
    return this.request<StripePayout>(`/payouts/${id}`, { method: 'POST' }, params);
  }

  async cancelPayout(id: string): Promise<StripePayout> {
    return this.request<StripePayout>(`/payouts/${id}/cancel`, { method: 'POST' });
  }

  async reversePayout(id: string, params?: { metadata?: Record<string, string> }): Promise<StripePayout> {
    return this.request<StripePayout>(`/payouts/${id}/reverse`, { method: 'POST' }, params);
  }

  // ===========================================================================
  // Transfers (Connect)
  // ===========================================================================

  async listTransfers(params?: {
    limit?: number;
    starting_after?: string;
    destination?: string;
  }): Promise<StripeListResponse<StripeTransfer>> {
    return this.request<StripeListResponse<StripeTransfer>>('/transfers', { method: 'GET' }, params);
  }

  async getTransfer(id: string): Promise<StripeTransfer> {
    return this.request<StripeTransfer>(`/transfers/${id}`);
  }

  async createTransfer(params: {
    amount: number;
    currency: string;
    destination: string;
    description?: string;
    metadata?: Record<string, string>;
    source_transaction?: string;
    transfer_group?: string;
  }): Promise<StripeTransfer> {
    return this.request<StripeTransfer>('/transfers', { method: 'POST' }, params);
  }

  async updateTransfer(
    id: string,
    params: {
      description?: string;
      metadata?: Record<string, string>;
    }
  ): Promise<StripeTransfer> {
    return this.request<StripeTransfer>(`/transfers/${id}`, { method: 'POST' }, params);
  }

  // ===========================================================================
  // Connect Accounts
  // ===========================================================================

  async listAccounts(params?: {
    limit?: number;
    starting_after?: string;
  }): Promise<StripeListResponse<StripeAccount>> {
    return this.request<StripeListResponse<StripeAccount>>('/accounts', { method: 'GET' }, params);
  }

  async getAccount(id: string): Promise<StripeAccount> {
    return this.request<StripeAccount>(`/accounts/${id}`);
  }

  async createAccount(params: {
    type?: 'custom' | 'express' | 'standard';
    country?: string;
    email?: string;
    capabilities?: Record<string, { requested: boolean }>;
    business_type?: 'company' | 'government_entity' | 'individual' | 'non_profit';
    metadata?: Record<string, string>;
  }): Promise<StripeAccount> {
    return this.request<StripeAccount>('/accounts', { method: 'POST' }, params);
  }

  async updateAccount(
    id: string,
    params: {
      email?: string;
      metadata?: Record<string, string>;
      business_profile?: object;
    }
  ): Promise<StripeAccount> {
    return this.request<StripeAccount>(`/accounts/${id}`, { method: 'POST' }, params);
  }

  async deleteAccount(id: string): Promise<{ id: string; deleted: boolean }> {
    return this.request<{ id: string; deleted: boolean }>(`/accounts/${id}`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Events
  // ===========================================================================

  async listEvents(params?: {
    limit?: number;
    starting_after?: string;
    type?: string;
    created?: { gte?: number; lte?: number };
  }): Promise<StripeListResponse<StripeEvent>> {
    return this.request<StripeListResponse<StripeEvent>>('/events', { method: 'GET' }, params);
  }

  async getEvent(id: string): Promise<StripeEvent> {
    return this.request<StripeEvent>(`/events/${id}`);
  }

  // ===========================================================================
  // Plans (Legacy)
  // ===========================================================================

  async listPlans(params?: {
    limit?: number;
    starting_after?: string;
    active?: boolean;
    product?: string;
  }): Promise<StripeListResponse<StripePlan>> {
    return this.request<StripeListResponse<StripePlan>>('/plans', { method: 'GET' }, params);
  }

  async getPlan(id: string): Promise<StripePlan> {
    return this.request<StripePlan>(`/plans/${id}`);
  }

  async createPlan(params: {
    amount: number;
    currency: string;
    interval: 'day' | 'week' | 'month' | 'year';
    product: string | { name: string };
    interval_count?: number;
    active?: boolean;
    metadata?: Record<string, string>;
    nickname?: string;
    trial_period_days?: number;
  }): Promise<StripePlan> {
    return this.request<StripePlan>('/plans', { method: 'POST' }, params);
  }

  async updatePlan(
    id: string,
    params: {
      active?: boolean;
      metadata?: Record<string, string>;
      nickname?: string;
    }
  ): Promise<StripePlan> {
    return this.request<StripePlan>(`/plans/${id}`, { method: 'POST' }, params);
  }

  async deletePlan(id: string): Promise<{ id: string; deleted: boolean }> {
    return this.request<{ id: string; deleted: boolean }>(`/plans/${id}`, { method: 'DELETE' });
  }
}

// =============================================================================
// Factory Function
// =============================================================================

/**
 * Create a Stripe client instance with tenant-specific credentials.
 *
 * MULTI-TENANT: Each request provides its own credentials via headers,
 * allowing a single server deployment to serve multiple tenants.
 *
 * @param credentials - Tenant credentials parsed from request headers
 */
export function createStripeClient(credentials: TenantCredentials): StripeClient {
  return new StripeClientImpl(credentials);
}
