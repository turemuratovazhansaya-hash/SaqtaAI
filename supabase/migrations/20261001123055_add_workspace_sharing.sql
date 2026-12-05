/*
# Add workspace sharing support

## Overview
This migration adds workspace sharing so invited team members see the same
business data as the owner who invited them. Previously each user had their
own isolated data, so invited accountants saw an independent empty business.

## 1. New Tables

### workspaces
- id (uuid, primary key)
- owner_id (uuid, references auth.users)
- Business fields: name, category, city, employees, current_balance,
  average_monthly_revenue, fixed_monthly_costs, emergency_reserve,
  has_loan, has_receivables
- created_at, updated_at

### workspace_members
- id (uuid, primary key)
- workspace_id (uuid, references workspaces)
- user_id (uuid, references auth.users)
- user_name (text, denormalized for display)
- user_email (text, denormalized for display)
- role (text)
- created_at
- Unique constraint on (workspace_id, user_id)

## 2. Modified Tables
- profiles: added workspace_id column (nullable)
- transactions: added workspace_id column (nullable)
- invitations: added workspace_id column (nullable)
- activities: added workspace_id column (nullable)

## 3. Data Migration
- For each existing user with a profile, creates a workspace with their business data
- Backfills workspace_id on all existing transactions, invitations, activities
- Adds existing users as workspace_members with Владелец role

## 4. Security
- RLS on workspaces: members can view, owner can modify
- RLS on workspace_members: members can view, owner can manage
- Updated RLS on transactions, invitations, activities: workspace members can access
- SECURITY DEFINER functions for workspace creation and joining by code

## 5. Functions
- is_workspace_member(workspace_id): checks if current user is a member
- create_workspace_for_user(...): creates a new workspace for the current user
- join_workspace_by_code(code): joins an existing workspace via invitation code
*/

-- 1. Create workspaces table
CREATE TABLE IF NOT EXISTS workspaces (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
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

-- 2. Create workspace_members table
CREATE TABLE IF NOT EXISTS workspace_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  user_name text NOT NULL DEFAULT '',
  user_email text NOT NULL DEFAULT '',
  role text NOT NULL DEFAULT 'Сотрудник',
  created_at timestamptz DEFAULT now(),
  UNIQUE(workspace_id, user_id)
);

-- 3. Add workspace_id to existing tables
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS workspace_id uuid REFERENCES workspaces(id) ON DELETE SET NULL;
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS workspace_id uuid REFERENCES workspaces(id) ON DELETE CASCADE;
ALTER TABLE invitations ADD COLUMN IF NOT EXISTS workspace_id uuid REFERENCES workspaces(id) ON DELETE CASCADE;
ALTER TABLE activities ADD COLUMN IF NOT EXISTS workspace_id uuid REFERENCES workspaces(id) ON DELETE CASCADE;

-- 4. Migrate existing data: create workspaces for existing users
INSERT INTO workspaces (id, owner_id, name, category, city, employees, current_balance, average_monthly_revenue, fixed_monthly_costs, emergency_reserve, has_loan, has_receivables)
SELECT gen_random_uuid(), p.id, p.name, p.category, p.city, p.employees, p.current_balance, p.average_monthly_revenue, p.fixed_monthly_costs, p.emergency_reserve, p.has_loan, p.has_receivables
FROM profiles p
WHERE NOT EXISTS (SELECT 1 FROM workspaces w WHERE w.owner_id = p.id);

-- Set workspace_id on profiles
UPDATE profiles p
SET workspace_id = w.id
FROM workspaces w
WHERE w.owner_id = p.id AND p.workspace_id IS NULL;

-- Backfill workspace_id on transactions
UPDATE transactions t
SET workspace_id = w.id
FROM workspaces w
WHERE w.owner_id = t.user_id AND t.workspace_id IS NULL;

-- Backfill workspace_id on invitations
UPDATE invitations i
SET workspace_id = w.id
FROM workspaces w
WHERE w.owner_id = i.user_id AND i.workspace_id IS NULL;

-- Backfill workspace_id on activities
UPDATE activities a
SET workspace_id = w.id
FROM workspaces w
WHERE w.owner_id = a.user_id AND a.workspace_id IS NULL;

-- Add existing users as workspace members
INSERT INTO workspace_members (workspace_id, user_id, user_name, user_email, role)
SELECT w.id, w.owner_id, p.name, COALESCE(u.email, ''), 'Владелец'
FROM workspaces w
JOIN profiles p ON p.id = w.owner_id
LEFT JOIN auth.users u ON u.id = w.owner_id
ON CONFLICT (workspace_id, user_id) DO NOTHING;

-- 5. Create helper function (avoids RLS recursion in policies)
CREATE OR REPLACE FUNCTION is_workspace_member(p_workspace_id uuid, p_user_id uuid DEFAULT auth.uid())
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM workspace_members
    WHERE workspace_id = p_workspace_id AND user_id = p_user_id
  );
END;
$$;

