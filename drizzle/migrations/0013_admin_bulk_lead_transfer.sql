CREATE OR REPLACE FUNCTION public.admin_transfer_leads(_lead_ids uuid[], _target_user_id uuid)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $function$
DECLARE
  transferred_count integer;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'Admin access required';
  END IF;

  IF _lead_ids IS NULL OR cardinality(_lead_ids) = 0 THEN
    RAISE EXCEPTION 'Select at least one lead';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM unnest(_lead_ids) AS selected_id
    GROUP BY selected_id
    HAVING count(*) > 1
  ) THEN
    RAISE EXCEPTION 'Some selected leads were duplicated. Refresh and try again.';
  END IF;

  IF _target_user_id IS NULL OR NOT EXISTS (
    SELECT 1 FROM auth.users WHERE id = _target_user_id
  ) THEN
    RAISE EXCEPTION 'Destination account not found';
  END IF;

  UPDATE public.leads
  SET user_id = _target_user_id
  WHERE id = ANY(_lead_ids)
    AND user_id IS DISTINCT FROM _target_user_id;

  GET DIAGNOSTICS transferred_count = ROW_COUNT;
  IF transferred_count <> cardinality(_lead_ids) THEN
    RAISE EXCEPTION 'Some selected leads were unavailable or already belonged to the destination account. No leads were transferred.';
  END IF;

  RETURN transferred_count;
END;
$function$;

REVOKE ALL ON FUNCTION public.admin_transfer_leads(uuid[], uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_transfer_leads(uuid[], uuid) TO authenticated, service_role;