/**
 * Stripe API Types
 *
 * Type definitions for Stripe API responses and requests.
 */

// =============================================================================
// Common Types
// =============================================================================

export interface StripeListResponse<T> {
  object: 'list';
  data: T[];
  has_more: boolean;
  url: string;
}

export interface StripeSearchResponse<T> {
  object: 'search_result';
  data: T[];
  has_more: boolean;
  next_page?: string;
  url: string;
}

export interface StripePaginationParams {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
}

export interface StripeAddress {
  line1?: string | null;
  line2?: string | null;
  city?: string | null;
  state?: string | null;
  postal_code?: string | null;
  country?: string | null;
}

export interface StripeMetadata {
  [key: string]: string;
}

// =============================================================================
// Balance
// =============================================================================

export interface StripeBalance {
  object: 'balance';
  available: StripeBalanceAmount[];
  pending: StripeBalanceAmount[];
  livemode: boolean;
}

export interface StripeBalanceAmount {
  amount: number;
  currency: string;
  source_types?: {
    card?: number;
    bank_account?: number;
  };
}

// =============================================================================
// Balance Transactions
// =============================================================================

export interface StripeBalanceTransaction {
  id: string;
  object: 'balance_transaction';
  amount: number;
  available_on: number;
  created: number;
  currency: string;
  description?: string | null;
  fee: number;
  fee_details: StripeFeeDetail[];
  net: number;
  reporting_category: string;
  source?: string | null;
  status: 'available' | 'pending';
  type: string;
}

export interface StripeFeeDetail {
  amount: number;
  application?: string | null;
  currency: string;
  description?: string | null;
  type: string;
}

// =============================================================================
// Customers
// =============================================================================

export interface StripeCustomer {
  id: string;
  object: 'customer';
  address?: StripeAddress | null;
  balance: number;
  created: number;
  currency?: string | null;
  default_source?: string | null;
  delinquent?: boolean | null;
  description?: string | null;
  discount?: StripeDiscount | null;
  email?: string | null;
  invoice_prefix?: string | null;
  invoice_settings?: StripeInvoiceSettings | null;
  livemode: boolean;
  metadata: StripeMetadata;
  name?: string | null;
  phone?: string | null;
  preferred_locales?: string[] | null;
  shipping?: StripeShipping | null;
  tax_exempt?: 'none' | 'exempt' | 'reverse' | null;
}

export interface StripeInvoiceSettings {
  custom_fields?: Array<{ name: string; value: string }> | null;
  default_payment_method?: string | null;
  footer?: string | null;
  rendering_options?: object | null;
}

export interface StripeShipping {
  address?: StripeAddress | null;
  carrier?: string | null;
  name?: string | null;
  phone?: string | null;
  tracking_number?: string | null;
}

// =============================================================================
// Payment Intents
// =============================================================================

export interface StripePaymentIntent {
  id: string;
  object: 'payment_intent';
  amount: number;
  amount_capturable?: number;
  amount_received?: number;
  application?: string | null;
  application_fee_amount?: number | null;
  canceled_at?: number | null;
  cancellation_reason?: string | null;
  capture_method: 'automatic' | 'manual';
  client_secret?: string | null;
  confirmation_method: 'automatic' | 'manual';
  created: number;
  currency: string;
  customer?: string | null;
  description?: string | null;
  invoice?: string | null;
  last_payment_error?: StripePaymentError | null;
  latest_charge?: string | null;
  livemode: boolean;
  metadata: StripeMetadata;
  next_action?: object | null;
  on_behalf_of?: string | null;
  payment_method?: string | null;
  payment_method_options?: object | null;
  payment_method_types: string[];
  processing?: object | null;
  receipt_email?: string | null;
  review?: string | null;
  setup_future_usage?: 'off_session' | 'on_session' | null;
  shipping?: StripeShipping | null;
  statement_descriptor?: string | null;
  statement_descriptor_suffix?: string | null;
  status: StripePaymentIntentStatus;
  transfer_data?: object | null;
  transfer_group?: string | null;
}

export type StripePaymentIntentStatus =
  | 'requires_payment_method'
  | 'requires_confirmation'
  | 'requires_action'
  | 'processing'
  | 'requires_capture'
  | 'canceled'
  | 'succeeded';

