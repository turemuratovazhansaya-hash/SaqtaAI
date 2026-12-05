/*
# Restrict workspace profile edits to owner only

## Overview
Restricts INSERT on transactions and activities to Владелец and Бухгалтер roles.
Restricts DELETE on activities and invitations to Владелец role only.
Restricts profiles UPDATE to self only (prevents invited members editing owner's profile).

## 1. Modified Policies
- profiles UPDATE: auth.uid() = id only
- transactions INSERT: only Владелец and Бухгалтер
- activities INSERT: only Владелец and Бухгалтер
- activities DELETE: only Владелец
- invitations DELETE: only Владелец
*/

-- Restrict profiles UPDATE to self only
DROP POLICY IF EXISTS "update_own_profile" ON profiles;
CREATE POLICY "update_own_profile" ON profiles FOR UPDATE
  TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- Restrict transactions INSERT: only Владелец and Бухгалтер
DROP POLICY IF EXISTS "insert_own_transactions" ON transactions;
CREATE POLICY "insert_own_transactions" ON transactions FOR INSERT
  TO authenticated WITH CHECK (
    auth.uid() = user_id
    OR (workspace_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM workspace_members wm
      WHERE wm.workspace_id = transactions.workspace_id
        AND wm.user_id = auth.uid()
        AND wm.role IN ('Владелец', 'Бухгалтер')
    ))
  );

-- Restrict activities INSERT: only Владелец and Бухгалтер
DROP POLICY IF EXISTS "insert_own_activities" ON activities;
CREATE POLICY "insert_own_activities" ON activities FOR INSERT
  TO authenticated WITH CHECK (
    auth.uid() = user_id
    OR (workspace_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM workspace_members wm
      WHERE wm.workspace_id = activities.workspace_id
        AND wm.user_id = auth.uid()
        AND wm.role IN ('Владелец', 'Бухгалтер')
    ))
  );

-- Restrict activities DELETE: only Владелец
DROP POLICY IF EXISTS "delete_own_activities" ON activities;
CREATE POLICY "delete_own_activities" ON activities FOR DELETE
  TO authenticated USING (
    auth.uid() = user_id
    OR (workspace_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM workspace_members wm
      WHERE wm.workspace_id = activities.workspace_id
        AND wm.user_id = auth.uid()
        AND wm.role = 'Владелец'
    ))
  );

-- Restrict invitations DELETE: only Владелец
DROP POLICY IF EXISTS "delete_own_invitations" ON invitations;
CREATE POLICY "delete_own_invitations" ON invitations FOR DELETE
  TO authenticated USING (
    auth.uid() = user_id
    OR (workspace_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM workspace_members wm
      WHERE wm.workspace_id = invitations.workspace_id
        AND wm.user_id = auth.uid()
        AND wm.role = 'Владелец'
    ))
  );
