CREATE TABLE public.pricing_services (
  key text PRIMARY KEY,
  name text NOT NULL,
  inquiry_service text NOT NULL,
  summary text NOT NULL DEFAULT '',
  position int NOT NULL DEFAULT 0,
  minimum_charge numeric(12,2),
  bundle_includes text[],
  bundle_discount_percent numeric(5,2) CHECK (bundle_discount_percent IS NULL OR (bundle_discount_percent >= 0 AND bundle_discount_percent <= 100)),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.pricing_services TO anon, authenticated;
GRANT UPDATE ON public.pricing_services TO authenticated;
GRANT ALL ON public.pricing_services TO service_role;
ALTER TABLE public.pricing_services ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read pricing services" ON public.pricing_services FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "admin update pricing services" ON public.pricing_services FOR UPDATE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));

CREATE TABLE public.pricing_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  service_key text NOT NULL REFERENCES public.pricing_services(key) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('stage','quantity','choice','addon')),
  position int NOT NULL DEFAULT 0,
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  rate numeric(12,2) CHECK (rate IS NULL OR rate >= 0),
  unit text,
  included_units int NOT NULL DEFAULT 0 CHECK (included_units >= 0),
  max_units int NOT NULL DEFAULT 20 CHECK (max_units >= 1),
  options jsonb NOT NULL DEFAULT '[]'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX pricing_items_service_idx ON public.pricing_items (service_key, position);
GRANT SELECT ON public.pricing_items TO anon, authenticated;
GRANT UPDATE ON public.pricing_items TO authenticated;
GRANT ALL ON public.pricing_items TO service_role;
ALTER TABLE public.pricing_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read pricing items" ON public.pricing_items FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "admin update pricing items" ON public.pricing_items FOR UPDATE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));