export interface StripePaymentError {
  charge?: string | null;
  code?: string | null;
  decline_code?: string | null;
  doc_url?: string | null;
  message?: string | null;
  param?: string | null;
  payment_intent?: object | null;
  payment_method?: object | null;
  payment_method_type?: string | null;
  type: string;
}

// =============================================================================
// Setup Intents
// =============================================================================

export interface StripeSetupIntent {
  id: string;
  object: 'setup_intent';
  application?: string | null;
  cancellation_reason?: string | null;
  client_secret?: string | null;
  created: number;
  customer?: string | null;
  description?: string | null;
  last_setup_error?: StripePaymentError | null;
  latest_attempt?: string | null;
  livemode: boolean;
  mandate?: string | null;
  metadata: StripeMetadata;
  next_action?: object | null;
  on_behalf_of?: string | null;
  payment_method?: string | null;
  payment_method_options?: object | null;
  payment_method_types: string[];
  single_use_mandate?: string | null;
  status: StripeSetupIntentStatus;
  usage: 'off_session' | 'on_session';
}

export type StripeSetupIntentStatus =
  | 'requires_payment_method'
  | 'requires_confirmation'
  | 'requires_action'
  | 'processing'
  | 'canceled'
  | 'succeeded';

// =============================================================================
// Payment Methods
// =============================================================================

export interface StripePaymentMethod {
  id: string;
  object: 'payment_method';
  billing_details: StripeBillingDetails;
  card?: StripeCardDetails | null;
  created: number;
  customer?: string | null;
  livemode: boolean;
  metadata: StripeMetadata;
  type: string;
}

export interface StripeBillingDetails {
  address?: StripeAddress | null;
  email?: string | null;
  name?: string | null;
  phone?: string | null;
}

export interface StripeCardDetails {
  brand: string;
  checks?: object | null;
  country?: string | null;
  exp_month: number;
  exp_year: number;
  fingerprint?: string | null;
  funding: string;
  generated_from?: object | null;
  last4: string;
  networks?: object | null;
  three_d_secure_usage?: object | null;
  wallet?: object | null;
}

// =============================================================================
// Charges
// =============================================================================

export interface StripeCharge {
  id: string;
  object: 'charge';
  amount: number;
  amount_captured: number;
  amount_refunded: number;
  application?: string | null;
  application_fee?: string | null;
  application_fee_amount?: number | null;
  balance_transaction?: string | null;
  billing_details: StripeBillingDetails;
  calculated_statement_descriptor?: string | null;
  captured: boolean;
  created: number;
  currency: string;
  customer?: string | null;
  description?: string | null;
  destination?: string | null;
  dispute?: string | null;
  disputed: boolean;
  failure_balance_transaction?: string | null;
  failure_code?: string | null;
  failure_message?: string | null;
  fraud_details?: object | null;
  invoice?: string | null;
  livemode: boolean;
  metadata: StripeMetadata;
  on_behalf_of?: string | null;
  outcome?: StripeChargeOutcome | null;
  paid: boolean;
  payment_intent?: string | null;
  payment_method?: string | null;
  payment_method_details?: object | null;
  receipt_email?: string | null;
  receipt_number?: string | null;
  receipt_url?: string | null;
  refunded: boolean;
  refunds?: StripeListResponse<StripeRefund>;
  review?: string | null;
  shipping?: StripeShipping | null;
  source?: object | null;
  source_transfer?: string | null;
  statement_descriptor?: string | null;
  statement_descriptor_suffix?: string | null;
  status: 'succeeded' | 'pending' | 'failed';
  transfer?: string | null;
  transfer_data?: object | null;
  transfer_group?: string | null;
}

export interface StripeChargeOutcome {
  network_status?: string | null;
  reason?: string | null;
  risk_level?: string | null;
  risk_score?: number | null;
  rule?: string | null;
  seller_message?: string | null;
  type: string;
}

// =============================================================================
// Refunds
// =============================================================================

