-- =============================================================================
-- Many Cow Farm Investment Platform - Initial Seed Data
-- =============================================================================
-- IMPORTANT: Contains ONLY the 4 configurable investment packages and initial
-- public platform settings. NO fake users, NO fake investments, NO fake profits,
-- and NO fake transaction records.
-- =============================================================================

INSERT INTO public.investment_packages (
  slug, name, description, amount, daily_profit_rate, duration_days,
  status, is_featured, sort_order, highlights
)
VALUES
  (
    'starter',
    'Starter Package',
    'Designed for first-time livestock investors seeking transparent exposure to dairy herd operations with a modest entry capital.',
    10000.00,
    0.4000,
    90,
    'active',
    FALSE,
    1,
    '["Co-funded dairy cattle allocation", "Daily projected profit tracking", "Online farm status reporting", "Easypaisa, JazzCash & Bank payouts"]'::jsonb
  ),
  (
    'silver',
    'Silver Package',
    'Balanced agricultural participation backing milk production and rotational fodder management across expanding herd units.',
    25000.00,
    0.5000,
    120,
    'active',
    FALSE,
    2,
    '["Dedicated herd unit share", "Priority daily ledger reporting", "Quarterly veterinary health summaries", "Easypaisa, JazzCash & Bank payouts"]'::jsonb
  ),
  (
    'gold',
    'Gold Package',
    'Our most popular tier supporting high-yield dairy cattle, cold-chain milk logistics, and structured farm expansion.',
    50000.00,
    0.6000,
    150,
    'active',
    TRUE,
    3,
    '["Expanded dairy cattle unit allocation", "Cold-chain & milk yield participation", "Priority withdrawal review queue", "Dedicated investor support desk"]'::jsonb
  ),
  (
    'premium',
    'Premium Package',
    'Institutional-grade farm participation designed for long-horizon investors supporting full-cycle herd breeding and commercial dairy supply.',
    100000.00,
    0.7500,
    180,
    'active',
    FALSE,
    4,
    '["Full-cycle herd & breeding allocation", "Scheduled on-site farm visit access", "Detailed monthly farm performance briefs", "Priority payout processing"]'::jsonb
  )
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.website_settings (key, value, description)
VALUES
  (
    'platform_info',
    '{
      "name": "Many Cow Farm",
      "tagline": "Modern Livestock & Dairy Investment Platform",
      "support_email": "support@manycowfarm.com",
      "support_phone": "+92 300 0000000",
      "whatsapp": "+92 300 0000000",
      "address": "Agricultural Estate Road, District Sahiwal, Punjab, Pakistan",
      "office_hours": "Mon – Sat, 9:00 AM – 6:00 PM PKT",
      "currency": "PKR",
      "currency_symbol": "Rs."
    }'::jsonb,
    'Public brand and contact information shown across the website.'
  ),
  (
    'financial_rules',
    '{
      "min_withdrawal": 1000,
      "withdrawal_fee_percent": 0,
      "profit_payout_schedule": "Daily after farm ledger verification (once per calendar day per active investment)",
      "maintenance_mode": false
    }'::jsonb,
    'Operational rules enforced server-side for withdrawals and payouts.'
  ),
  (
    'payment_instructions',
    '{
      "bank_name": "Configure Bank Name in Admin Settings",
      "bank_account_title": "Many Cow Farm Pvt. Ltd.",
      "bank_account_number": "Configure IBAN / Account Number in Admin Settings",
      "easypaisa_title": "Configure Easypaisa Title",
      "easypaisa_number": "Configure Easypaisa Number",
      "jazzcash_title": "Configure JazzCash Title",
      "jazzcash_number": "Configure JazzCash Number",
      "note": "Transfer your exact package amount using one of the verified farm accounts above, then submit the transaction reference ID in your investment request for admin verification."
    }'::jsonb,
    'Verified payment accounts shown to investors when submitting an investment request.'
  ),
  (
    'risk_disclosure',
    '{
      "banner": "Projected returns are illustrative estimates based on historical livestock and dairy operations and are not guaranteed. Actual returns depend on farm performance, milk yield, feed costs, livestock health, and market conditions.",
      "full_notice": "Investing in agricultural and livestock operations carries inherent risks, including cattle health events, fluctuations in feed and veterinary expenses, seasonal dairy yield variance, regulatory changes, and liquidity constraints during active farm cycles. Projected daily profit rates and total projected returns displayed on this platform represent planning estimates configured by farm management and do not constitute guaranteed, fixed, or risk-free income. Investors should evaluate their personal financial situation and risk tolerance before participating."
    }'::jsonb,
    'Mandatory transparent risk and projected return disclosure.'
  )
ON CONFLICT (key) DO NOTHING;
