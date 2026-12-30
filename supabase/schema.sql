-- =============================================================================
-- Many Cow Farm Investment Platform - PostgreSQL Schema (Supabase)
-- =============================================================================
-- Features:
--   * Strict NUMERIC(14,2) monetary precision (no floating-point errors)
--   * Unique (investment_id, profit_date) constraint preventing duplicate credits
--   * Atomic SECURITY DEFINER RPC functions with row-level locking (FOR UPDATE)
--   * Row Level Security (RLS) enabled on every table
--   * Zero fake transaction records
--   * Complete immutable audit ledger in `transactions`
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- -----------------------------------------------------------------------------
-- 1. PROFILES (1:1 with auth.users)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id                  UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email               TEXT UNIQUE NOT NULL,
  full_name           TEXT NOT NULL DEFAULT '',
  phone               TEXT NOT NULL DEFAULT '',
  city                TEXT NOT NULL DEFAULT '',
  role                TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  is_active           BOOLEAN NOT NULL DEFAULT TRUE,
  available_balance   NUMERIC(14, 2) NOT NULL DEFAULT 0.00 CHECK (available_balance >= 0),
  total_invested      NUMERIC(14, 2) NOT NULL DEFAULT 0.00 CHECK (total_invested >= 0),
  total_earned        NUMERIC(14, 2) NOT NULL DEFAULT 0.00 CHECK (total_earned >= 0),
  pending_withdrawal  NUMERIC(14, 2) NOT NULL DEFAULT 0.00 CHECK (pending_withdrawal >= 0),
  total_withdrawn     NUMERIC(14, 2) NOT NULL DEFAULT 0.00 CHECK (total_withdrawn >= 0),
  default_payout_method TEXT CHECK (default_payout_method IN ('easypaisa', 'jazzcash', 'bank')),
  default_account_title TEXT NOT NULL DEFAULT '',
  default_account_number TEXT NOT NULL DEFAULT '',
  default_bank_name   TEXT NOT NULL DEFAULT '',
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Automatically create a profile row when a Supabase Auth user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, phone)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'phone', '')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- -----------------------------------------------------------------------------
-- 2. INVESTMENT PACKAGES (Admin configurable)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.investment_packages (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug                TEXT UNIQUE NOT NULL,
  name                TEXT NOT NULL,
  description         TEXT NOT NULL DEFAULT '',
  amount              NUMERIC(14, 2) NOT NULL CHECK (amount > 0),
  daily_profit_rate   NUMERIC(6, 4) NOT NULL CHECK (daily_profit_rate >= 0 AND daily_profit_rate <= 25),
  duration_days       INTEGER NOT NULL CHECK (duration_days >= 1 AND duration_days <= 3650),
  status              TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  is_featured         BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order          INTEGER NOT NULL DEFAULT 0,
  highlights          JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 3. INVESTMENTS (Snapshots package rates at approval for ledger integrity)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.investments (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_code      TEXT UNIQUE NOT NULL DEFAULT ('INV-' || UPPER(SUBSTRING(REPLACE(gen_random_uuid()::TEXT, '-', ''), 1, 8))),
  user_id             UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  package_id          UUID NOT NULL REFERENCES public.investment_packages(id) ON DELETE RESTRICT,
  package_name        TEXT NOT NULL,
  amount              NUMERIC(14, 2) NOT NULL CHECK (amount > 0),
  daily_profit_rate   NUMERIC(6, 4) NOT NULL CHECK (daily_profit_rate >= 0),
  daily_profit_amount NUMERIC(14, 2) NOT NULL CHECK (daily_profit_amount >= 0),
  duration_days       INTEGER NOT NULL CHECK (duration_days >= 1),
  total_projected_return NUMERIC(14, 2) NOT NULL CHECK (total_projected_return >= 0),
  days_credited       INTEGER NOT NULL DEFAULT 0 CHECK (days_credited >= 0),
  total_profit_earned NUMERIC(14, 2) NOT NULL DEFAULT 0.00 CHECK (total_profit_earned >= 0),
  payment_method      TEXT NOT NULL DEFAULT 'bank' CHECK (payment_method IN ('easypaisa', 'jazzcash', 'bank')),
  payment_reference   TEXT NOT NULL DEFAULT '',
  investor_notes      TEXT NOT NULL DEFAULT '',
  status              TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'completed', 'rejected')),
  risk_acknowledged   BOOLEAN NOT NULL DEFAULT FALSE,
  approved_by         UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  approved_at         TIMESTAMPTZ,
  start_date          DATE,
  end_date            DATE,
  admin_notes         TEXT NOT NULL DEFAULT '',
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_investments_user_id ON public.investments(user_id);
CREATE INDEX IF NOT EXISTS idx_investments_status ON public.investments(status);
CREATE INDEX IF NOT EXISTS idx_investments_created_at ON public.investments(created_at DESC);

