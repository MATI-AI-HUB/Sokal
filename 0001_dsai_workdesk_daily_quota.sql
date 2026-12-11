CREATE TABLE public.workdesk_daily_usage (
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  usage_day date NOT NULL,
  question_count integer NOT NULL DEFAULT 0 CHECK (question_count BETWEEN 0 AND 20),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, usage_day)
);
GRANT ALL ON public.workdesk_daily_usage TO service_role;
ALTER TABLE public.workdesk_daily_usage ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.dsai_reserve_workdesk_question()
RETURNS TABLE(allowed boolean, used_today integer, daily_limit integer)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  actor_id uuid := auth.uid();
  dhaka_day date := (now() AT TIME ZONE 'Asia/Dhaka')::date;
  reserved_count integer;
BEGIN
  IF actor_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  INSERT INTO public.workdesk_daily_usage (user_id, usage_day, question_count)
  VALUES (actor_id, dhaka_day, 1)
  ON CONFLICT (user_id, usage_day) DO UPDATE
    SET question_count = public.workdesk_daily_usage.question_count + 1,
        updated_at = now()
    WHERE public.workdesk_daily_usage.question_count < 20
  RETURNING question_count INTO reserved_count;

  IF reserved_count IS NULL THEN
    SELECT question_count INTO reserved_count
    FROM public.workdesk_daily_usage
    WHERE user_id = actor_id AND usage_day = dhaka_day;
    RETURN QUERY SELECT false, COALESCE(reserved_count, 20), 20;
    RETURN;
  END IF;

  RETURN QUERY SELECT true, reserved_count, 20;
END;
$$;
REVOKE ALL ON FUNCTION public.dsai_reserve_workdesk_question() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.dsai_reserve_workdesk_question() TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.dsai_release_workdesk_question()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  actor_id uuid := auth.uid();
  dhaka_day date := (now() AT TIME ZONE 'Asia/Dhaka')::date;
BEGIN
  IF actor_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  UPDATE public.workdesk_daily_usage
  SET question_count = GREATEST(question_count - 1, 0),
      updated_at = now()
  WHERE user_id = actor_id AND usage_day = dhaka_day;
END;
$$;
REVOKE ALL ON FUNCTION public.dsai_release_workdesk_question() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.dsai_release_workdesk_question() TO authenticated, service_role;
