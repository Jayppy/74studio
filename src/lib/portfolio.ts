import nothingLastForeverThumb from "@/assets/nothing-last-forever-thumb.jpg";
import thirtySecondsDemoThumb from "@/assets/thirty-seconds-demo-thumb.jpg";
import mixtrapThumb from "@/assets/mixtrap-thumb.jpg";

export type Category = "AI" | "2D" | "3D" | "LiveAction" | "Lyric" | "Editing" | "CoverArt";

export const CATEGORY_LABELS: Record<Category, string> = {
  AI: "AI",
  "2D": "2D",
  "3D": "3D",
  LiveAction: "Live Action",
  Lyric: "Lyric Videos",
  Editing: "Video Editing",
  CoverArt: "Cover Art",
};

export type ShowcaseTab =
  | "All"
  | "Music Video Production"
  | "Music Video Editing & Post"
  | "Creative Direction"
  | "Animation & Motion Graphics"
  | "Release Visual Identity"
  | "Promotional Video Content";

export const SHOWCASE_TABS: readonly ShowcaseTab[] = [
  "All",
  "Music Video Production",
  "Music Video Editing & Post",
  "Creative Direction",
  "Animation & Motion Graphics",
  "Release Visual Identity",
  "Promotional Video Content",
];

export type PortfolioOriginFilter = "All Work" | "Commissioned" | "Concept";

export const PORTFOLIO_ORIGIN_FILTERS: readonly PortfolioOriginFilter[] = [
  "All Work",
  "Commissioned",
  "Concept",
];

export function matchesOriginFilter(project: Project, filter: PortfolioOriginFilter): boolean {
  if (filter === "All Work") return true;
  if (filter === "Concept") return project.concept === true;
  return project.concept !== true;
}

export function projectOriginBadge(project: Project): string {
  if (project.id === STUDIO_SHOWREEL.id) return "Music Showreel";
  if (project.category === "CoverArt") return "Non-AI Artwork";
  if (project.category === "Lyric") return "Visualizers & Lyric";
  if (project.category === "LiveAction") return "Live-Action Shoot";
  if (project.category === "Editing") return "Editing Only";
  if (project.category === "3D") return project.concept ? "Visual Concept" : "3D Animation";
  if (project.category === "2D") return project.concept ? "Visual Concept" : "2D Animation";
  return project.concept ? "Visual Concept" : "AI Visual";
}

export function projectRoleLabel(project: Project): string {
  if (project.studioRole) return project.studioRole;
  if (project.id === STUDIO_SHOWREEL.id) {
    return "Role: Creative Direction, Animation & Finishing Compilation";
  }
  switch (project.category) {
    case "LiveAction":
      return "Role: Creative Direction, Performance Staging & Post-Production";
    case "3D":
      return "Role: Creative Direction, 3D World-Building & Colour Grading";
    case "2D":
      return "Role: Creative Direction, 2D Illustration & Motion";
    case "AI":
      return "Role: Creative Direction, Concept Treatment & Editorial Grading";
    case "Lyric":
      return "Role: Kinetic Typography, Visualizer Direction & Mastering";
    case "CoverArt":
      return "Role: 100% Human-Designed Cover Artwork & Visual Identity";
    case "Editing":
      return project.editType === "Promotional"
        ? "Role: Promotional Editing, Motion Titles & Audio Finishing"
        : project.editType === "Music"
          ? "Role: Supplied-Footage Music Editing & Colour Grading"
          : "Role: Post-Production Editing, Pacing & Audio Mix";
  }
}