CREATE TABLE public.pricing_settings (
  key text PRIMARY KEY,
  value text,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.pricing_settings TO anon, authenticated;
GRANT UPDATE ON public.pricing_settings TO authenticated;
GRANT ALL ON public.pricing_settings TO service_role;
ALTER TABLE public.pricing_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read pricing settings" ON public.pricing_settings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "admin update pricing settings" ON public.pricing_settings FOR UPDATE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
INSERT INTO public.pricing_settings(key, value) VALUES ('base_currency','USD'),('revision_policy',NULL),('turnaround_policy',NULL),('payment_terms',NULL);

CREATE TABLE public.exchange_rates (
  base text PRIMARY KEY,
  rates jsonb NOT NULL,
  provider_updated_at timestamptz,
  fetched_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.exchange_rates TO anon, authenticated;
GRANT ALL ON public.exchange_rates TO service_role;
ALTER TABLE public.exchange_rates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read exchange rates" ON public.exchange_rates FOR SELECT TO anon, authenticated USING (true);

ALTER TABLE public.inquiries ADD COLUMN currency text, ADD COLUMN estimate jsonb;
DROP POLICY "anyone submit" ON public.inquiries;
CREATE POLICY "anyone submit" ON public.inquiries FOR INSERT TO anon, authenticated WITH CHECK (
  length(name) BETWEEN 1 AND 120 AND length(email) BETWEEN 3 AND 255 AND length(description) BETWEEN 1 AND 5000
  AND (currency IS NULL OR currency ~ '^[A-Z]{3}$')
  AND (estimate IS NULL OR length(estimate::text) <= 20000)
);

INSERT INTO public.pricing_services(key,name,inquiry_service,summary,position) VALUES
('ai_music_video','AI Music Videos','AI Music Video','AI-assisted imagery shaped by real direction, story and editing.',0),
('2d_music_video','2D Animated Music Videos','2D Animation','Custom illustration and hand-crafted 2D animation timed to your music.',1),
('3d_music_video','3D Music Videos','3D Music Video','Cinematic 3D worlds, characters and camera work built around your track.',2),
('visualizer','Music Visualizers','Music Visualizer','Looping or full-length motion visuals that move with your audio.',3),
('video_editing','Music Video Editing and Footage Enhancement','Short-Form/Long-Form Editing','For artists who already have footage and want a professional edit and visual treatment.',4),
('album_cover','Album Cover Art','Album Cover Artwork (Non-AI / Human-Designed)','Original, human-designed artwork. No AI-generated imagery.',5),
('short_form','Short-Form Promotional Content','Short-Form/Long-Form Editing','Vertical and short edits built for Reels, TikTok and Shorts.',6);
INSERT INTO public.pricing_services(key,name,inquiry_service,summary,position,bundle_includes) VALUES ('single_release','Complete Single Release Promotion','Complete Single Release Promo Content (Cover Art + Music Video + Short Promo Visualizer)','Cover art, a music video and a short promo visualizer, commissioned together.',7,ARRAY['album_cover','ai_music_video','visualizer','short_form']);
INSERT INTO public.pricing_items(service_key,kind,position,name,description) VALUES
('ai_music_video','stage',0,'Creative Discovery and Music Analysis','We study the track, lyrics and your goals for the release.'),
('ai_music_video','stage',1,'Creative Direction and Treatment','A written visual treatment that sets tone, look and story.'),
('ai_music_video','stage',2,'Story Development and Storyboarding','Shot-by-shot story and storyboard frames.'),
('ai_music_video','stage',3,'Character and Visual Development','Look development for characters and key visuals.'),
('ai_music_video','stage',4,'Environment and Scene Development','Designing the worlds and locations of each scene.'),
('ai_music_video','stage',5,'AI Visual Production','Generating and curating the AI imagery for every shot.'),
('ai_music_video','stage',6,'Motion Production and Animation','Bringing stills to life with motion and animation.'),
('ai_music_video','stage',7,'Editing and Post-Production','Cutting the video to the music and finishing it.'),
('ai_music_video','stage',8,'Colour Grading and Visual Enhancement','Consistent colour and visual polish across shots.'),
('ai_music_video','stage',9,'Quality Control and Final Delivery','Final checks and export of the masters.'),
('2d_music_video','stage',0,'Creative Discovery','Understanding the track, the artist and the release.'),
('2d_music_video','stage',1,'Creative Direction and Concept Development','The visual concept and style for the video.'),
('2d_music_video','stage',2,'Script and Story Development','The story or script the animation follows.'),
('2d_music_video','stage',3,'Character Design','Designing each character (itemised per character below).'),
('2d_music_video','stage',4,'Environment and Background Design','Designing backgrounds and environments (itemised below).'),
('2d_music_video','stage',5,'Storyboarding and Animatic','Storyboards and a timed animatic against the track.'),
('2d_music_video','stage',6,'2D Animation Production','Animating every scene.'),
('2d_music_video','stage',7,'Editing and Post-Production','Assembling and finishing the video.'),
('2d_music_video','stage',8,'Colour, Effects and Sound Synchronisation','Colour, effects and tight sync to the audio.'),
('2d_music_video','stage',9,'Quality Control and Final Delivery','Final checks and export of the masters.'),
('3d_music_video','stage',0,'Creative Discovery','Understanding the track, the artist and the release.'),
('3d_music_video','stage',1,'Creative Direction and Concept Development','The visual concept and look of the 3D world.'),
('3d_music_video','stage',2,'Story Development and Pre-visualisation','Story and rough 3D previs of shots and timing.'),
('3d_music_video','stage',3,'3D Character and Asset Modelling','Modelling characters and props.'),
('3d_music_video','stage',4,'Environment Modelling','Building the 3D environments.'),
('3d_music_video','stage',5,'Texturing and Materials','Surfaces, textures and materials.'),
('3d_music_video','stage',6,'Lighting and Scene Setup','Lighting each scene for mood and clarity.'),
('3d_music_video','stage',7,'Character and Object Animation','Animating characters and objects.'),
('3d_music_video','stage',8,'Camera Animation and Cinematography','Camera moves and shot composition.'),
('3d_music_video','stage',9,'Rendering and Compositing','Rendering frames and compositing final shots.'),
('3d_music_video','stage',10,'Editing and Post-Production','Cutting and finishing the video.'),
('3d_music_video','stage',11,'Quality Control and Final Delivery','Final checks and export of the masters.'),
('visualizer','stage',0,'Creative Direction','Defining the look and feel.'),
('visualizer','stage',1,'Visual Concept Development','Designing the core visual idea.'),
('visualizer','stage',2,'Asset Development or Sourcing','Creating or sourcing the artwork and elements.'),
('visualizer','stage',3,'Motion Graphics and Animation','Animating the visuals.'),
('visualizer','stage',4,'Audio Synchronisation','Locking motion to the beat and dynamics.'),
('visualizer','stage',5,'Editing and Visual Enhancement','Finishing and polish.'),
('visualizer','stage',6,'Quality Control and Delivery','Final checks and export.'),
('video_editing','stage',0,'Footage Assessment','Reviewing everything you supply.'),
('video_editing','stage',1,'Creative and Editing Direction','Agreeing the edit style and direction.'),
('video_editing','stage',2,'Footage Organisation and Preparation','Sorting, syncing and preparing the footage.'),
('video_editing','stage',3,'Assembly Edit','The first full cut of the video.'),
('video_editing','stage',4,'Fine Editing','Refining timing, pacing and performance.'),
('video_editing','stage',5,'Transitions and Visual Effects','Transitions and effects work.'),
('video_editing','stage',6,'Motion Graphics','Titles and animated graphics.'),
('video_editing','stage',7,'Colour Correction and Grading','Correcting and grading the footage.'),
('video_editing','stage',8,'Audio and Music Synchronisation','Tight sync between picture and music.'),
('video_editing','stage',9,'Quality Control and Export','Final checks and export.'),
('album_cover','stage',0,'Creative Brief and Discovery','Understanding the release and your references.'),
('album_cover','stage',1,'Art Direction','Setting the visual direction.'),
('album_cover','stage',2,'Concept Development','Developing the artwork concept.'),
('album_cover','stage',3,'Visual Creation and Composition','Creating and composing the artwork.'),
('album_cover','stage',4,'Image Editing and Enhancement','Retouching and enhancement.'),
('album_cover','stage',5,'Typography and Layout','Title typography and layout.'),
('album_cover','stage',6,'Refinement','Refining the final design.'),
('album_cover','stage',7,'Final Artwork Delivery','Export in the agreed formats.'),
('short_form','stage',0,'Content Objective and Creative Direction','Agreeing the goal and style of each piece.'),
('short_form','stage',1,'Footage and Asset Preparation','Preparing your footage and assets.'),
('short_form','stage',2,'Editing','Cutting each video.'),
('short_form','stage',3,'Motion Graphics and Effects','Graphics and effects.'),
('short_form','stage',4,'Captions and Typography','Captions and on-screen text.'),
('short_form','stage',5,'Platform Optimisation','Formatting for each platform.'),
('short_form','stage',6,'Quality Control and Delivery','Final checks and export.');
INSERT INTO public.pricing_items(service_key,kind,position,name,unit) VALUES
('ai_music_video','quantity',10,'Final video runtime','minute'),
('ai_music_video','quantity',11,'Additional scenes','scene'),
('ai_music_video','quantity',12,'Additional characters','character'),
('ai_music_video','quantity',13,'Additional environments','environment'),
('ai_music_video','quantity',17,'Additional final formats','format'),
('2d_music_video','quantity',10,'Characters designed','character'),
('2d_music_video','quantity',12,'Environments designed','environment'),
('2d_music_video','quantity',15,'Final runtime','minute'),
('2d_music_video','quantity',16,'Additional scenes','scene'),
('3d_music_video','quantity',12,'Characters','character'),
('3d_music_video','quantity',15,'Additional assets','asset'),
('3d_music_video','quantity',17,'Final runtime','minute'),
('3d_music_video','quantity',19,'Additional scenes','scene'),
('visualizer','quantity',7,'Runtime','minute'),
('visualizer','quantity',11,'Additional versions','version'),
('video_editing','quantity',10,'Hours of supplied footage','hour'),
('video_editing','quantity',11,'Final runtime','minute'),
('video_editing','quantity',13,'Additional camera angles','angle'),
('video_editing','quantity',17,'Additional deliverables','deliverable'),
('album_cover','quantity',11,'Additional concepts','concept'),
('album_cover','quantity',12,'Additional versions','version'),
('album_cover','quantity',13,'Additional deliverable formats','format'),
('short_form','quantity',7,'Number of videos','video'),
('short_form','quantity',8,'Runtime per video','15 seconds'),
('short_form','quantity',9,'Hours of raw footage','hour'),
('short_form','quantity',12,'Additional platform versions','version');
INSERT INTO public.pricing_items(service_key,kind,position,name) VALUES
('ai_music_video','choice',14,'Visual complexity'),
('ai_music_video','choice',15,'Motion and animation complexity'),
('2d_music_video','choice',11,'Character design complexity'),
('2d_music_video','choice',13,'Animation style'),
('2d_music_video','choice',14,'Animation complexity'),
('3d_music_video','choice',13,'Character modelling complexity'),
('3d_music_video','choice',14,'Environment complexity'),
('3d_music_video','choice',16,'Animation complexity'),
('3d_music_video','choice',18,'Rendering requirements'),
('visualizer','choice',8,'Visual complexity'),
('visualizer','choice',10,'Motion complexity'),
('video_editing','choice',12,'Editing complexity'),
('video_editing','choice',16,'Colour grading requirements'),
('album_cover','choice',8,'Design complexity'),
('short_form','choice',10,'Editing complexity');
INSERT INTO public.pricing_items(service_key,kind,position,name) VALUES
('ai_music_video','addon',16,'Custom asset requirements'),
('2d_music_video','addon',17,'Additional revision rounds'),
('visualizer','addon',9,'Custom artwork and assets'),
('visualizer','addon',12,'Audio-reactive elements'),
('video_editing','addon',14,'Motion graphics package'),
('video_editing','addon',15,'Visual effects'),
('album_cover','addon',9,'Custom illustration'),
('album_cover','addon',10,'Image manipulation'),
('short_form','addon',11,'Graphics and effects');
UPDATE public.pricing_items SET options='[{"label":"Standard","rate":null},{"label":"Advanced","rate":null},{"label":"Premium","rate":null}]'::jsonb WHERE kind='choice';