-- -----------------------------------------------------------------------------
-- 4. DAILY PROFITS (Strict idempotency per investment + calendar date)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.daily_profits (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  investment_id       UUID NOT NULL REFERENCES public.investments(id) ON DELETE RESTRICT,
  user_id             UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  profit_date         DATE NOT NULL,
  amount              NUMERIC(14, 2) NOT NULL CHECK (amount >= 0),
  rate_applied        NUMERIC(6, 4) NOT NULL,
  note                TEXT NOT NULL DEFAULT 'Daily farm profit distribution',
  created_by          UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_daily_profit_investment_date UNIQUE (investment_id, profit_date)
);

CREATE INDEX IF NOT EXISTS idx_daily_profits_user_date ON public.daily_profits(user_id, profit_date DESC);
CREATE INDEX IF NOT EXISTS idx_daily_profits_date ON public.daily_profits(profit_date DESC);

-- -----------------------------------------------------------------------------
-- 5. WITHDRAWALS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.withdrawals (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_code      TEXT UNIQUE NOT NULL DEFAULT ('WDR-' || UPPER(SUBSTRING(REPLACE(gen_random_uuid()::TEXT, '-', ''), 1, 8))),
  user_id             UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  amount              NUMERIC(14, 2) NOT NULL CHECK (amount > 0),
  fee                 NUMERIC(14, 2) NOT NULL DEFAULT 0.00 CHECK (fee >= 0),
  net_amount          NUMERIC(14, 2) NOT NULL CHECK (net_amount >= 0),
  method              TEXT NOT NULL CHECK (method IN ('easypaisa', 'jazzcash', 'bank')),
  account_title       TEXT NOT NULL,
  account_number      TEXT NOT NULL,
  bank_name           TEXT NOT NULL DEFAULT '',
  status              TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'processing', 'completed', 'rejected')),
  user_notes          TEXT NOT NULL DEFAULT '',
  admin_notes         TEXT NOT NULL DEFAULT '',
  processed_by        UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  processed_at        TIMESTAMPTZ,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_withdrawals_user_id ON public.withdrawals(user_id);
CREATE INDEX IF NOT EXISTS idx_withdrawals_status ON public.withdrawals(status);
CREATE INDEX IF NOT EXISTS idx_withdrawals_created_at ON public.withdrawals(created_at DESC);