export function matchesShowcaseTab(project: Project, tab: ShowcaseTab): boolean {
  switch (tab) {
    case "All":
      return true;
    case "Music Video Production":
      return (
        project.id === STUDIO_SHOWREEL.id ||
        project.category === "LiveAction" ||
        project.category === "3D" ||
        project.category === "2D" ||
        project.category === "AI" ||
        project.category === "Lyric"
      );
    case "Music Video Editing & Post":
      return project.category === "Editing";
    case "Creative Direction":
      return (
        project.id === STUDIO_SHOWREEL.id ||
        project.category === "LiveAction" ||
        project.category === "3D" ||
        project.category === "2D" ||
        (project.category === "Editing" &&
          (project.editType === "Music" || project.editType === "Promotional"))
      );
    case "Animation & Motion Graphics":
      return project.category === "2D" || project.category === "3D" || project.category === "Lyric";
    case "Release Visual Identity":
      return project.category === "CoverArt" || project.category === "Lyric";
    case "Promotional Video Content":
      return project.editType === "Promotional" || project.editType === "Short-form";
  }
}

export type EditNiche = "YouTube" | "Short-form" | "Podcast" | "Gaming" | "Music" | "Promotional";

export const EDITING_NICHES: readonly ("All" | EditNiche)[] = [
  "All",
  "YouTube",
  "Short-form",
  "Podcast",
  "Gaming",
  "Music",
  "Promotional",
];

export type Project = {
  id: string;
  title: string;
  client: string;
  category: Category;
  source: "youtube" | "local" | "artwork";
  videoId: string;
  concept?: boolean;
  editType?: EditNiche;
  blurb?: string;
  techniques?: string;
  format?: string;
  vertical?: boolean;
  /** Factual role attribution for 74 STUDIO on this specific project. */
  studioRole?: string;
  /** Custom cover when the video's own thumbnail is blank. */
  thumb?: string;
  /** Artwork image source for Cover Art showcase cards. */
  artworkUrl?: string;
  /** Medium / format descriptor for Cover Art showcase cards. */
  medium?: string;
};

const yt = (videoId: string, title: string, client = "74 STUDIO"): Project => ({
  id: `yt-${videoId}`,
  title,
  client,
  category: "3D",
  source: "youtube",
  videoId,
});

const localClip = (
  videoId: string,
  title: string,
  category: Category,
  concept = true,
): Project => ({
  id: `dr-${videoId}`,
  title,
  client: concept ? "Concept project" : "74 STUDIO",
  category,
  source: "local",
  videoId,
  concept,
});

const localEdit = (
  slug: string,
  title: string,
  editType: EditNiche,
  blurb: string,
  techniques: string,
  format: "16:9 Landscape" | "9:16 Vertical" | "2.1:1 Widescreen",
  vertical = false,
): Project => ({
  id: `local-${slug}`,
  title,
  client: "Concept project",
  category: "Editing",
  source: "local",
  videoId: slug,
  concept: true,
  editType,
  blurb,
  techniques,
  format,
  vertical,
});

function MUSIC_VIDEOS_LOCAL(): Project[] {
  return [
    {
      ...localClip("1XGjGPO92HIOL_bnPKGRCrip3kq2-ElmD", "Nothing Last Forever", "2D", false),
      thumb: nothingLastForeverThumb,
    },
    localClip("16AMVTNBU4MOrNhCp3-2karmjWh-WzoYC", "Tunde — Visual Release", "AI", false),
    localClip("1u7yhdTLstS-HKZTocKfYLh-iTJeA9Aqm", "I Am Music", "3D", false),
    localClip("18H1apHNPbkEZCAd2acqTwaeSOawY1sOT", "Neon Dusk — 2D Animated Visual", "2D", false),
    localClip("1igj3-mT2ehCfjM2_YdGU7VonmA2Mleio", "Night City — AI Concept Visual", "AI", false),
    localClip(
      "1mSuySSWMQ91hLKf46N4F5KE_yLTO95dh",
      "Prism Horizon — 2D Visual Release",
      "2D",
      false,
    ),
  ];
}

