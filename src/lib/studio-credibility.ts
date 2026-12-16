import { PROJECTS, type Project } from "@/lib/portfolio";

export type StudioSlaCommitment = {
  id: string;
  metric: string;
  title: string;
  detail: string;
};

export const STUDIO_SLAS: readonly StudioSlaCommitment[] = [
  {
    id: "editing-turnaround",
    metric: "3–5 Business Days",
    title: "Video editing turnaround",
    detail:
      "Initial cut on YouTube, short-form Reels, podcasts, and promotional edits delivered within 3–5 business days once your deposit, complete creative brief, and all required source footage arrive.",
  },
  {
    id: "music-video-turnaround",
    metric: "1–3 Weeks",
    title: "Music video production",
    detail:
      "Custom 2D animated, 3D, and AI-assisted music videos target 1–3 weeks from confirmed deposit, master track, and assets—with complex animation and live shoots following written milestone schedules.",
  },
  {
    id: "two-revision-rounds",
    metric: "2 Revision Rounds",
    title: "Two consolidated revisions",
    detail:
      "Every approved project includes two consolidated revision rounds within the agreed creative scope—timing nudges, caption fixes, colour balance, and audio polish—with genuine studio technical errors fixed free.",
  },
  {
    id: "nda-protection",
    metric: "NDA Protected",
    title: "Unreleased asset confidentiality",
    detail:
      "Unreleased masters, vocal stems, demo mixes, cover concepts, and private footage stay locked under strict studio NDA confidentiality before release.",
  },
] as const;

export type VerifiedCredit = {
  name: string;
  role: string;
  workType: string;
};

export const VERIFIED_CLIENT_CREDITS: readonly VerifiedCredit[] = [
  {
    name: "Delta Blues Outlaws",
    role: "Band · Songwriter & Guitar",
    workType: "Official 3D Music Video",
  },
  {
    name: "Gianfranco Pescetti",
    role: "Singer-Songwriter & Producer",
    workType: "Music Video & 30s Demo",
  },
  {
    name: "MixTrapNation",
    role: "Producer",
    workType: "3D Music Visual",
  },
  {
    name: "Brodin T.",
    role: "Recording Artist",
    workType: "Music Video Production",
  },
  {
    name: "Damjan M.",
    role: "Creator & Retainer Partner",
    workType: "Multi-Month Editing",
  },
  {
    name: "Andrew B.",
    role: "Recording Artist",
    workType: "Visual Clip Production",
  },
] as const;

export const DELIVERY_PLATFORMS = [
  "YouTube Official",
  "Spotify Canvas",
  "Apple Music",
  "Meta & TikTok",
] as const;

export type StudioCaseStudy = {
  id: string;
  client: string;
  clientSubtitle: string;
  projectTitle: string;
  discipline: string;
  studioRole: string;
  duration: string;
  turnaroundSla: string;
  brief: string;
  pipeline: string;
  deliverables: string;
  outcomeQuote: string;
  outcomeNote: string;
  serviceInquiry: {
    service: string;
    service_key: string;
  };
  project: Project;
};

function findProjectOrFallback(videoId: string): Project {
  return (
    PROJECTS.find((p) => p.videoId === videoId) ?? {
      id: `dr-${videoId}`,
      title: videoId,
      client: "74 STUDIO",
      category: "Editing",
      source: "local",
      videoId,
    }
  );
}

