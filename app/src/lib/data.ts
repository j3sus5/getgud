/* GetGud reference data and the 8 sample providers.
   Everything here is fictional. Avatars are initials, never photos. */

export const STATES: [string, string][] = "AL Alabama,AK Alaska,AZ Arizona,AR Arkansas,CA California,CO Colorado,CT Connecticut,DE Delaware,DC District of Columbia,FL Florida,GA Georgia,HI Hawaii,ID Idaho,IL Illinois,IN Indiana,IA Iowa,KS Kansas,KY Kentucky,LA Louisiana,ME Maine,MD Maryland,MA Massachusetts,MI Michigan,MN Minnesota,MS Mississippi,MO Missouri,MT Montana,NE Nebraska,NV Nevada,NH New Hampshire,NJ New Jersey,NM New Mexico,NY New York,NC North Carolina,ND North Dakota,OH Ohio,OK Oklahoma,OR Oregon,PA Pennsylvania,RI Rhode Island,SC South Carolina,SD South Dakota,TN Tennessee,TX Texas,UT Utah,VT Vermont,VA Virginia,WA Washington,WV West Virginia,WI Wisconsin,WY Wyoming"
  .split(",")
  .map((s) => [s.slice(0, 2), s.slice(3)]);
export const STATE_NAME: Record<string, string> = { ...Object.fromEntries(STATES), INTL: "outside the US" };

/* Time zones as fixed UTC offsets (standard time). A real build would use IANA zones and
   handle daylight saving; for a two-week demo calendar a fixed offset is close enough. */
export const TZ: Record<string, { label: string; off: number }> = {
  ET: { label: "Eastern", off: -5 },
  CT: { label: "Central", off: -6 },
  MT: { label: "Mountain", off: -7 },
  PT: { label: "Pacific", off: -8 },
  AK: { label: "Alaska", off: -9 },
  HT: { label: "Hawaii", off: -10 },
};
const TZ_OF_STATE: Record<string, string> = Object.fromEntries(
  [
    ["ET", "CT DE DC FL GA IN KY ME MD MA MI NH NJ NY NC OH PA RI SC VT VA WV"],
    ["CT", "AL AR IL IA KS LA MN MS MO NE ND OK SD TN TX WI"],
    ["MT", "AZ CO ID MT NM UT WY"],
    ["PT", "CA NV OR WA"],
    ["AK", "AK"],
    ["HT", "HI"],
  ].flatMap(([z, list]) => list.split(" ").map((s) => [s, z])),
);
/** Hours offset from UTC for a user's location. Outside the US we trust the device clock. */
export function userOffset(state: string): number {
  if (state && TZ_OF_STATE[state]) return TZ[TZ_OF_STATE[state]].off;
  return -new Date().getTimezoneOffset() / 60;
}
export function tzLabel(state: string): string {
  if (state && TZ_OF_STATE[state]) return TZ[TZ_OF_STATE[state]].label + " time";
  return "your local time";
}

// Approximate PSYPACT membership (interstate telehealth agreement for psychologists).
export const PSYPACT = new Set(
  "AL AZ AR CO CT DE DC FL GA ID IL IN KS KY ME MD MI MN MS MO NE NV NH NJ NC ND OH OK PA RI SC SD TN TX UT VT VA WA WV WI WY".split(" "),
);

export const CONCERNS = {
  perf: "Performance anxiety or choking",
  tilt: "Tilt and anger after losses",
  burnout: "Burnout, no motivation",
  sleep: "Sleep wrecked by scrims and travel",
  team: "Team conflict or comms breaking down",
  spotlight: "Stage, LAN, or media pressure",
  toxicity: "Online harassment and toxicity",
  transition: "Retiring or leaving competitive play",
  balance: "Balancing school, work, and practice",
  mood: "Feeling down or hopeless",
  money: "Contract or money stress",
} as const;
export type Concern = keyof typeof CONCERNS;
export const SHORT: Record<Concern, string> = {
  perf: "performance anxiety",
  tilt: "tilt",
  burnout: "burnout",
  sleep: "sleep",
  team: "team conflict",
  spotlight: "stage pressure",
  toxicity: "online harassment",
  transition: "career transition",
  balance: "life balance",
  mood: "low mood",
  money: "money stress",
};

export const GAMES = {
  lol: "League of Legends",
  valorant: "Valorant",
  cs2: "Counter-Strike 2",
  dota2: "Dota 2",
  ow2: "Overwatch 2",
  r6: "Rainbow Six Siege",
  cod: "Call of Duty",
  rl: "Rocket League",
  apex: "Apex Legends",
  fortnite: "Fortnite",
  fgc: "Fighting games",
  smash: "Smash Bros.",
  tft: "Teamfight Tactics",
  other: "Other",
} as const;
export type Game = keyof typeof GAMES;