// Selected works collection in the studio's chosen order (imported locally as native MP4s).
function SELECTED_WORKS_LOCAL(): Project[] {
  return [
    localClip(
      "1H2ZflNjzIby1v8nmuAMYuNzqQG78NvNz",
      "Obsidian Chrome — 3D Visual Study",
      "3D",
      false,
    ),
    localClip(
      "1mILDFDWrzQKWi_mLFQItUHfPlIbEDDqz",
      "Afterhours Echo — 3D Visual Release",
      "3D",
      false,
    ),
    {
      ...localClip(
        "11WlXkJuE5jWgC_Ob1I38R3IubIBs2UP5",
        "Velvet Skyline — Live-Action Music Video",
        "LiveAction",
        false,
      ),
      blurb:
        "Live-action music video combining expressive artist performance framing, lighting direction, and cinema colour grading.",
      techniques: "Live-action shoot · Lighting direction · Cinema grade",
      format: "16:9 Landscape",
    },
    {
      ...localClip(
        "1bDLQPE8_Dlm1SXdQGKprmqS2G5oIETGl",
        "Midnight Static — 3D Music Visual",
        "3D",
        false,
      ),
      blurb:
        "3D animated music video featuring atmospheric world-building, camera choreography, and rhythmic scene pacing.",
      techniques: "3D animation · Camera choreography · Atmospheric grade",
      format: "16:9 Landscape",
    },
    {
      ...localClip(
        "1OD1-xp7GvFcey68WOLOjsY0b-dCJAM0T",
        "Silver Horizon — 3D Music Release",
        "3D",
        false,
      ),
      blurb:
        "3D animated music video shaped around sculptural lighting, metallic motion design, and track momentum.",
      techniques: "3D animation · Lighting design · Scene direction",
      format: "16:9 Landscape",
    },
    {
      ...localClip(
        "1v7X-57LmZgb98f_b4lk1PXEpuTK6FRIR",
        "MixTrapNation — Vertical 3D Visual",
        "3D",
        false,
      ),
      client: "MixTrapNation",
      thumb: mixtrapThumb,
      vertical: true,
    },
    {
      ...localClip("1Qloh4FPUV4R_fAah3If17yjzHgr4PXpU", "Memories Together", "Editing", false),
      editType: "Music",
      blurb:
        "Commissioned music video edit shaped around rhythmic pacing, colour polish and fluid transitions.",
      techniques: "Rhythmic pacing · Colour polish · Seamless transitions",
      format: "16:9 Landscape",
    },
    {
      ...localClip(
        "17bAe16n5l_cdXh8rUTxZIcrit9A7NPMA",
        "Kinetic Cadence — Lyric Visual",
        "Lyric",
        false,
      ),
      blurb:
        "Kinetic lyric music video synced tightly to vocal cadence, typographic motion beats, and release aesthetics.",
      techniques: "Kinetic typography · Beat sync · Motion direction",
      format: "16:9 Landscape",
    },
    {
      ...localClip("1VweRgOeq-eH4xcBwuPYukKLopyIT0wms", "Gig Kimi", "2D", false),
      blurb:
        "2D animated music video blending expressive character animation, illustrated staging, and rhythmic cuts.",
      techniques: "2D animation · Illustrated world · Rhythmic cutting",
      format: "16:9 Landscape",
    },
    {
      ...localClip("1DsWThcdNuALSirXTErgPByuWe6f1CmvX", "Blues Comes Callin'", "3D", false),
      client: "Delta Blues Outlaws",
    },
    {
      ...localClip("1V4vzxLwsDF3VQPfXY68WrZHDLhl6dtzQ", "Confetti", "Editing", false),
      editType: "Short-form",
      blurb:
        "Fast-paced short-form edit combining beat-locked cuts, motion overlays and expressive typography.",
      techniques: "Beat-locked cuts · Motion overlays · Dynamic typography",
      format: "9:16 Vertical",
    },
    {
      ...localClip("1A18q9DrOZP6RTpr72VKYzvcHJhaeVhz2", "Chevy Song", "Editing", false),
      editType: "Music",
      blurb:
        "Supplied-footage music edit built around lyric timing, clean shot selection and colour grading.",
      techniques: "Lyric timing · Shot assembly · Colour grading",
      format: "16:9 Landscape",
    },
    localClip("1fs1cjjHNoj0JpKIFVWTlG6gmJM_NhUtw", "Kitsune Drift — 2D Anime Visual", "2D", false),
    {
      ...localClip("1GiA_H2fHkTdGUhUxBLkVFddclUAahqZF", "30 Seconds Demo", "Editing", false),
      client: "Gianfranco Pescetti",
      thumb: thirtySecondsDemoThumb,
      editType: "Promotional",
      blurb:
        "Focused 30-second promotional edit pairing tight pacing with clean titles and audio finishing.",
      techniques: "Tight pacing · Title callouts · Sound finishing",
      format: "16:9 Landscape",
    },
    localClip("1W9ScQJBCW7kWwLcjo_l7Qt2vR5Pri8YN", "Astral Stage — 3D Visual Study", "3D", false),
  ];
}

