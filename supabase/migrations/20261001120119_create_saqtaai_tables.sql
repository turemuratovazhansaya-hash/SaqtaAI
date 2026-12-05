/*
# Create SaqtaAI core tables

## Overview
Creates the main data tables for the SaqtaAI cash-flow demo app:
business profiles, transactions, invitation codes, and activity log.
All tables are owner-scoped (each authenticated user sees only their own data).

## 1. New Tables

### profiles
- `id` (uuid, primary key, references auth.users)
- `name` (text, business name)
- `category` (text, business category)
- `city` (text, city)
- `employees` (int, number of employees)
- `current_balance` (numeric, current cash balance)
- `average_monthly_revenue` (numeric, average monthly revenue)
- `fixed_monthly_costs` (numeric, fixed monthly costs)
- `emergency_reserve` (numeric, emergency reserve)
- `has_loan` (boolean, whether business has a loan)
- `has_receivables` (boolean, whether business has receivables)
- `created_at` (timestamptz)
- `updated_at` (timestamptz)

### transactions
- `id` (uuid, primary key)
- `user_id` (uuid, references auth.users, defaults to auth.uid())
- `type` (text, 'income' or 'expense')
- `category` (text, transaction category)
- `description` (text, transaction description)
- `amount` (numeric, always positive)
- `date` (date, transaction date)
- `status` (text, 'Ожидается' or 'Подтверждено')
- `probability` (text, nullable, for income: 'Высокая', 'Средняя', 'Низкая')
- `created_at` (timestamptz)

### invitations
- `id` (uuid, primary key)
- `user_id` (uuid, references auth.users, defaults to auth.uid())
- `code` (text, invitation code)
- `role` (text, role for invited member)
- `expiry` (text, expiry date)
- `created_at` (timestamptz)

### activities
- `id` (uuid, primary key)
- `user_id` (uuid, references auth.users, defaults to auth.uid())
- `user_name` (text, name of user who performed action)
- `role` (text, user role)
- `action` (text, description of action)
- `timestamp` (timestamptz, when action occurred)

## 2. Security
- RLS enabled on all tables.
- Owner-scoped CRUD: each authenticated user can only access rows they own.
- All tables use `user_id` with `DEFAULT auth.uid()` so inserts omitting user_id still succeed.
- profiles table uses `id = auth.uid()` for ownership.

## 3. Indexes
- `transactions_user_id_idx` on transactions(user_id)
- `invitations_user_id_idx` on invitations(user_id)
- `activities_user_id_idx` on activities(user_id)
*/

-- Profiles table (one row per user, id = auth.uid())
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT '',
  city text NOT NULL DEFAULT '',
  employees integer NOT NULL DEFAULT 0,
  current_balance numeric NOT NULL DEFAULT 0,
  average_monthly_revenue numeric NOT NULL DEFAULT 0,
  fixed_monthly_costs numeric NOT NULL DEFAULT 0,
  emergency_reserve numeric NOT NULL DEFAULT 0,
  has_loan boolean NOT NULL DEFAULT false,
  has_receivables boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_profile" ON profiles;
CREATE POLICY "select_own_profile" ON profiles FOR SELECT
  TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "insert_own_profile" ON profiles;
CREATE POLICY "insert_own_profile" ON profiles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "update_own_profile" ON profiles;
CREATE POLICY "update_own_profile" ON profiles FOR UPDATE
  TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "delete_own_profile" ON profiles;
CREATE POLICY "delete_own_profile" ON profiles FOR DELETE
  TO authenticated USING (auth.uid() = id);

-- Transactions table
CREATE TABLE IF NOT EXISTS transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('income', 'expense')),
  category text NOT NULL,
  description text NOT NULL DEFAULT '',
  amount numeric NOT NULL DEFAULT 0,
  date date NOT NULL,
  status text NOT NULL DEFAULT 'Ожидается',
  probability text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_transactions" ON transactions;
CREATE POLICY "select_own_transactions" ON transactions FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_transactions" ON transactions;
CREATE POLICY "insert_own_transactions" ON transactions FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_transactions" ON transactions;
CREATE POLICY "update_own_transactions" ON transactions FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_transactions" ON transactions;
CREATE POLICY "delete_own_transactions" ON transactions FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS transactions_user_id_idx ON transactions(user_id);

-- Invitations table
CREATE TABLE IF NOT EXISTS invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  code text NOT NULL,
  role text NOT NULL DEFAULT '',
  expiry text NOT NULL DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE invitations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_invitations" ON invitations;
CREATE POLICY "select_own_invitations" ON invitations FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_invitations" ON invitations;
CREATE POLICY "insert_own_invitations" ON invitations FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_invitations" ON invitations;
CREATE POLICY "update_own_invitations" ON invitations FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_invitations" ON invitations;
CREATE POLICY "delete_own_invitations" ON invitations FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS invitations_user_id_idx ON invitations(user_id);

-- Activities table
CREATE TABLE IF NOT EXISTS activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  user_name text NOT NULL DEFAULT '',
  role text NOT NULL DEFAULT '',
  action text NOT NULL DEFAULT '',
  timestamp timestamptz DEFAULT now()
);

ALTER TABLE activities ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_activities" ON activities;
CREATE POLICY "select_own_activities" ON activities FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_activities" ON activities;
CREATE POLICY "insert_own_activities" ON activities FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_activities" ON activities;
CREATE POLICY "update_own_activities" ON activities FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_activities" ON activities;
CREATE POLICY "delete_own_activities" ON activities FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS activities_user_id_idx ON activities(user_id);

-- Auto-create a profile row when a new user signs up
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'name', ''))
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