-- -----------------------------------------------------------------------------
-- 6. TRANSACTIONS (Immutable financial ledger)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.transactions (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  type                TEXT NOT NULL CHECK (type IN (
    'investment_approved',
    'daily_profit',
    'withdrawal_request',
    'withdrawal_completed',
    'withdrawal_refund',
    'admin_credit',
    'admin_debit'
  )),
  direction           TEXT NOT NULL CHECK (direction IN ('credit', 'debit', 'info')),
  amount              NUMERIC(14, 2) NOT NULL CHECK (amount >= 0),
  balance_after       NUMERIC(14, 2) NOT NULL CHECK (balance_after >= 0),
  reference_type      TEXT NOT NULL,
  reference_id        UUID,
  description         TEXT NOT NULL,
  metadata            JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_by          UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_transactions_user_created ON public.transactions(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_type ON public.transactions(type);
CREATE INDEX IF NOT EXISTS idx_transactions_created_at ON public.transactions(created_at DESC);

-- -----------------------------------------------------------------------------
-- 7. WEBSITE SETTINGS (Key/Value JSONB)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.website_settings (
  key                 TEXT PRIMARY KEY,
  value               JSONB NOT NULL,
  description         TEXT NOT NULL DEFAULT '',
  updated_by          UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 8. CONTACT MESSAGES
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name                TEXT NOT NULL,
  email               TEXT NOT NULL,
  phone               TEXT NOT NULL DEFAULT '',
  subject             TEXT NOT NULL,
  message             TEXT NOT NULL,
  status              TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'read', 'resolved')),
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 9. updated_at HELPER TRIGGER
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_packages_updated_at ON public.investment_packages;
CREATE TRIGGER trg_packages_updated_at BEFORE UPDATE ON public.investment_packages
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_investments_updated_at ON public.investments;
CREATE TRIGGER trg_investments_updated_at BEFORE UPDATE ON public.investments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_withdrawals_updated_at ON public.withdrawals;
CREATE TRIGGER trg_withdrawals_updated_at BEFORE UPDATE ON public.withdrawals
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 10. ATOMIC FINANCIAL RPC FUNCTIONS (Execute ONLY via service_role on backend)
-- -----------------------------------------------------------------------------

-- 10a. Approve or Reject an Investment Request
CREATE OR REPLACE FUNCTION public.admin_process_investment(
  p_investment_id UUID,
  p_action        TEXT, -- 'approve' | 'reject'
  p_admin_id      UUID,
  p_admin_notes   TEXT DEFAULT ''
)
RETURNS public.investments
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_inv     public.investments;
  v_profile public.profiles;
  v_start   DATE := CURRENT_DATE;
BEGIN
  IF p_action NOT IN ('approve', 'reject') THEN
    RAISE EXCEPTION 'Invalid action: %', p_action;
  END IF;

  SELECT * INTO v_inv FROM public.investments WHERE id = p_investment_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Investment not found';
  END IF;

  IF v_inv.status <> 'pending' THEN
    RAISE EXCEPTION 'Only pending investments can be processed (current status: %)', v_inv.status;
  END IF;

  SELECT * INTO v_profile FROM public.profiles WHERE id = v_inv.user_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Investor profile not found';
  END IF;

  IF p_action = 'approve' THEN
    UPDATE public.investments
    SET status = 'active',
        approved_by = p_admin_id,
        approved_at = NOW(),
        start_date = v_start,
        end_date = v_start + (v_inv.duration_days - 1),
        admin_notes = COALESCE(p_admin_notes, '')
    WHERE id = p_investment_id
    RETURNING * INTO v_inv;

    UPDATE public.profiles
    SET total_invested = total_invested + v_inv.amount
    WHERE id = v_inv.user_id
    RETURNING * INTO v_profile;

    INSERT INTO public.transactions (
      user_id, type, direction, amount, balance_after,
      reference_type, reference_id, description, metadata, created_by
    ) VALUES (
      v_inv.user_id,
      'investment_approved',
      'info',
      v_inv.amount,
      v_profile.available_balance,
      'investment',
      v_inv.id,
      'Investment approved: ' || v_inv.package_name || ' (' || v_inv.reference_code || ')',
      jsonb_build_object(
        'reference_code', v_inv.reference_code,
        'package_name', v_inv.package_name,
        'daily_profit_rate', v_inv.daily_profit_rate,
        'duration_days', v_inv.duration_days
      ),
      p_admin_id
    );
  ELSE
    UPDATE public.investments
    SET status = 'rejected',
        approved_by = p_admin_id,
        approved_at = NOW(),
        admin_notes = COALESCE(p_admin_notes, '')
    WHERE id = p_investment_id
    RETURNING * INTO v_inv;
  END IF;

  RETURN v_inv;
END;
$$;

-- 10b. Idempotent Daily Profit Distribution (Zero Duplicates Guaranteed!)
CREATE OR REPLACE FUNCTION public.run_daily_profit_distribution(
  p_profit_date DATE DEFAULT CURRENT_DATE,
  p_admin_id    UUID DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_inv         RECORD;
  v_profit_id   UUID;
  v_new_balance NUMERIC(14, 2);
  v_credited    INTEGER := 0;
  v_skipped     INTEGER := 0;
  v_completed   INTEGER := 0;
  v_total_paid  NUMERIC(14, 2) := 0.00;
  v_amount      NUMERIC(14, 2);
  v_new_days    INTEGER;
BEGIN
  FOR v_inv IN
    SELECT *
    FROM public.investments
    WHERE status = 'active'
      AND start_date IS NOT NULL
      AND start_date <= p_profit_date
      AND days_credited < duration_days
    ORDER BY approved_at ASC
    FOR UPDATE
  LOOP
    v_amount := ROUND((v_inv.amount * v_inv.daily_profit_rate) / 100.0, 2);

    -- Attempt insert guarded by UNIQUE(investment_id, profit_date)
    INSERT INTO public.daily_profits (
      investment_id, user_id, profit_date, amount, rate_applied, note, created_by
    ) VALUES (
      v_inv.id,
      v_inv.user_id,
      p_profit_date,
      v_amount,
      v_inv.daily_profit_rate,
      'Daily projected profit credit for ' || v_inv.package_name || ' (' || v_inv.reference_code || ')',
      p_admin_id
    )
    ON CONFLICT (investment_id, profit_date) DO NOTHING
    RETURNING id INTO v_profit_id;

    IF v_profit_id IS NULL THEN
      v_skipped := v_skipped + 1;
      CONTINUE;
    END IF;

    -- Lock profile and credit balance atomically
    UPDATE public.profiles
    SET available_balance = available_balance + v_amount,
        total_earned = total_earned + v_amount
    WHERE id = v_inv.user_id
    RETURNING available_balance INTO v_new_balance;

    v_new_days := v_inv.days_credited + 1;

    UPDATE public.investments
    SET days_credited = v_new_days,
        total_profit_earned = total_profit_earned + v_amount,
        status = CASE WHEN v_new_days >= duration_days THEN 'completed' ELSE 'active' END
    WHERE id = v_inv.id;

    IF v_new_days >= v_inv.duration_days THEN
      v_completed := v_completed + 1;
    END IF;

    INSERT INTO public.transactions (
      user_id, type, direction, amount, balance_after,
      reference_type, reference_id, description, metadata, created_by
    ) VALUES (
      v_inv.user_id,
      'daily_profit',
      'credit',
      v_amount,
      v_new_balance,
      'daily_profit',
      v_profit_id,
      'Daily profit credited (' || p_profit_date::TEXT || ') - ' || v_inv.package_name,
      jsonb_build_object(
        'investment_id', v_inv.id,
        'reference_code', v_inv.reference_code,
        'profit_date', p_profit_date,
        'day_number', v_new_days,
        'duration_days', v_inv.duration_days
      ),
      p_admin_id
    );

    v_credited := v_credited + 1;
    v_total_paid := v_total_paid + v_amount;
  END LOOP;

  RETURN jsonb_build_object(
    'profit_date', p_profit_date,
    'credited_count', v_credited,
    'skipped_duplicates', v_skipped,
    'investments_completed', v_completed,
    'total_distributed', v_total_paid
  );
END;
$$;

-- 10c. Atomic Withdrawal Request Creation (Reserves balance immediately)
CREATE OR REPLACE FUNCTION public.create_withdrawal_request(
  p_user_id        UUID,
  p_amount         NUMERIC(14, 2),
  p_fee_percent    NUMERIC(6, 4),
  p_min_amount     NUMERIC(14, 2),
  p_method         TEXT,
  p_account_title  TEXT,
  p_account_number TEXT,
  p_bank_name      TEXT DEFAULT '',
  p_user_notes     TEXT DEFAULT ''
)
RETURNS public.withdrawals
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_profile public.profiles;
  v_fee     NUMERIC(14, 2);
  v_net     NUMERIC(14, 2);
  v_wdr     public.withdrawals;
BEGIN
  IF p_method NOT IN ('easypaisa', 'jazzcash', 'bank') THEN
    RAISE EXCEPTION 'Invalid payout method';
  END IF;

  IF p_amount < p_min_amount THEN
    RAISE EXCEPTION 'Minimum withdrawal amount is Rs. %', p_min_amount;
  END IF;

  SELECT * INTO v_profile FROM public.profiles WHERE id = p_user_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'User profile not found';
  END IF;

  IF NOT v_profile.is_active THEN
    RAISE EXCEPTION 'Account is currently suspended';
  END IF;

  IF v_profile.available_balance < p_amount THEN
    RAISE EXCEPTION 'Insufficient available balance (available: Rs. %)', v_profile.available_balance;
  END IF;

  v_fee := ROUND((p_amount * GREATEST(p_fee_percent, 0)) / 100.0, 2);
  v_net := p_amount - v_fee;

  UPDATE public.profiles
  SET available_balance = available_balance - p_amount,
      pending_withdrawal = pending_withdrawal + p_amount
  WHERE id = p_user_id
  RETURNING * INTO v_profile;

  INSERT INTO public.withdrawals (
    user_id, amount, fee, net_amount, method,
    account_title, account_number, bank_name, user_notes, status
  ) VALUES (
    p_user_id, p_amount, v_fee, v_net, p_method,
    TRIM(p_account_title), TRIM(p_account_number), COALESCE(TRIM(p_bank_name), ''),
    COALESCE(TRIM(p_user_notes), ''), 'pending'
  )
  RETURNING * INTO v_wdr;

  INSERT INTO public.transactions (
    user_id, type, direction, amount, balance_after,
    reference_type, reference_id, description, metadata, created_by
  ) VALUES (
    p_user_id,
    'withdrawal_request',
    'debit',
    p_amount,
    v_profile.available_balance,
    'withdrawal',
    v_wdr.id,
    'Withdrawal requested via ' || UPPER(p_method) || ' (' || v_wdr.reference_code || ')',
    jsonb_build_object(
      'reference_code', v_wdr.reference_code,
      'method', p_method,
      'fee', v_fee,
      'net_amount', v_net
    ),
    p_user_id
  );

  RETURN v_wdr;
END;
$$;

-- 10d. Admin Withdrawal State Machine (Handles refunds safely)
CREATE OR REPLACE FUNCTION public.admin_process_withdrawal(
  p_withdrawal_id UUID,
  p_new_status    TEXT, -- 'approved' | 'processing' | 'completed' | 'rejected'
  p_admin_id      UUID,
  p_admin_notes   TEXT DEFAULT ''
)
RETURNS public.withdrawals
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_wdr     public.withdrawals;
  v_profile public.profiles;
BEGIN
  IF p_new_status NOT IN ('approved', 'processing', 'completed', 'rejected') THEN
    RAISE EXCEPTION 'Invalid withdrawal status: %', p_new_status;
  END IF;

  SELECT * INTO v_wdr FROM public.withdrawals WHERE id = p_withdrawal_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Withdrawal request not found';
  END IF;

  IF v_wdr.status IN ('completed', 'rejected') THEN
    RAISE EXCEPTION 'Withdrawal is already finalized (%)', v_wdr.status;
  END IF;

  SELECT * INTO v_profile FROM public.profiles WHERE id = v_wdr.user_id FOR UPDATE;

  UPDATE public.withdrawals
  SET status = p_new_status,
      processed_by = p_admin_id,
      processed_at = NOW(),
      admin_notes = COALESCE(p_admin_notes, v_wdr.admin_notes)
  WHERE id = p_withdrawal_id
  RETURNING * INTO v_wdr;

  IF p_new_status = 'completed' THEN
    UPDATE public.profiles
    SET pending_withdrawal = GREATEST(pending_withdrawal - v_wdr.amount, 0),
        total_withdrawn = total_withdrawn + v_wdr.amount
    WHERE id = v_wdr.user_id
    RETURNING * INTO v_profile;

    INSERT INTO public.transactions (
      user_id, type, direction, amount, balance_after,
      reference_type, reference_id, description, metadata, created_by
    ) VALUES (
      v_wdr.user_id,
      'withdrawal_completed',
      'info',
      v_wdr.amount,
      v_profile.available_balance,
      'withdrawal',
      v_wdr.id,
      'Withdrawal completed via ' || UPPER(v_wdr.method) || ' (' || v_wdr.reference_code || ')',
      jsonb_build_object('reference_code', v_wdr.reference_code, 'net_amount', v_wdr.net_amount),
      p_admin_id
    );
  ELSIF p_new_status = 'rejected' THEN
    UPDATE public.profiles
    SET pending_withdrawal = GREATEST(pending_withdrawal - v_wdr.amount, 0),
        available_balance = available_balance + v_wdr.amount
    WHERE id = v_wdr.user_id
    RETURNING * INTO v_profile;

    INSERT INTO public.transactions (
      user_id, type, direction, amount, balance_after,
      reference_type, reference_id, description, metadata, created_by
    ) VALUES (
      v_wdr.user_id,
      'withdrawal_refund',
      'credit',
      v_wdr.amount,
      v_profile.available_balance,
      'withdrawal',
      v_wdr.id,
      'Withdrawal rejected & refunded (' || v_wdr.reference_code || ')',
      jsonb_build_object('reference_code', v_wdr.reference_code, 'admin_notes', p_admin_notes),
      p_admin_id
    );
  END IF;

  RETURN v_wdr;
END;
$$;

-- 10e. Atomic Audited Admin Balance Adjustment
CREATE OR REPLACE FUNCTION public.admin_adjust_balance(
  p_user_id  UUID,
  p_mode     TEXT, -- 'credit' | 'debit'
  p_amount   NUMERIC(14, 2),
  p_reason   TEXT,
  p_admin_id UUID
)
RETURNS public.profiles
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_profile public.profiles;
BEGIN
  IF p_mode NOT IN ('credit', 'debit') THEN
    RAISE EXCEPTION 'Invalid mode: %', p_mode;
  END IF;
  IF p_amount <= 0 THEN
    RAISE EXCEPTION 'Amount must be greater than zero';
  END IF;
  IF LENGTH(TRIM(COALESCE(p_reason, ''))) < 3 THEN
    RAISE EXCEPTION 'A clear audit reason is required';
  END IF;

  SELECT * INTO v_profile FROM public.profiles WHERE id = p_user_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'User profile not found';
  END IF;

  IF p_mode = 'debit' AND v_profile.available_balance < p_amount THEN
    RAISE EXCEPTION 'Insufficient balance for debit (available: Rs. %)', v_profile.available_balance;
  END IF;

  UPDATE public.profiles
  SET available_balance = CASE
        WHEN p_mode = 'credit' THEN available_balance + p_amount
        ELSE available_balance - p_amount
      END
  WHERE id = p_user_id
  RETURNING * INTO v_profile;

  INSERT INTO public.transactions (
    user_id, type, direction, amount, balance_after,
    reference_type, reference_id, description, metadata, created_by
  ) VALUES (
    p_user_id,
    CASE WHEN p_mode = 'credit' THEN 'admin_credit' ELSE 'admin_debit' END,
    p_mode,
    p_amount,
    v_profile.available_balance,
    'admin_adjustment',
    p_admin_id,
    'Admin ' || p_mode || ': ' || TRIM(p_reason),
    jsonb_build_object('reason', TRIM(p_reason), 'admin_id', p_admin_id),
    p_admin_id
  );

  RETURN v_profile;
END;
$$;

-- Restrict RPC execution from public/anon/authenticated roles (only service_role)
REVOKE ALL ON FUNCTION public.admin_process_investment(UUID, TEXT, UUID, TEXT) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.run_daily_profit_distribution(DATE, UUID) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.create_withdrawal_request(UUID, NUMERIC, NUMERIC, NUMERIC, TEXT, TEXT, TEXT, TEXT, TEXT) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.admin_process_withdrawal(UUID, TEXT, UUID, TEXT) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.admin_adjust_balance(UUID, TEXT, NUMERIC, TEXT, UUID) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.admin_process_investment(UUID, TEXT, UUID, TEXT) TO service_role;
GRANT EXECUTE ON FUNCTION public.run_daily_profit_distribution(DATE, UUID) TO service_role;
GRANT EXECUTE ON FUNCTION public.create_withdrawal_request(UUID, NUMERIC, NUMERIC, NUMERIC, TEXT, TEXT, TEXT, TEXT, TEXT) TO service_role;
GRANT EXECUTE ON FUNCTION public.admin_process_withdrawal(UUID, TEXT, UUID, TEXT) TO service_role;
GRANT EXECUTE ON FUNCTION public.admin_adjust_balance(UUID, TEXT, NUMERIC, TEXT, UUID) TO service_role;

-- -----------------------------------------------------------------------------
-- 11. ROW LEVEL SECURITY (RLS)
-- -----------------------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.investment_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.investments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_profits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.withdrawals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

-- Helper function to check admin role without RLS recursion
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- Profiles: users read their own; admins read all; updates ONLY via Express backend or safe non-financial columns
DROP POLICY IF EXISTS profiles_select_own ON public.profiles;
CREATE POLICY profiles_select_own ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.is_admin());

-- Packages: publicly readable when active (admins see all)
DROP POLICY IF EXISTS packages_select_public ON public.investment_packages;
CREATE POLICY packages_select_public ON public.investment_packages
  FOR SELECT USING (status = 'active' OR public.is_admin());

-- Investments: users read their own; admins read all (mutations go strictly through backend service_role)
DROP POLICY IF EXISTS investments_select_own ON public.investments;
CREATE POLICY investments_select_own ON public.investments
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

-- Daily profits: users read their own; admins read all
DROP POLICY IF EXISTS daily_profits_select_own ON public.daily_profits;
CREATE POLICY daily_profits_select_own ON public.daily_profits
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

-- Withdrawals: users read their own; admins read all
DROP POLICY IF EXISTS withdrawals_select_own ON public.withdrawals;
CREATE POLICY withdrawals_select_own ON public.withdrawals
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

-- Transactions: users read their own; admins read all (immutable ledger!)
DROP POLICY IF EXISTS transactions_select_own ON public.transactions;
CREATE POLICY transactions_select_own ON public.transactions
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

-- Settings: public read
DROP POLICY IF EXISTS settings_select_public ON public.website_settings;
CREATE POLICY settings_select_public ON public.website_settings
  FOR SELECT USING (TRUE);

-- Contact messages: only admins read
DROP POLICY IF EXISTS contact_admin_select ON public.contact_messages;
CREATE POLICY contact_admin_select ON public.contact_messages
  FOR SELECT USING (public.is_admin());