/** Additional selected works: portfolio only, not on the home page by default. */
function MORE_FROM_SELECTED_FOLDER(): Project[] {
  return [
    {
      ...localClip("15u5laDcjF0eI2hSVm5ObTWWWlOqQlaO6", "Music Video Edit", "Editing", false),
      editType: "Music",
      blurb:
        "Selected music video editing work featuring performance sync, transitions and colour treatment.",
      techniques: "Performance sync · Transitions · Colour treatment",
      format: "16:9 Landscape",
    },
    {
      ...localClip(
        "1XZ4WEEweSdHHcuwwGo28S2mG8cuyQP6b",
        "Stageframe — Performance Video Edit",
        "Editing",
        false,
      ),
      editType: "Music",
      blurb:
        "Supplied-footage music edit assembled for atmosphere, pacing and audio synchronisation.",
      techniques: "Audio sync · Pacing · Visual finishing",
      format: "16:9 Landscape",
    },
    localClip("1zSE2mJIyQbAcVI3qp7sKNwFuVO6aksu6", "Summer Sounds Anthem", "3D", false),
    localClip("1pktvyad0aWlyvGX220l8rSdmWloX6mtT", "You're the Spark", "AI", false),
  ];
}

function FIVERR_CONCEPT_EDITS(): Project[] {
  return [
    // YouTube & Long-form
    localEdit(
      "studio-commentary-cut",
      "Studio Commentary Cut",
      "YouTube",
      "Talking-head YouTube commentary structured with pacing jumps, lighting polish and clear vocal mix.",
      "Narrative pacing · Jump cuts · Vocal clarity",
      "16:9 Landscape",
    ),
    localEdit(
      "tech-space-explainer",
      "Tech & Space Explainer",
      "YouTube",
      "Documentary-style technology explainer combining presenter footage, archival B-roll and clean subtitles.",
      "B-roll storytelling · Subtitles · Audio balance",
      "16:9 Landscape",
    ),
    localEdit(
      "creator-reaction-episode",
      "Creator Reaction Episode",
      "YouTube",
      "Fast-cut YouTube reaction edit pairing studio camera framing with overlaid reference clips and sound cues.",
      "Reaction timing · Picture-in-picture · Sound cues",
      "16:9 Landscape",
    ),
    localEdit(
      "workshop-build-feature",
      "Workshop Build Feature",
      "YouTube",
      "Hands-on maker and fabrication sequence trimmed for momentum, close-up clarity and readable captions.",
      "Process assembly · Captions · Colour polish",
      "16:9 Landscape",
    ),
    localEdit(
      "split-screen-clip-breakdown",
      "Split-Screen Clip Breakdown",
      "YouTube",
      "Side-by-side creator breakdown blending vertical social clips, punch-ins and energetic transition beats.",
      "Split-screen framing · Dynamic zoom · Transition SFX",
      "16:9 Landscape",
    ),
    localEdit(
      "convention-street-interviews",
      "Convention Street Interviews",
      "YouTube",
      "On-location pop-culture interview cut featuring animated character overlays, audio cleanup and quick reactions.",
      "Street interview pacing · Character cut-ins · Dialogue mix",
      "16:9 Landscape",
    ),
    // Short-form & Vertical Reels
    localEdit(
      "trading-insights-reel",
      "Trading Insights Vertical Reel",
      "Short-form",
      "Vertical 9:16 finance talking-head edit with bold rhythmic captions, hook pacing and clean vocal polish.",
      "Animated captions · Tight hook · Audio mastering",
      "9:16 Vertical",
      true,
    ),
    localEdit(
      "founder-breakdown-short",
      "Founder Breakdown Short",
      "Short-form",
      "Vertical 9:16 advisory reel designed for retention with high-contrast subtitles and crisp facial framing.",
      "Retention cuts · Styled subtitles · Colour correction",
      "9:16 Vertical",
      true,
    ),
    localEdit(
      "footwear-lookbook-reel",
      "Footwear Lookbook Reel",
      "Short-form",
      "Rhythmic 9:16 lifestyle showcase synced to beat transitions across warm outdoor and studio angles.",
      "Beat-synced cuts · Speed ramps · Colour grading",
      "9:16 Vertical",
      true,
    ),
    localEdit(
      "workflow-hook-vertical-ad",
      "Workflow Hook Vertical Ad",
      "Short-form",
      "Punchy 30-second 9:16 reel mixing moody B-roll, UI screen callouts and animated kinetic captions.",
      "UI callouts · Motion captions · Hook pacing",
      "9:16 Vertical",
      true,
    ),
    // Podcast & Interview Editing
    localEdit(
      "two-host-studio-discussion",
      "Two-Host Studio Discussion",
      "Podcast",
      "Conversational video podcast cut balancing two-person framing, tight dialogue cleanup and steady rhythm.",
      "Dialogue cleanup · Conversational pacing · Colour match",
      "16:9 Landscape",
    ),
    localEdit(
      "solo-podcast-episode",
      "Solo Podcast Episode Cut",
      "Podcast",
      "Long-form studio mic show enhanced with dynamic animated callouts, clean subtitles and crisp broadcast audio.",
      "Broadcast audio polish · Callout graphics · Captions",
      "16:9 Landscape",
    ),
    // Gaming & Stream Content
    localEdit(
      "high-energy-gaming-intro",
      "High-Energy Gaming Intro",
      "Gaming",
      "Punchy gaming channel opener packed with character cutouts, kinetic typography, motion blur and hit SFX.",
      "Cutout compositing · Kinetic titles · Impact SFX",
      "16:9 Landscape",
    ),
    localEdit(
      "block-world-story-skit",
      "Block-World Story Skit",
      "Gaming",
      "Narrative sandbox gaming edit driven by timed subtitle styling, comic pauses and clean sound effects.",
      "Story pacing · Stylized captions · Comedy timing",
      "16:9 Landscape",
    ),
    localEdit(
      "timed-challenge-gameplay",
      "Timed Challenge Gameplay",
      "Gaming",
      "Challenge gameplay edit combining facecam reactions, countdown overlays and high-tempo cutdowns.",
      "Facecam sync · HUD overlays · Challenge pacing",
      "16:9 Landscape",
    ),
    localEdit(
      "battle-royale-commentary",
      "Battle Royale Commentary Edit",
      "Gaming",
      "Streamer highlight cut pairing webcam commentary with match highlights, zoom punches and audio polish.",
      "Stream highlights · Zoom punches · Subtitle emphasis",
      "16:9 Landscape",
    ),
    localEdit(
      "fps-gameplay-highlights",
      "FPS Gameplay Highlights",
      "Gaming",
      "Tactical shooter highlight sequence shaped around match momentum, cutaway reactions and crisp sound design.",
      "Action montage · Cutaway humor · Sound design",
      "16:9 Landscape",
    ),
    // Music
    localEdit(
      "coastal-guitar-performance",
      "Coastal Guitar Performance",
      "Music",
      "Atmospheric indie-guitar performance cut weaving sunlit coastal sequences with natural warm colour grading.",
      "Performance cutaways · Warm film grade · Rhythm pacing",
      "16:9 Landscape",
    ),
    localEdit(
      "kinetic-lyric-visualizer",
      "Kinetic Lyric Visualizer",
      "Music",
      "High-contrast typographic lyric video timed tightly to vocal cadence with layered dark texture depth.",
      "Kinetic lyric timing · Dark texture grade · Beat sync",
      "16:9 Landscape",
    ),
    localEdit(
      "coastal-pop-music-edit",
      "Coastal Pop Music Edit",
      "Music",
      "Vibrant coastal music video edit pairing aerial establishing shots, bold opener titles and clean transitions.",
      "Title opener · Aerial-to-performance flow · Colour polish",
      "16:9 Landscape",
    ),
    // Promotional & Brand Video Editing
    localEdit(
      "strength-equipment-film",
      "Strength Equipment Product Film",
      "Promotional",
      "Widescreen commercial gym edit combining training action shots, spec callout overlays and clean transitions.",
      "Feature callouts · Commercial pacing · Audio finishing",
      "2.1:1 Widescreen",
    ),
    localEdit(
      "saas-workflow-promo",
      "SaaS Workflow Promo",
      "Promotional",
      "30-second horizontal software promo turning screen captures and workspace scenes into a clear story.",
      "Screen-capture zooms · Kinetic captions · Brand pacing",
      "16:9 Landscape",
    ),
    localEdit(
      "motion-typography-explainer",
      "Motion Typography Explainer",
      "Promotional",
      "Minimal black-and-gold animated explainer guiding viewers through product mechanics step by step.",
      "Motion graphics · Step-by-step pacing · Sound mix",
      "16:9 Landscape",
    ),
    localEdit(
      "career-platform-overview",
      "Career Platform Overview",
      "Promotional",
      "Blended promotional overview pairing clean 2D motion slides with live-action scenes and subtitled narration.",
      "Motion slide integration · Subtitles · Audio balance",
      "16:9 Landscape",
    ),
    localEdit(
      "hospitality-suite-tour",
      "Hospitality Suite Tour",
      "Promotional",
      "Smooth architectural property walkthrough paced for calm luxury viewing with natural light colour balance.",
      "Walkthrough pacing · Smooth cuts · Colour balance",
      "16:9 Landscape",
    ),
    localEdit(
      "fragrance-launch-spot",
      "Fragrance Launch Spot",
      "Promotional",
      "Moody product commercial cut blending macro bottle cinematography with atmospheric celestial transitions.",
      "Macro product cuts · Atmospheric transitions · Colour polish",
      "16:9 Landscape",
    ),
    localEdit(
      "executive-brand-film",
      "Executive Brand Film",
      "Promotional",
      "Studio-lit leadership piece weaving direct-to-camera delivery with workspace B-roll and measured sound design.",
      "Interview + B-roll weave · Vocal polish · Studio grade",
      "16:9 Landscape",
    ),
    localEdit(
      "live-venue-sizzle-reel",
      "Live Venue Sizzle Reel",
      "Promotional",
      "Energetic hospitality and live-music venue reel pairing drone cityscapes, crowd highlights and motion titles.",
      "Sizzle montage · Location titles · Music sync",
      "16:9 Landscape",
    ),
  ];
}

