CREATE OR REPLACE FUNCTION public.assign_serial_on_lead_transfer()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $function$
BEGIN
  IF NEW.user_id IS DISTINCT FROM OLD.user_id THEN
    PERFORM pg_advisory_xact_lock(hashtext(NEW.user_id::text));
    SELECT COALESCE(MAX(serial), 0) + 1
      INTO NEW.serial
      FROM public.leads
      WHERE user_id = NEW.user_id
        AND id <> NEW.id;
  END IF;
  RETURN NEW;
END;
$function$;

CREATE TRIGGER leads_assign_serial_on_transfer
BEFORE UPDATE OF user_id ON public.leads
FOR EACH ROW
WHEN (OLD.user_id IS DISTINCT FROM NEW.user_id)
EXECUTE FUNCTION public.assign_serial_on_lead_transfer();