export const STUDIO_CASE_STUDIES: readonly StudioCaseStudy[] = [
  {
    id: "case-delta-blues-outlaws",
    client: "Delta Blues Outlaws",
    clientSubtitle: "Blues & Roots Rock · Official Single Visual",
    projectTitle: "Blues Comes Callin' — Delta Blues Outlaws",
    discipline: "3D Music Video Production",
    studioRole: "Creative Direction, 3D World-Building, Animation & Grading",
    duration: "00:45 Master Cut",
    turnaroundSla: "1–3 Week Music Video SLA",
    brief:
      "Delta Blues Outlaws needed an official visual carrying raw blues character and strong atmosphere without long agency bottlenecks ahead of their multi-platform rollout.",
    pipeline:
      "Built custom moody 3D environment framing around rhythmic vocal and guitar phrasing, layered chiaroscuro lighting grades, and mastered pacing transitions across a clean widescreen canvas.",
    deliverables: "16:9 4K Master · Social Promo Cuts · Frame Stills",
    outcomeQuote:
      "The video has been seen by thousands of viewers in just a few days on platforms all across the internet.",
    outcomeNote: "Verified 5.0 / 5 client review · Multi-platform rollout",
    serviceInquiry: {
      service: "3D Music Video",
      service_key: "music_video_3d",
    },
    project: {
      ...findProjectOrFallback("1DsWThcdNuALSirXTErgPByuWe6f1CmvX"),
      client: "Delta Blues Outlaws",
      blurb:
        "Official 3D music video production crafted for Delta Blues Outlaws' single release across YouTube and social channels.",
      techniques: "3D scene direction · Beat-locked pacing · Atmospheric colour grade",
      format: "16:9 Landscape · 00:45",
    },
  },
  {
    id: "case-gianfranco-pescetti",
    client: "Gianfranco Pescetti",
    clientSubtitle: "Singer-Songwriter, Producer & Bassist · Alternative / Art Pop",
    projectTitle: "30 Seconds Demo — Promotional Edit",
    discipline: "Promotional Video Editing",
    studioRole: "Supplied-Footage Editing, Motion Titles, Grading & Audio Polish",
    duration: "00:30 Promotional Cut",
    turnaroundSla: "3–5 Day Editing SLA",
    brief:
      "Deliver a disciplined 30-second music teaser built to introduce an art-pop sonic identity cleanly, lock attention in the opening two seconds, and drive listeners to full tracks.",
    pipeline:
      "Structured rapid hook pacing synced tightly to track transients, paired restrained obsidian-and-chrome title callouts with atmospheric grading and broadcast vocal/instrument finishing.",
    deliverables: "30s 16:9 Teaser · Motion Titles · Balanced Audio Mix",
    outcomeQuote:
      "Super easy to work with, open to feedback, and really committed to getting it right. Highly recommend!",
    outcomeNote: "Verified 5.0 / 5 client review · Two-round consolidated review",
    serviceInquiry: {
      service: "Short-Form/Long-Form Editing",
      service_key: "video_editing",
    },
    project: {
      ...findProjectOrFallback("1GiA_H2fHkTdGUhUxBLkVFddclUAahqZF"),
      client: "Gianfranco Pescetti",
      blurb:
        "Focused 30-second promotional cut pairing tight hook pacing with restrained titles and final audio polish.",
      techniques: "Tight hook pacing · Title callouts · Audio finishing",
      format: "16:9 Landscape · 00:30",
    },
  },
];

export type DeliveryCategorySpec = {
  code: string;
  title: string;
  subtitle: string;
  items: readonly string[];
  note: string;
};

export const PRODUCTION_DELIVERY_CATEGORIES: readonly DeliveryCategorySpec[] = [
  {
    code: "A",
    title: "Remote Creative & Post-Production",
    subtitle: "Worldwide direct execution from 74 STUDIO",
    items: [
      "Creative direction and concept development",
      "Music video editing & cinematic post-production",
      "Colour grading, motion graphics & visual effects",
      "2D/3D animation, visualizers & lyric videos",
      "Release artwork & promotional content",
    ],
    note: "Delivered worldwide from 74 STUDIO—ideal when footage is already shot or when a visual does not require a live shoot.",
  },
  {
    code: "B",
    title: "On-Location Production",
    subtitle: "Location-based filming via vetted local partners",
    items: [
      "Music video filming & performance-based shoots",
      "Narrative music video production",
      "Artist promotional videos & cinematic trailers",
      "Creative direction and remote on-set supervision",
      "Local director, DP & production crew coordination",
    ],
    note: "Physical filming availability depends on location, project requirements, and confirmed local production arrangements. Local crew, filming, and travel expenses are assessed separately.",
  },
  {
    code: "C",
    title: "Full-Service Production",
    subtitle: "Concept through filming, finishing & rollout",
    items: [
      "Concept development, treatments & moodboards",
      "Pre-production & detailed shot planning",
      "Local director & cinematographer coordination",
      "On-location filming, editing & post-production",
      "Final delivery of platform-ready release content",
    ],
    note: "74 STUDIO retains unified creative direction, coordination, post-production, and quality control across the entire release.",
  },
] as const;

export type ProductionNetworkStep = {
  number: string;
  title: string;
  detail: string;
};

export const PRODUCTION_NETWORK_STEPS: readonly ProductionNetworkStep[] = [
  {
    number: "01",
    title: "Project Discovery",
    detail: "We review the song, visual concept, target timeline, production location and budget.",
  },
  {
    number: "02",
    title: "Creative Development",
    detail: "We create the concept, visual treatment, moodboard and shot plan.",
  },
  {
    number: "03",
    title: "Local Production Coordination",
    detail:
      "We select and brief suitable local production professionals based on project needs and availability.",
  },
  {
    number: "04",
    title: "Filming",
    detail: "The agreed visual scenes are filmed on location under 74 STUDIO's creative direction.",
  },
  {
    number: "05",
    title: "Post-Production",
    detail: "74 STUDIO handles editing, colour grading, motion graphics and visual finishing.",
  },
  {
    number: "06",
    title: "Final Delivery",
    detail: "The artist receives platform-ready music video content and promotional formats.",
  },
] as const;