export const LEVELS = {
  pro: "Professional",
  semipro: "Semi-pro / Challengers",
  varsity: "Collegiate varsity",
  club: "Collegiate club",
  hs: "High school",
  ranked: "Ranked, aiming higher",
  streamer: "Streamer or creator",
  coach: "Coach or analyst",
  retired: "Retired or transitioning",
} as const;
export type Level = keyof typeof LEVELS;

/** Time buckets in the USER's local time. */
export const TIMES = {
  morning: "Mornings",
  afternoon: "Afternoons",
  evening: "Evenings",
  late: "Late night, after scrims",
  weekend: "Weekends",
} as const;
export type TimeBucket = keyof typeof TIMES;
export const HOURS: Record<Exclude<TimeBucket, "weekend">, number[]> = {
  morning: [8, 9, 10, 11],
  afternoon: [12, 13, 14, 15, 16],
  evening: [17, 18, 19, 20],
  late: [21, 22, 23],
};
export function bucketOf(h: number): Exclude<TimeBucket, "weekend"> | null {
  for (const [b, hs] of Object.entries(HOURS)) if (hs.includes(h)) return b as Exclude<TimeBucket, "weekend">;
  return null;
}

export const FORMATS = { video: "Video", phone: "Phone", chat: "Text chat" } as const;
export type Format = keyof typeof FORMATS;
export const LANGS = { en: "English", es: "Spanish", ko: "Korean", hi: "Hindi", pt: "Portuguese" } as const;
export type Lang = keyof typeof LANGS;
export const AGES = { u18: "Under 18", "18-24": "18–24", "25-34": "25–34", "35+": "35+" } as const;
export type Age = keyof typeof AGES;

/** Demo partnership code. Orgs and collegiate programs buy a seat plan; their players book at no cost. */
export const PARTNER_CODE = "DEMO-TEAM";

/* kind: clinical = licensed clinician, both = licensed + certified mental performance consultant (CMPC),
   perf = CMPC coach only (not a clinician, so no state licence needed, but cannot treat clinical concerns).
   hrs: provider's working hours in THEIR OWN time zone (tz). */
export type Provider = {
  id: number;
  name: string;
  pronouns: string;
  gender: "woman" | "man" | "nonbinary";
  cred: string;
  kind: "clinical" | "both" | "perf";
  meds?: boolean;
  states: string[];
  psypact: boolean;
  tz: keyof typeof TZ;
  spec: Concern[];
  games: Game[];
  levels: Level[];
  formats: Format[];
  price: number;
  sliding: boolean;
  langs: Lang[];
  /** working hours, local to the provider */
  hours: number[];
  weekends: boolean;
  style: "structured" | "talk";
  yrs: number;
  bio: string;
  approach: string;
  /** card "class" label, for the game-card look */
  cls: string;
};

const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