export interface StripeRefund {
  id: string;
  object: 'refund';
  amount: number;
  balance_transaction?: string | null;
  charge?: string | null;
  created: number;
  currency: string;
  description?: string | null;
  failure_balance_transaction?: string | null;
  failure_reason?: string | null;
  metadata: StripeMetadata;
  payment_intent?: string | null;
  reason?: 'duplicate' | 'fraudulent' | 'requested_by_customer' | null;
  receipt_number?: string | null;
  source_transfer_reversal?: string | null;
  status?: 'pending' | 'succeeded' | 'failed' | 'canceled' | null;
  transfer_reversal?: string | null;
}

// =============================================================================
// Disputes
// =============================================================================

export interface StripeDispute {
  id: string;
  object: 'dispute';
  amount: number;
  balance_transactions: StripeBalanceTransaction[];
  charge: string;
  created: number;
  currency: string;
  evidence: object;
  evidence_details: object;
  is_charge_refundable: boolean;
  livemode: boolean;
  metadata: StripeMetadata;
  payment_intent?: string | null;
  reason: string;
  status: StripeDisputeStatus;
}

export type StripeDisputeStatus =
  | 'warning_needs_response'
  | 'warning_under_review'
  | 'warning_closed'
  | 'needs_response'
  | 'under_review'
  | 'charge_refunded'
  | 'won'
  | 'lost';

// =============================================================================
// Products
// =============================================================================

export interface StripeProduct {
  id: string;
  object: 'product';
  active: boolean;
  created: number;
  default_price?: string | null;
  description?: string | null;
  images: string[];
  livemode: boolean;
  metadata: StripeMetadata;
  name: string;
  package_dimensions?: object | null;
  shippable?: boolean | null;
  statement_descriptor?: string | null;
  tax_code?: string | null;
  type: 'good' | 'service';
  unit_label?: string | null;
  updated: number;
  url?: string | null;
}

// =============================================================================
// Prices
// =============================================================================

export interface StripePrice {
  id: string;
  object: 'price';
  active: boolean;
  billing_scheme: 'per_unit' | 'tiered';
  created: number;
  currency: string;
  custom_unit_amount?: object | null;
  livemode: boolean;
  lookup_key?: string | null;
  metadata: StripeMetadata;
  nickname?: string | null;
  product: string;
  recurring?: StripePriceRecurring | null;
  tax_behavior?: 'exclusive' | 'inclusive' | 'unspecified' | null;
  tiers_mode?: 'graduated' | 'volume' | null;
  transform_quantity?: object | null;
  type: 'one_time' | 'recurring';
  unit_amount?: number | null;
  unit_amount_decimal?: string | null;
}

export interface StripePriceRecurring {
  aggregate_usage?: 'last_during_period' | 'last_ever' | 'max' | 'sum' | null;
  interval: 'day' | 'week' | 'month' | 'year';
  interval_count: number;
  trial_period_days?: number | null;
  usage_type: 'licensed' | 'metered';
}

// =============================================================================
// Subscriptions
// =============================================================================

export interface StripeSubscription {
  id: string;
  object: 'subscription';
  application?: string | null;
  application_fee_percent?: number | null;
  automatic_tax: object;
  billing_cycle_anchor: number;
  billing_thresholds?: object | null;
  cancel_at?: number | null;
  cancel_at_period_end: boolean;
  canceled_at?: number | null;
  cancellation_details?: object | null;
  collection_method: 'charge_automatically' | 'send_invoice';
  created: number;
  currency: string;
  current_period_end: number;
  current_period_start: number;
  customer: string;
  days_until_due?: number | null;
  default_payment_method?: string | null;
  default_source?: string | null;
  default_tax_rates?: object[] | null;
  description?: string | null;
  discount?: StripeDiscount | null;
  ended_at?: number | null;
  items: StripeListResponse<StripeSubscriptionItem>;
  latest_invoice?: string | null;
  livemode: boolean;
  metadata: StripeMetadata;
  next_pending_invoice_item_invoice?: number | null;
  on_behalf_of?: string | null;
  pause_collection?: object | null;
  payment_settings?: object | null;
  pending_invoice_item_interval?: object | null;
  pending_setup_intent?: string | null;
  pending_update?: object | null;
  schedule?: string | null;
  start_date: number;
  status: StripeSubscriptionStatus;
  test_clock?: string | null;
  transfer_data?: object | null;
  trial_end?: number | null;
  trial_settings?: object | null;
  trial_start?: number | null;
}