export const HOME_EDITING_SLUGS = [
  "studio-commentary-cut",
  "trading-insights-reel",
  "two-host-studio-discussion",
  "high-energy-gaming-intro",
  "fragrance-launch-spot",
] as const;

/** Track breakdown inside the 60-second music-only studio showreel in playback order. */
export const SHOWREEL_TRACKS = [
  {
    timestamp: "00:00 – 00:12",
    title: "Gig Kimi",
    discipline: "2D Animation",
    videoId: "1VweRgOeq-eH4xcBwuPYukKLopyIT0wms",
  },
  {
    timestamp: "00:12 – 00:24",
    title: "Kinetic Cadence — Lyric Visual",
    discipline: "Lyric Visual",
    videoId: "17bAe16n5l_cdXh8rUTxZIcrit9A7NPMA",
  },
  {
    timestamp: "00:24 – 00:36",
    title: "Silver Horizon — 3D Music Release",
    discipline: "3D Animation",
    videoId: "1OD1-xp7GvFcey68WOLOjsY0b-dCJAM0T",
  },
  {
    timestamp: "00:36 – 00:48",
    title: "Midnight Static — 3D Music Visual",
    discipline: "3D Animation",
    videoId: "1bDLQPE8_Dlm1SXdQGKprmqS2G5oIETGl",
  },
  {
    timestamp: "00:48 – 01:00",
    title: "Velvet Skyline — Live-Action Music Video",
    discipline: "Live Action",
    videoId: "11WlXkJuE5jWgC_Ob1I38R3IubIBs2UP5",
  },
] as const;

