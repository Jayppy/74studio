CREATE TABLE public.project_planner_limits (bucket text PRIMARY KEY, window_start timestamptz NOT NULL, requests integer NOT NULL DEFAULT 0);
GRANT ALL ON public.project_planner_limits TO service_role;
ALTER TABLE public.project_planner_limits ENABLE ROW LEVEL SECURITY;
CREATE FUNCTION public.claim_project_planner_request(client_bucket text) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE global_count integer; client_count integer; current_window timestamptz := date_trunc('hour', now());
BEGIN
 INSERT INTO public.project_planner_limits(bucket, window_start, requests) VALUES ('global',current_window,1)
 ON CONFLICT(bucket) DO UPDATE SET requests = CASE WHEN project_planner_limits.window_start = current_window THEN project_planner_limits.requests + 1 ELSE 1 END, window_start = current_window RETURNING requests INTO global_count;
 IF global_count > 30 THEN RETURN false; END IF;
 INSERT INTO public.project_planner_limits(bucket, window_start, requests) VALUES (client_bucket,current_window,1)
 ON CONFLICT(bucket) DO UPDATE SET requests = CASE WHEN project_planner_limits.window_start = current_window THEN project_planner_limits.requests + 1 ELSE 1 END, window_start = current_window RETURNING requests INTO client_count;
 DELETE FROM public.project_planner_limits WHERE window_start < current_window - interval '2 hours' AND bucket <> 'global';
 RETURN client_count <= 5;
END $$;
REVOKE ALL ON FUNCTION public.claim_project_planner_request(text) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_project_planner_request(text) TO service_role;