export type StripeSubscriptionStatus =
  | 'incomplete'
  | 'incomplete_expired'
  | 'trialing'
  | 'active'
  | 'past_due'
  | 'canceled'
  | 'unpaid'
  | 'paused';

export interface StripeSubscriptionItem {
  id: string;
  object: 'subscription_item';
  billing_thresholds?: object | null;
  created: number;
  metadata: StripeMetadata;
  price: StripePrice;
  quantity?: number | null;
  subscription: string;
  tax_rates?: object[] | null;
}

// =============================================================================
// Invoices
// =============================================================================

export interface StripeInvoice {
  id: string;
  object: 'invoice';
  account_country?: string | null;
  account_name?: string | null;
  account_tax_ids?: string[] | null;
  amount_due: number;
  amount_paid: number;
  amount_remaining: number;
  amount_shipping: number;
  application?: string | null;
  application_fee_amount?: number | null;
  attempt_count: number;
  attempted: boolean;
  auto_advance?: boolean | null;
  automatic_tax: object;
  billing_reason?: string | null;
  charge?: string | null;
  collection_method: 'charge_automatically' | 'send_invoice';
  created: number;
  currency: string;
  custom_fields?: object[] | null;
  customer?: string | null;
  customer_address?: StripeAddress | null;
  customer_email?: string | null;
  customer_name?: string | null;
  customer_phone?: string | null;
  customer_shipping?: StripeShipping | null;
  customer_tax_exempt?: string | null;
  customer_tax_ids?: object[] | null;
  default_payment_method?: string | null;
  default_source?: string | null;
  default_tax_rates?: object[] | null;
  description?: string | null;
  discount?: StripeDiscount | null;
  discounts?: string[] | null;
  due_date?: number | null;
  effective_at?: number | null;
  ending_balance?: number | null;
  footer?: string | null;
  from_invoice?: object | null;
  hosted_invoice_url?: string | null;
  invoice_pdf?: string | null;
  last_finalization_error?: object | null;
  latest_revision?: string | null;
  lines: StripeListResponse<StripeInvoiceLineItem>;
  livemode: boolean;
  metadata: StripeMetadata;
  next_payment_attempt?: number | null;
  number?: string | null;
  on_behalf_of?: string | null;
  paid: boolean;
  paid_out_of_band: boolean;
  payment_intent?: string | null;
  payment_settings?: object | null;
  period_end: number;
  period_start: number;
  post_payment_credit_notes_amount: number;
  pre_payment_credit_notes_amount: number;
  quote?: string | null;
  receipt_number?: string | null;
  rendering?: object | null;
  shipping_cost?: object | null;
  shipping_details?: StripeShipping | null;
  starting_balance: number;
  statement_descriptor?: string | null;
  status?: StripeInvoiceStatus | null;
  status_transitions: object;
  subscription?: string | null;
  subscription_details?: object | null;
  subtotal: number;
  subtotal_excluding_tax?: number | null;
  tax?: number | null;
  test_clock?: string | null;
  total: number;
  total_discount_amounts?: object[] | null;
  total_excluding_tax?: number | null;
  total_tax_amounts?: object[] | null;
  transfer_data?: object | null;
  webhooks_delivered_at?: number | null;
}

export type StripeInvoiceStatus = 'draft' | 'open' | 'paid' | 'uncollectible' | 'void';

export interface StripeInvoiceLineItem {
  id: string;
  object: 'line_item';
  amount: number;
  amount_excluding_tax?: number | null;
  currency: string;
  description?: string | null;
  discount_amounts?: object[] | null;
  discountable: boolean;
  discounts?: string[] | null;
  invoice_item?: string | null;
  livemode: boolean;
  metadata: StripeMetadata;
  period: { start: number; end: number };
  price?: StripePrice | null;
  proration: boolean;
  proration_details?: object | null;
  quantity?: number | null;
  subscription?: string | null;
  subscription_item?: string | null;
  tax_amounts?: object[] | null;
  tax_rates?: object[] | null;
  type: 'invoiceitem' | 'subscription';
  unit_amount_excluding_tax?: string | null;
}

// =============================================================================
// Invoice Items
// =============================================================================