/** 60-second music-only flagship showreel compiled from 5 signature music productions. */
export const STUDIO_SHOWREEL: Project = {
  id: "local-studio-showreel-60s",
  title: "74 STUDIO — 60s Music Video Showreel",
  client: "74 STUDIO · Music Showreel",
  category: "LiveAction",
  source: "local",
  videoId: "studio-showreel-60s",
  concept: false,
  blurb:
    "One continuous 60-second music-only showreel featuring Gig Kimi (2D Animation), Kinetic Cadence (Lyric Visual), Silver Horizon (3D Animation), Midnight Static (3D Animation), and Velvet Skyline (Live-Action Music Video).",
  techniques: "Gig Kimi · Kinetic Cadence · Silver Horizon · Midnight Static · Velvet Skyline",
  format: "16:9 Landscape · 01:00",
};

/** Home page "Selected works" core reel list: 5 signature Video Editing reels + 15 Selected works. */
export const homeSelectedWorks = () => {
  const editingIds = HOME_EDITING_SLUGS.map((slug) => `local-${slug}`);
  const selectedIds = SELECTED_WORKS_LOCAL().map((p) => p.id);
  return [...editingIds, ...selectedIds]
    .map((id) => PROJECTS.find((p) => p.id === id))
    .filter((p): p is Project => !!p);
};