export const PROVIDERS: Provider[] = [
  {
    id: 1, name: "Dr. Maya Okafor", pronouns: "she/her", gender: "woman",
    cred: "PhD · Licensed Psychologist · CMPC", kind: "both", states: ["TX"], psypact: true, tz: "CT",
    spec: ["perf", "tilt", "spotlight", "burnout"], games: ["valorant", "cs2", "ow2"], levels: ["pro", "semipro", "varsity"],
    formats: ["video", "phone"], price: 165, sliding: false, langs: ["en"], hours: range(17, 23), weekends: false,
    style: "structured", yrs: 11, cls: "Clutch Specialist",
    bio: "Coached a collegiate Overwatch roster before her doctorate. Works with IGLs and players who freeze on stage.",
    approach: "Pressure-proofing routines you can run between rounds, plus CBT for the thoughts that feed choking.",
  },
  {
    id: 2, name: "Daniel Reyes", pronouns: "he/him", gender: "man",
    cred: "MA · Licensed Professional Counselor", kind: "clinical", states: ["TX", "FL", "CA", "AZ"], psypact: false, tz: "CT",
    spec: ["mood", "burnout", "balance", "sleep"], games: ["lol", "tft"], levels: ["varsity", "club", "hs", "ranked"],
    formats: ["video", "chat"], price: 110, sliding: true, langs: ["en", "es"], hours: range(12, 19), weekends: true,
    style: "talk", yrs: 7, cls: "Grind Balancer",
    bio: "Sees a lot of student players juggling scholarships, classes, and ranked grind. Diamond in League, so you can skip the glossary.",
    approach: "Talk-first sessions, practical sleep and schedule plans, and CBT when low mood is in the way.",
  },
  {
    id: 3, name: "Jordan Ellis", pronouns: "they/them", gender: "nonbinary",
    cred: "MS · Certified Mental Performance Consultant", kind: "perf", states: [], psypact: false, tz: "PT",
    spec: ["tilt", "perf", "team", "spotlight"], games: ["lol", "dota2", "valorant"], levels: ["pro", "semipro", "ranked"],
    formats: ["video", "chat"], price: 95, sliding: false, langs: ["en"], hours: range(16, 23), weekends: true,
    style: "structured", yrs: 6, cls: "Reset Coach",
    bio: "Former Dota 2 analyst. Builds between-map reset routines and comms rules for teams that tilt together.",
    approach: "Mental performance coaching, not therapy: breathing resets, tilt triggers, and post-loss review habits.",
  },
  {
    id: 4, name: "Dr. Hye-jin Park", pronouns: "she/her", gender: "woman",
    cred: "PsyD · Licensed Psychologist", kind: "clinical", states: ["WA"], psypact: true, tz: "PT",
    spec: ["transition", "burnout", "mood", "money"], games: ["lol", "ow2"], levels: ["pro", "retired", "semipro"],
    formats: ["video", "phone"], price: 180, sliding: false, langs: ["en", "ko"], hours: range(15, 21), weekends: true,
    style: "talk", yrs: 12, cls: "Career Navigator",
    bio: "Focuses on players ending a career in their early twenties. Identity after the roster, contract stress, and what comes next.",
    approach: "Acceptance and commitment therapy: figuring out who you are outside the scoreboard.",
  },
  {
    id: 5, name: "Marcus Bell", pronouns: "he/him", gender: "man",
    cred: "LCSW · Licensed Clinical Social Worker", kind: "clinical", states: ["NY", "NJ", "CA", "MA", "PA"], psypact: false, tz: "ET",
    spec: ["toxicity", "mood", "team", "balance"], games: ["fgc", "smash", "cod", "apex"], levels: ["streamer", "ranked", "semipro"],
    formats: ["video", "chat", "phone"], price: 120, sliding: true, langs: ["en"], hours: range(18, 23), weekends: true,
    style: "talk", yrs: 9, cls: "Toxicity Shield",
    bio: "Grew up in the fighting game community. Works with players and streamers dealing with harassment, chat abuse, and dogpiles.",
    approach: "DBT skills for the moment chat turns on you, and a plan for moderation, boundaries, and breaks.",
  },
  {
    id: 6, name: "Dr. Priya Raman", pronouns: "she/her", gender: "woman",
    cred: "MD · Psychiatrist", kind: "clinical", meds: true, states: ["CA", "TX", "NY", "FL", "IL"], psypact: false, tz: "PT",
    spec: ["mood", "sleep", "perf", "burnout"], games: [], levels: ["pro", "semipro", "varsity", "streamer", "retired"],
    formats: ["video"], price: 240, sliding: false, langs: ["en", "hi"], hours: range(9, 17), weekends: false,
    style: "structured", yrs: 14, cls: "Medical Support",
    bio: "Medication evaluation and follow-up for depression, anxiety, and sleep. Coordinates with your therapist or team staff only if you say so.",
    approach: "Psychiatric evaluation and medication management, with attention to reaction time and practice schedules.",
  },
  {
    id: 7, name: "Dr. Kwame Mensah", pronouns: "he/him", gender: "man",
    cred: "PhD · Licensed Psychologist · CMPC", kind: "both", states: ["GA"], psypact: true, tz: "ET",
    spec: ["team", "tilt", "spotlight", "transition"], games: ["cod", "r6", "rl"], levels: ["pro", "varsity", "coach"],
    formats: ["video", "phone"], price: 175, sliding: false, langs: ["en"], hours: range(17, 21), weekends: true,
    style: "structured", yrs: 13, cls: "Shotcaller",
    bio: "Sport psychologist who moved from college football to esports rosters. Team dynamics, LAN nerves, and leadership for captains.",
    approach: "Team sessions and 1:1s on comms, role clarity, and staying composed on a LAN stage.",
  },
  {
    id: 8, name: "Riley Nakamura", pronouns: "they/them", gender: "nonbinary",
    cred: "LPC · Licensed Professional Counselor", kind: "clinical", states: ["TX", "CO", "CA", "NY", "OR"], psypact: false, tz: "MT",
    spec: ["sleep", "tilt", "mood", "money"], games: ["smash", "fgc", "tft", "fortnite"], levels: ["ranked", "streamer", "club", "hs"],
    formats: ["chat", "video"], price: 95, sliding: true, langs: ["en", "pt"], hours: range(19, 23), weekends: false,
    style: "talk", yrs: 5, cls: "Night Owl",
    bio: "Night-owl schedule on purpose. Good fit if your day ends at 2 a.m. and you want someone who has been to a local bracket.",
    approach: "Short, regular check-ins, sleep work that fits a scrim schedule, and DBT skills for tilt.",
  },
];
export const byId = (id: number | string) => PROVIDERS.find((p) => p.id === +id);
export const initials = (n: string) =>
  n.replace(/^Dr\. /, "").split(" ").map((x) => x[0]).join("").slice(0, 2);