-- 6. RLS on workspaces
ALTER TABLE workspaces ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_workspace" ON workspaces;
CREATE POLICY "select_own_workspace" ON workspaces FOR SELECT
  TO authenticated USING (owner_id = auth.uid() OR is_workspace_member(id));

DROP POLICY IF EXISTS "insert_own_workspace" ON workspaces;
CREATE POLICY "insert_own_workspace" ON workspaces FOR INSERT
  TO authenticated WITH CHECK (owner_id = auth.uid());

DROP POLICY IF EXISTS "update_own_workspace" ON workspaces;
CREATE POLICY "update_own_workspace" ON workspaces FOR UPDATE
  TO authenticated USING (owner_id = auth.uid()) WITH CHECK (owner_id = auth.uid());

DROP POLICY IF EXISTS "delete_own_workspace" ON workspaces;
CREATE POLICY "delete_own_workspace" ON workspaces FOR DELETE
  TO authenticated USING (owner_id = auth.uid());

-- 7. RLS on workspace_members
ALTER TABLE workspace_members ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_workspace_members" ON workspace_members;
CREATE POLICY "select_workspace_members" ON workspace_members FOR SELECT
  TO authenticated USING (user_id = auth.uid() OR is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "insert_workspace_members" ON workspace_members;
CREATE POLICY "insert_workspace_members" ON workspace_members FOR INSERT
  TO authenticated WITH CHECK (
    user_id = auth.uid()
    OR EXISTS (SELECT 1 FROM workspaces WHERE id = workspace_members.workspace_id AND owner_id = auth.uid())
  );

DROP POLICY IF EXISTS "delete_workspace_members" ON workspace_members;
CREATE POLICY "delete_workspace_members" ON workspace_members FOR DELETE
  TO authenticated USING (
    user_id = auth.uid()
    OR EXISTS (SELECT 1 FROM workspaces WHERE id = workspace_members.workspace_id AND owner_id = auth.uid())
  );

-- 8. Update RLS on transactions (workspace-scoped + backward compat with user_id)
DROP POLICY IF EXISTS "select_own_transactions" ON transactions;
CREATE POLICY "select_own_transactions" ON transactions FOR SELECT
  TO authenticated USING (
    auth.uid() = user_id
    OR (workspace_id IS NOT NULL AND is_workspace_member(workspace_id))
  );

DROP POLICY IF EXISTS "insert_own_transactions" ON transactions;
CREATE POLICY "insert_own_transactions" ON transactions FOR INSERT
  TO authenticated WITH CHECK (
    auth.uid() = user_id
    OR (workspace_id IS NOT NULL AND is_workspace_member(workspace_id))
  );

DROP POLICY IF EXISTS "update_own_transactions" ON transactions;
CREATE POLICY "update_own_transactions" ON transactions FOR UPDATE
  TO authenticated USING (
    auth.uid() = user_id
    OR (workspace_id IS NOT NULL AND is_workspace_member(workspace_id))
  ) WITH CHECK (
    auth.uid() = user_id
    OR (workspace_id IS NOT NULL AND is_workspace_member(workspace_id))
  );

DROP POLICY IF EXISTS "delete_own_transactions" ON transactions;
CREATE POLICY "delete_own_transactions" ON transactions FOR DELETE
  TO authenticated USING (
    auth.uid() = user_id
    OR (workspace_id IS NOT NULL AND is_workspace_member(workspace_id))
  );

-- 9. Update RLS on invitations
DROP POLICY IF EXISTS "select_own_invitations" ON invitations;
CREATE POLICY "select_own_invitations" ON invitations FOR SELECT
  TO authenticated USING (
    auth.uid() = user_id
    OR (workspace_id IS NOT NULL AND is_workspace_member(workspace_id))
  );

DROP POLICY IF EXISTS "insert_own_invitations" ON invitations;
CREATE POLICY "insert_own_invitations" ON invitations FOR INSERT
  TO authenticated WITH CHECK (
    auth.uid() = user_id
    OR (workspace_id IS NOT NULL AND is_workspace_member(workspace_id))
  );

DROP POLICY IF EXISTS "update_own_invitations" ON invitations;
CREATE POLICY "update_own_invitations" ON invitations FOR UPDATE
  TO authenticated USING (
    auth.uid() = user_id
    OR (workspace_id IS NOT NULL AND is_workspace_member(workspace_id))
  ) WITH CHECK (
    auth.uid() = user_id
    OR (workspace_id IS NOT NULL AND is_workspace_member(workspace_id))
  );

DROP POLICY IF EXISTS "delete_own_invitations" ON invitations;
CREATE POLICY "delete_own_invitations" ON invitations FOR DELETE
  TO authenticated USING (
    auth.uid() = user_id
    OR (workspace_id IS NOT NULL AND is_workspace_member(workspace_id))
  );

-- 10. Update RLS on activities
DROP POLICY IF EXISTS "select_own_activities" ON activities;
CREATE POLICY "select_own_activities" ON activities FOR SELECT
  TO authenticated USING (
    auth.uid() = user_id
    OR (workspace_id IS NOT NULL AND is_workspace_member(workspace_id))
  );

DROP POLICY IF EXISTS "insert_own_activities" ON activities;
CREATE POLICY "insert_own_activities" ON activities FOR INSERT
  TO authenticated WITH CHECK (
    auth.uid() = user_id
    OR (workspace_id IS NOT NULL AND is_workspace_member(workspace_id))
  );

DROP POLICY IF EXISTS "update_own_activities" ON activities;
CREATE POLICY "update_own_activities" ON activities FOR UPDATE
  TO authenticated USING (
    auth.uid() = user_id
    OR (workspace_id IS NOT NULL AND is_workspace_member(workspace_id))
  ) WITH CHECK (
    auth.uid() = user_id
    OR (workspace_id IS NOT NULL AND is_workspace_member(workspace_id))
  );

DROP POLICY IF EXISTS "delete_own_activities" ON activities;
CREATE POLICY "delete_own_activities" ON activities FOR DELETE
  TO authenticated USING (
    auth.uid() = user_id
    OR (workspace_id IS NOT NULL AND is_workspace_member(workspace_id))
  );

-- 11. Create join_workspace_by_code function
CREATE OR REPLACE FUNCTION join_workspace_by_code(p_code text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_invitation RECORD;
  v_workspace_id uuid;
  v_user_id uuid := auth.uid();
  v_user_name text;
  v_user_email text;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  SELECT * INTO v_invitation FROM invitations WHERE code = p_code LIMIT 1;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Код приглашения не найден';
  END IF;

  v_workspace_id := v_invitation.workspace_id;
  IF v_workspace_id IS NULL THEN
    SELECT workspace_id INTO v_workspace_id FROM profiles WHERE id = v_invitation.user_id;
  END IF;

  IF v_workspace_id IS NULL THEN
    RAISE EXCEPTION 'Рабочее пространство не найдено';
  END IF;

  SELECT name INTO v_user_name FROM profiles WHERE id = v_user_id;
  SELECT email INTO v_user_email FROM auth.users WHERE id = v_user_id;

  INSERT INTO workspace_members (workspace_id, user_id, user_name, user_email, role)
  VALUES (v_workspace_id, v_user_id, COALESCE(v_user_name, ''), COALESCE(v_user_email, ''), v_invitation.role)
  ON CONFLICT (workspace_id, user_id) DO UPDATE SET role = v_invitation.role;

  UPDATE profiles SET workspace_id = v_workspace_id WHERE id = v_user_id;

  RETURN v_workspace_id;
END;
$$;

-- 12. Create create_workspace_for_user function
CREATE OR REPLACE FUNCTION create_workspace_for_user(
  p_name text DEFAULT '',
  p_category text DEFAULT '',
  p_city text DEFAULT '',
  p_employees integer DEFAULT 0,
  p_current_balance numeric DEFAULT 0,
  p_average_monthly_revenue numeric DEFAULT 0,
  p_fixed_monthly_costs numeric DEFAULT 0,
  p_emergency_reserve numeric DEFAULT 0,
  p_has_loan boolean DEFAULT false,
  p_has_receivables boolean DEFAULT false
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_workspace_id uuid;
  v_user_id uuid := auth.uid();
  v_user_name text;
  v_user_email text;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  -- Check if user already has a workspace
  SELECT workspace_id INTO v_workspace_id FROM profiles WHERE id = v_user_id;
  IF v_workspace_id IS NOT NULL THEN
    UPDATE workspaces SET
      name = p_name, category = p_category, city = p_city, employees = p_employees,
      current_balance = p_current_balance, average_monthly_revenue = p_average_monthly_revenue,
      fixed_monthly_costs = p_fixed_monthly_costs, emergency_reserve = p_emergency_reserve,
      has_loan = p_has_loan, has_receivables = p_has_receivables,
      updated_at = now()
    WHERE id = v_workspace_id;
    RETURN v_workspace_id;
  END IF;

  INSERT INTO workspaces (owner_id, name, category, city, employees, current_balance, average_monthly_revenue, fixed_monthly_costs, emergency_reserve, has_loan, has_receivables)
  VALUES (v_user_id, p_name, p_category, p_city, p_employees, p_current_balance, p_average_monthly_revenue, p_fixed_monthly_costs, p_emergency_reserve, p_has_loan, p_has_receivables)
  RETURNING id INTO v_workspace_id;

  SELECT name INTO v_user_name FROM profiles WHERE id = v_user_id;
  SELECT email INTO v_user_email FROM auth.users WHERE id = v_user_id;

  INSERT INTO workspace_members (workspace_id, user_id, user_name, user_email, role)
  VALUES (v_workspace_id, v_user_id, COALESCE(v_user_name, ''), COALESCE(v_user_email, ''), 'Владелец');

  UPDATE profiles SET workspace_id = v_workspace_id WHERE id = v_user_id;

  RETURN v_workspace_id;
END;
$$;
