/*
# Restrict EXECUTE on SECURITY DEFINER functions

## Overview
The database linter flagged four SECURITY DEFINER functions in the public schema
as callable by anyone through the Data API (`/rest/v1/rpc/...`). Postgres grants
EXECUTE to PUBLIC on every new function by default, so each of these was an
unauthenticated API endpoint running with elevated privileges. This migration
revokes that default grant and re-grants EXECUTE only where the app needs it.

## Functions and their intended callers

### handle_new_user()
- Trigger function fired automatically when a new user signs up
  (trigger `on_auth_user_created` on `auth.users`).
- Never meant to be called over the API at all: trigger execution does not
  check EXECUTE privileges, so EXECUTE is revoked from PUBLIC, anon and
  authenticated. Signup profile creation keeps working exactly as before.

### is_workspace_member(workspace_id, user_id)
- Helper used inside RLS policies on workspaces, workspace_members,
  transactions, invitations and activities to avoid policy recursion.
- RLS policy expressions run as the calling role, so signed-in users need
  EXECUTE for policies that call it. Granted to `authenticated` only.
- It stays SECURITY DEFINER intentionally: as SECURITY INVOKER it would
  re-trigger the workspace_members policies it is used by and recurse.

### create_workspace_for_user(...) and join_workspace_by_code(code)
- Called from the app by signed-in users during onboarding and when
  accepting an invite. Granted to `authenticated` only.
- Both already raise an exception when `auth.uid()` is null, so they were
  safe to call, but they no longer accept anonymous calls at all.

## Security changes
- REVOKE EXECUTE on all four functions FROM PUBLIC (removes the inherited
  default for every role) and FROM anon.
- GRANT EXECUTE on is_workspace_member, create_workspace_for_user and
  join_workspace_by_code TO authenticated (the only legitimate callers).
- handle_new_user keeps no EXECUTE grant for any role.

## Important notes
- These are hardening changes only: no table, column, or policy is modified
  and no data is touched. All app flows (signup, workspace creation,
  invite-code join) continue to work for signed-in users.
- All functions keep their explicit `SET search_path = public`, which pins
  the schema resolution for SECURITY DEFINER execution.
*/

-- 1. handle_new_user: trigger-only function, no role may call it via RPC
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM anon;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM authenticated;

-- 2. is_workspace_member: needed by RLS policies, so authenticated keeps EXECUTE
REVOKE EXECUTE ON FUNCTION public.is_workspace_member(uuid, uuid) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.is_workspace_member(uuid, uuid) FROM anon;
GRANT EXECUTE ON FUNCTION public.is_workspace_member(uuid, uuid) TO authenticated;

-- 3. create_workspace_for_user: signed-in onboarding flow only
REVOKE EXECUTE ON FUNCTION public.create_workspace_for_user(text, text, text, integer, numeric, numeric, numeric, numeric, boolean, boolean) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.create_workspace_for_user(text, text, text, integer, numeric, numeric, numeric, numeric, boolean, boolean) FROM anon;
GRANT EXECUTE ON FUNCTION public.create_workspace_for_user(text, text, text, integer, numeric, numeric, numeric, numeric, boolean, boolean) TO authenticated;

-- 4. join_workspace_by_code: signed-in invite acceptance only
REVOKE EXECUTE ON FUNCTION public.join_workspace_by_code(text) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.join_workspace_by_code(text) FROM anon;
GRANT EXECUTE ON FUNCTION public.join_workspace_by_code(text) TO authenticated;
