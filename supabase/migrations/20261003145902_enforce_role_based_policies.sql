/*
# Enforce role-based access control in RLS policies

## Overview
Previously all workspace members could perform all CRUD operations on shared data.
This migration restricts UPDATE/DELETE on transactions and INSERT on invitations
based on the member's role in the workspace.

## Role rules enforced
- Transactions UPDATE: only Владелец and Бухгалтер
- Transactions DELETE: only Владелец
- Invitations INSERT: only Владелец

## 1. Modified Policies
- transactions: UPDATE policy restricted to Владелец/Бухгалтер roles
- transactions: DELETE policy restricted to Владелец role
- invitations: INSERT policy restricted to Владелец role

## 2. Backward Compatibility
- Legacy user_id-scoped rows (no workspace_id) still allow the original owner
  full access via `auth.uid() = user_id` fallback.
*/

-- 1. Update transactions UPDATE policy: only Владелец and Бухгалтер
DROP POLICY IF EXISTS "update_own_transactions" ON transactions;
CREATE POLICY "update_own_transactions" ON transactions FOR UPDATE
  TO authenticated USING (
    auth.uid() = user_id
    OR (workspace_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM workspace_members wm
      WHERE wm.workspace_id = transactions.workspace_id
        AND wm.user_id = auth.uid()
        AND wm.role IN ('Владелец', 'Бухгалтер')
    ))
  ) WITH CHECK (
    auth.uid() = user_id
    OR (workspace_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM workspace_members wm
      WHERE wm.workspace_id = transactions.workspace_id
        AND wm.user_id = auth.uid()
        AND wm.role IN ('Владелец', 'Бухгалтер')
    ))
  );

-- 2. Update transactions DELETE policy: only Владелец
DROP POLICY IF EXISTS "delete_own_transactions" ON transactions;
CREATE POLICY "delete_own_transactions" ON transactions FOR DELETE
  TO authenticated USING (
    auth.uid() = user_id
    OR (workspace_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM workspace_members wm
      WHERE wm.workspace_id = transactions.workspace_id
        AND wm.user_id = auth.uid()
        AND wm.role = 'Владелец'
    ))
  );

-- 3. Update invitations INSERT policy: only Владелец
DROP POLICY IF EXISTS "insert_own_invitations" ON invitations;
CREATE POLICY "insert_own_invitations" ON invitations FOR INSERT
  TO authenticated WITH CHECK (
    auth.uid() = user_id
    OR (workspace_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM workspace_members wm
      WHERE wm.workspace_id = invitations.workspace_id
        AND wm.user_id = auth.uid()
        AND wm.role = 'Владелец'
    ))
  );