/** Home page showcase projects across every category tab (including 60s Showreel and Cover Art). */
export function homeShowcaseProjects(coverArtProjects: Project[] = []): Project[] {
  const base = homeSelectedWorks();
  return [STUDIO_SHOWREEL, ...base, ...coverArtProjects];
}

export type HomeMusicTab =
  "All Music" | "Music Videos" | "Animation" | "Music Editing" | "Cover Art";

export const HOME_MUSIC_TABS: readonly HomeMusicTab[] = [
  "All Music",
  "Music Videos",
  "Animation",
  "Music Editing",
  "Cover Art",
];

const HOME_MUSIC_LEAD_IDS = [
  "1XGjGPO92HIOL_bnPKGRCrip3kq2-ElmD", // Nothing Last Forever (2D)
  "1DsWThcdNuALSirXTErgPByuWe6f1CmvX", // Delta Blues Outlaws (3D)
  "1Qloh4FPUV4R_fAah3If17yjzHgr4PXpU", // Memories Together (Music Edit)
  "1v7X-57LmZgb98f_b4lk1PXEpuTK6FRIR", // Mixtrap Version 1 (3D)
  "1GiA_H2fHkTdGUhUxBLkVFddclUAahqZF", // 30 Seconds Demo (Promotional Music Edit)
] as const;

/** Music-only showcase list for the redesigned Homepage: zero gaming, podcast, trading, or UGC ads. */
export function homeMusicShowcaseProjects(coverArtProjects: Project[] = []): Project[] {
  const lead = HOME_MUSIC_LEAD_IDS.map((vid) => PROJECTS.find((p) => p.videoId === vid)).filter(
    (p): p is Project => !!p,
  );
  const selectedMusic = [...SELECTED_WORKS_LOCAL(), ...MUSIC_VIDEOS_LOCAL()].filter(
    (p) => !HOME_MUSIC_LEAD_IDS.includes(p.videoId as (typeof HOME_MUSIC_LEAD_IDS)[number]),
  );
  const seen = new Set<string>([STUDIO_SHOWREEL.id]);
  const deduped: Project[] = [STUDIO_SHOWREEL];
  for (const item of [...lead, ...selectedMusic, ...coverArtProjects]) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    deduped.push(item);
  }
  return deduped;
}

