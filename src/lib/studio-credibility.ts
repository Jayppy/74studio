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
      "First full cut on YouTube, short-form Reels, podcasts, and promotional edits delivered within 3–5 business days of receiving your footage and brief.",
  },
  {
    id: "music-video-turnaround",
    metric: "1–3 Weeks",
    title: "Music video production",
    detail:
      "Custom 2D animated, 3D, AI-assisted, and narrative music videos completed end-to-end in 1–3 weeks, aligned to your track's release schedule.",
  },
  {
    id: "unlimited-minor-tweaks",
    metric: "Unlimited Minor Tweaks",
    title: "Refinement included",
    detail:
      "Every approved project includes unlimited minor tweaks—timing adjustments, caption fixes, colour balance, and audio mix polish—within the agreed creative scope.",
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
    duration: "00:30 Promotional Cut",
    turnaroundSla: "3–5 Day Editing SLA",
    brief:
      "Deliver a disciplined 30-second music teaser built to introduce an art-pop sonic identity cleanly, lock attention in the opening two seconds, and drive listeners to full tracks.",
    pipeline:
      "Structured rapid hook pacing synced tightly to track transients, paired restrained obsidian-and-chrome title callouts with atmospheric grading and broadcast vocal/instrument finishing.",
    deliverables: "30s 16:9 Teaser · Motion Titles · Balanced Audio Mix",
    outcomeQuote:
      "Super easy to work with, open to feedback, and really committed to getting it right. Highly recommend!",
    outcomeNote: "Verified 5.0 / 5 client review · Unlimited minor tweaks workflow",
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

export const STUDIO_OPERATIONS_MODEL = {
  eyebrow: "Studio Operations · Production Model",
  headline: "Director-led. Specialist-built.",
  summary:
    "74 STUDIO operates as a multidisciplinary production house. Every commission is guided by a single creative director from first listen to final master, while dedicated craft specialists—editors, 3D generalists, 2D animators, motion designers, colourists, and illustrators—are assigned to the exact stage they excel in. You get one clear point of contact and the depth of a full studio bench.",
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
      "Unified creative quality check, unlimited minor tweaks within scope, and clean multi-platform master exports.",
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
