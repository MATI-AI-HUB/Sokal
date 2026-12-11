REVOKE EXECUTE ON FUNCTION public.dsai_release_workdesk_question() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.dsai_release_workdesk_question_for_user(_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  dhaka_day date := (now() AT TIME ZONE 'Asia/Dhaka')::date;
BEGIN
  UPDATE public.workdesk_daily_usage
  SET question_count = GREATEST(question_count - 1, 0),
      updated_at = now()
  WHERE user_id = _user_id AND usage_day = dhaka_day;
END;
$$;
REVOKE ALL ON FUNCTION public.dsai_release_workdesk_question_for_user(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.dsai_release_workdesk_question_for_user(uuid) TO service_role;