export const LOCATION_PRODUCTION_FAQ: readonly [string, string][] = [
  [
    "Can 74 STUDIO produce music videos outside Nigeria?",
    "Yes. 74 STUDIO works with clients internationally. When physical filming is required, we can coordinate suitable local directors, cinematographers or production professionals depending on location, project scope and availability.",
  ],
  [
    "Do you have your own filming crews in every location?",
    "No. We partner with carefully selected local professionals based on each project's requirements, location and confirmed availability.",
  ],
  [
    "Who handles the creative direction?",
    "74 STUDIO manages creative direction, visual planning, post-production and quality control so every project reflects our creative standards.",
  ],
  [
    "Can I hire 74 STUDIO for editing only?",
    "Yes. Clients who already have filmed footage can work with us strictly for music video editing, colour grading, motion graphics and post-production.",
  ],
  [
    "Can you manage the entire production?",
    "Yes. Depending on the project location, budget and confirmed local production arrangements, 74 STUDIO can coordinate the creative process from concept development to final delivery.",
  ],
] as const;

export const STUDIO_OPERATIONS_MODEL = {
  eyebrow: "Studio Operations · Production Model",
  headline: "Director-led. Specialist-built.",
  summary:
    "74 STUDIO operates as a director-led creative studio. Every project has one creative director and primary production point of contact from first listen to final master, supported when needed by vetted specialist collaborators—editors, 3D artists, 2D animators, motion designers, colourists, and illustrators—matched to each release's medium.",
} as const;

export type StudioPipelineStage = {
  step: string;
  title: string;
  role: string;
  detail: string;
};

export const STUDIO_PIPELINE_STAGES: readonly StudioPipelineStage[] = [
  {
    step: "01",
    title: "Direction & Treatment",
    role: "Creative Director",
    detail:
      "Locks sonic mood, pacing rhythm, visual references, and NDA delivery milestones before production begins.",
  },
  {
    step: "02",
    title: "Specialist Execution",
    role: "Discipline Leads",
    detail:
      "Assigned editors, 3D artists, 2D animators, or illustrators craft the core visual cut inside their exact specialty.",
  },
  {
    step: "03",
    title: "Finishing & Polish",
    role: "Colour & Sound",
    detail:
      "Dedicated grading, kinetic typography, captions, and broadcast audio balance bring every frame to release standard.",
  },
  {
    step: "04",
    title: "Director Review & Delivery",
    role: "Final Sign-Off",
    detail:
      "Unified creative quality check, two consolidated revision rounds within scope, and clean multi-platform master exports.",
  },
] as const;

export type StudioSpecialistDiscipline = {
  code: string;
  title: string;
  focus: string;
  detail: string;
};

export const STUDIO_SPECIALIST_BENCH: readonly StudioSpecialistDiscipline[] = [
  {
    code: "01",
    title: "Creative Direction & Supervision",
    focus: "Treatment · Pacing · Quality Control",
    detail:
      "One creative director oversees every visual cue, client check-in, and final frame so nothing feels fragmented across stages.",
  },
  {
    code: "02",
    title: "Editorial & Retention Pacing",
    focus: "YouTube · Reels · Podcasts · Promos",
    detail:
      "Experienced narrative and short-form editors cut for rhythm, hook strength, and effortless viewer flow.",
  },
  {
    code: "03",
    title: "3D Worlds & Visual Direction",
    focus: "Environments · Lighting · Camera",
    detail:
      "3D specialists build atmospheric scenes, camera choreography, and stylized music worlds tailored to each track.",
  },
  {
    code: "04",
    title: "2D Character & Lyric Animation",
    focus: "Frame Animation · Kinetic Type",
    detail:
      "Dedicated 2D animators and motion designers sync expressive illustration and kinetic typography cleanly to vocal cadence.",
  },
  {
    code: "05",
    title: "Colour Grading & Sound Finishing",
    focus: "Look Dev · SFX · Loudness",
    detail:
      "Finishing craft specialists lock cohesive colour palettes, crisp audio balance, and tactile sound design before master export.",
  },
  {
    code: "06",
    title: "Human-Designed Cover Artwork",
    focus: "Single Art · Album Sleeves · 100% Non-AI",
    detail:
      "Original illustrators and graphic designers craft release artwork by hand for streaming platforms, vinyl sleeves, and press kits.",
  },
] as const;