export function matchesMusicShowcaseTab(project: Project, tab: HomeMusicTab): boolean {
  switch (tab) {
    case "All Music":
      return true;
    case "Music Videos":
      return (
        project.id === STUDIO_SHOWREEL.id ||
        project.category === "LiveAction" ||
        project.category === "3D" ||
        project.category === "2D" ||
        project.category === "AI" ||
        project.category === "Lyric"
      );
    case "Animation":
      return project.category === "2D" || project.category === "3D";
    case "Music Editing":
      return project.category === "Editing";
    case "Cover Art":
      return project.category === "CoverArt";
  }
}

export const PROJECTS: Project[] = [
  // Flagship 60-second studio showreel
  STUDIO_SHOWREEL,
  // Selected works — newest work first (native local MP4 playback)
  ...SELECTED_WORKS_LOCAL(),
  ...MORE_FROM_SELECTED_FOLDER(),
  // YouTube @prodby74 — 3D work only; videos YouTube labels as altered/synthetic (AI) are excluded.
  yt("GxrvbGWbQkA", "Nocturne Stage — 3D Performance Visual"),
  yt("G0yyBi3nE68", "Solaris — 3D World Visual"),
  yt("R01jIXRq04Q", "Blues Session — Delta Blues Outlaws", "Delta Blues Outlaws"),
  yt("2K9uwPJVoPk", "Monolith Pulse — Official 3D Visualizer"),
  yt("Dnci8iJ7VrY", "Iron & Neon — 3D Narrative Visual"),
  yt("0DcF8TQQWDk", "Crimson Wire — 3D Visual Study"),
  yt("RushHt2nisM", "Glass Chamber — 3D Visual Study"),
  yt("fgimFUzczLo", "Static Sky — 3D Visual Study"),
  yt("WtOfuXSLuOM", "Orbit Motion — Animated Music Visual"),
  yt("jfPsQLVv9ts", "Echo Chamber — Animated Music Visual"),
  // Music Video / Lyrics portfolio reels (native local MP4 playback)
  ...MUSIC_VIDEOS_LOCAL(),
  // Additional studio portfolio reels
  localClip("1_IGwbghujXYO-KIabCilEwL6dWjBonLV", "Action Animated Video", "2D"),
  {
    ...localClip("1NrKF0ApNXIAxS_rC_rfUVf3n7fDl1Z4j", "Arecia", "Editing"),
    editType: "Promotional",
    blurb:
      "Concept promotional edit exploring kinetic typography, overlays and atmospheric colour.",
    techniques: "Kinetic typography · Visual overlays · Atmospheric grade",
    format: "16:9 Landscape",
  },
  // Watermark-cleaned concept video-editing showcase reels organized by niche
  ...FIVERR_CONCEPT_EDITS(),
  localClip("1DbI5Kh2csj6QOdoDNdByHat2cqQSkNDI", "Abstract Laboratory", "AI"),
];

export const thumbUrl = (p: Project) => {
  if (p.artworkUrl) return p.artworkUrl;
  if (p.thumb) return p.thumb;
  if (p.source === "local") return `/portfolio-thumbs/${p.videoId}.jpg`;
  if (p.source === "youtube") return `https://i.ytimg.com/vi/${p.videoId}/hqdefault.jpg`;
  return `/portfolio-thumbs/${p.videoId}.jpg`;
};

export const embedUrl = (p: Project) => {
  if (p.source === "artwork") return p.artworkUrl ?? "";
  if (p.source === "local") return `/portfolio-videos/${p.videoId}.mp4`;
  return `https://www.youtube-nocookie.com/embed/${p.videoId}?autoplay=1&rel=0`;
};

export const byCategory = (c: Category) => PROJECTS.filter((p) => p.category === c);

/** Service page that describes each portfolio category, used to link projects to their service. */
export const SERVICE_ROUTE: Record<
  Category,
  "/music-videos" | "/music-visuals" | "/video-editing" | "/release-artwork"
> = {
  AI: "/music-videos",
  "2D": "/music-videos",
  "3D": "/music-videos",
  LiveAction: "/music-videos",
  Lyric: "/music-visuals",
  Editing: "/video-editing",
  CoverArt: "/release-artwork",
};