export interface StripeInvoiceItem {
  id: string;
  object: 'invoiceitem';
  amount: number;
  currency: string;
  customer: string;
  date: number;
  description?: string | null;
  discountable: boolean;
  discounts?: string[] | null;
  invoice?: string | null;
  livemode: boolean;
  metadata: StripeMetadata;
  period: { start: number; end: number };
  price?: StripePrice | null;
  proration: boolean;
  quantity: number;
  subscription?: string | null;
  subscription_item?: string | null;
  tax_rates?: object[] | null;
  test_clock?: string | null;
  unit_amount?: number | null;
  unit_amount_decimal?: string | null;
}

// =============================================================================
// Coupons
// =============================================================================

export interface StripeCoupon {
  id: string;
  object: 'coupon';
  amount_off?: number | null;
  created: number;
  currency?: string | null;
  duration: 'forever' | 'once' | 'repeating';
  duration_in_months?: number | null;
  livemode: boolean;
  max_redemptions?: number | null;
  metadata: StripeMetadata;
  name?: string | null;
  percent_off?: number | null;
  redeem_by?: number | null;
  times_redeemed: number;
  valid: boolean;
}

// =============================================================================
// Promotion Codes
// =============================================================================

export interface StripePromotionCode {
  id: string;
  object: 'promotion_code';
  active: boolean;
  code: string;
  coupon: StripeCoupon;
  created: number;
  customer?: string | null;
  expires_at?: number | null;
  livemode: boolean;
  max_redemptions?: number | null;
  metadata: StripeMetadata;
  restrictions: object;
  times_redeemed: number;
}

// =============================================================================
// Discounts
// =============================================================================

export interface StripeDiscount {
  id: string;
  object: 'discount';
  checkout_session?: string | null;
  coupon: StripeCoupon;
  customer?: string | null;
  end?: number | null;
  invoice?: string | null;
  invoice_item?: string | null;
  promotion_code?: string | null;
  start: number;
  subscription?: string | null;
  subscription_item?: string | null;
}

// =============================================================================
// Tax Rates
// =============================================================================

export interface StripeTaxRate {
  id: string;
  object: 'tax_rate';
  active: boolean;
  country?: string | null;
  created: number;
  description?: string | null;
  display_name: string;
  effective_percentage?: number | null;
  inclusive: boolean;
  jurisdiction?: string | null;
  jurisdiction_level?: string | null;
  livemode: boolean;
  metadata: StripeMetadata;
  percentage: number;
  state?: string | null;
  tax_type?: string | null;
}

// =============================================================================
// Checkout Sessions
// =============================================================================

export interface StripeCheckoutSession {
  id: string;
  object: 'checkout.session';
  after_expiration?: object | null;
  allow_promotion_codes?: boolean | null;
  amount_subtotal?: number | null;
  amount_total?: number | null;
  automatic_tax: object;
  billing_address_collection?: string | null;
  cancel_url?: string | null;
  client_reference_id?: string | null;
  client_secret?: string | null;
  consent?: object | null;
  consent_collection?: object | null;
  created: number;
  currency?: string | null;
  currency_conversion?: object | null;
  custom_fields?: object[] | null;
  custom_text?: object | null;
  customer?: string | null;
  customer_creation?: string | null;
  customer_details?: object | null;
  customer_email?: string | null;
  expires_at: number;
  invoice?: string | null;
  invoice_creation?: object | null;
  livemode: boolean;
  locale?: string | null;
  metadata: StripeMetadata;
  mode: 'payment' | 'setup' | 'subscription';
  payment_intent?: string | null;
  payment_link?: string | null;
  payment_method_collection?: string | null;
  payment_method_configuration_details?: object | null;
  payment_method_options?: object | null;
  payment_method_types?: string[] | null;
  payment_status: 'no_payment_required' | 'paid' | 'unpaid';
  phone_number_collection?: object | null;
  recovered_from?: string | null;
  redirect_on_completion?: string | null;
  return_url?: string | null;
  saved_payment_method_options?: object | null;
  setup_intent?: string | null;
  shipping_address_collection?: object | null;
  shipping_cost?: object | null;
  shipping_details?: StripeShipping | null;
  shipping_options?: object[] | null;
  status: 'complete' | 'expired' | 'open' | null;
  submit_type?: string | null;
  subscription?: string | null;
  success_url?: string | null;
  total_details?: object | null;
  ui_mode?: string | null;
  url?: string | null;
}

// =============================================================================
// Payouts
// =============================================================================

export interface StripePayout {
  id: string;
  object: 'payout';
  amount: number;
  arrival_date: number;
  automatic: boolean;
  balance_transaction?: string | null;
  created: number;
  currency: string;
  description?: string | null;
  destination?: string | null;
  failure_balance_transaction?: string | null;
  failure_code?: string | null;
  failure_message?: string | null;
  livemode: boolean;
  metadata: StripeMetadata;
  method: 'standard' | 'instant';
  original_payout?: string | null;
  reconciliation_status: 'completed' | 'in_progress' | 'not_applicable';
  reversed_by?: string | null;
  source_type: 'bank_account' | 'card' | 'fpx';
  statement_descriptor?: string | null;
  status: 'paid' | 'pending' | 'in_transit' | 'canceled' | 'failed';
  type: 'bank_account' | 'card';
}

// =============================================================================
// Transfers (Connect)
// =============================================================================

export interface StripeTransfer {
  id: string;
  object: 'transfer';
  amount: number;
  amount_reversed: number;
  balance_transaction?: string | null;
  created: number;
  currency: string;
  description?: string | null;
  destination?: string | null;
  destination_payment?: string | null;
  livemode: boolean;
  metadata: StripeMetadata;
  reversals: StripeListResponse<StripeTransferReversal>;
  reversed: boolean;
  source_transaction?: string | null;
  source_type?: string | null;
  transfer_group?: string | null;
}

export interface StripeTransferReversal {
  id: string;
  object: 'transfer_reversal';
  amount: number;
  balance_transaction?: string | null;
  created: number;
  currency: string;
  destination_payment_refund?: string | null;
  metadata: StripeMetadata;
  source_refund?: string | null;
  transfer: string;
}

// =============================================================================
// Connect Accounts
// =============================================================================

export interface StripeAccount {
  id: string;
  object: 'account';
  business_profile?: object | null;
  business_type?: 'company' | 'government_entity' | 'individual' | 'non_profit' | null;
  capabilities?: object | null;
  charges_enabled: boolean;
  company?: object | null;
  controller?: object | null;
  country?: string | null;
  created?: number | null;
  default_currency?: string | null;
  details_submitted: boolean;
  email?: string | null;
  external_accounts?: StripeListResponse<object>;
  future_requirements?: object | null;
  individual?: object | null;
  metadata: StripeMetadata;
  payouts_enabled: boolean;
  requirements?: object | null;
  settings?: object | null;
  tos_acceptance?: object | null;
  type: 'custom' | 'express' | 'standard';
}

// =============================================================================
// Events
// =============================================================================

export interface StripeEvent {
  id: string;
  object: 'event';
  account?: string | null;
  api_version?: string | null;
  created: number;
  data: {
    object: object;
    previous_attributes?: object | null;
  };
  livemode: boolean;
  pending_webhooks: number;
  request?: {
    id?: string | null;
    idempotency_key?: string | null;
  } | null;
  type: string;
}

// =============================================================================
// Plans (Legacy, use Prices)
// =============================================================================

export interface StripePlan {
  id: string;
  object: 'plan';
  active: boolean;
  aggregate_usage?: string | null;
  amount?: number | null;
  amount_decimal?: string | null;
  billing_scheme: 'per_unit' | 'tiered';
  created: number;
  currency: string;
  interval: 'day' | 'week' | 'month' | 'year';
  interval_count: number;
  livemode: boolean;
  metadata: StripeMetadata;
  nickname?: string | null;
  product?: string | null;
  tiers_mode?: 'graduated' | 'volume' | null;
  transform_usage?: object | null;
  trial_period_days?: number | null;
  usage_type: 'licensed' | 'metered';
}

// =============================================================================
// Error Response
// =============================================================================

export interface StripeError {
  error: {
    type: string;
    code?: string;
    decline_code?: string;
    message?: string;
    param?: string;
    doc_url?: string;
  };
}
