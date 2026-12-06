/* The team's research, ported from the first GetGud prototype (site/views.js "research" page and the
   questionnaire's "Why we ask" notes). One source for both the Research page and the inline notes,
   so they can't disagree. Edits from the original are only where the new app works differently. */

export type Source = { label: string; href: string };
const S = {
  psypact: { label: "PSYPACT", href: "https://psypact.gov" },
  griner: { label: "Griner & Smith, 2006", href: "https://doi.org/10.1037/0033-3204.43.4.531" },
  fernandez: { label: "Fernandez et al., 2021", href: "https://doi.org/10.1002/cpp.2594" },
  difrancisco: { label: "DiFrancisco-Donoghue et al., 2019", href: "https://doi.org/10.1136/bmjsem-2018-000467" },
  fluckiger: { label: "Flückiger et al., 2018", href: "https://www.societyforpsychotherapy.org/wp-content/uploads/2018/10/Fluckiger-et-al-2018.pdf" },
  smith22: { label: "Smith et al., 2022", href: "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9027719/" },
  leis: { label: "Leis et al., 2024", href: "https://eprints.chi.ac.uk/id/eprint/7811/" },
  poulus: { label: "Poulus et al., 2020", href: "https://www.frontiersin.org/articles/10.3389/fpsyg.2020.00628/pdf" },
  kroenke: { label: "Kroenke et al., 2001", href: "https://doi.org/10.1046/j.1525-1497.2001.016009606.x" },
  aasp: { label: "AASP CMPC handbook", href: "https://appliedsportpsych.org/site/assets/files/30025/3-24_cmpccandidatehandbook_web.pdf" },
  swift: { label: "Swift et al., 2018", href: "https://pubmed.ncbi.nlm.nih.gov/30091140/" },
  samhsa: { label: "SAMHSA NSDUH, 2022", href: "https://www.samhsa.gov/data/report/2022-nsduh-annual-national-report" },
  lifeline: { label: "988 Lifeline", href: "https://988lifeline.org" },
  birch: { label: "Birch et al., 2022", href: "https://eprints.chi.ac.uk/id/eprint/7278/" },
  nace: { label: "NACE, 2024", href: "https://en.wikipedia.org/wiki/National_Association_of_Collegiate_Esports" },
  smith19: { label: "Smith, Birch & Bright, 2019", href: "https://eprints.chi.ac.uk/id/eprint/4862/" },
  espn: { label: "ESPN, 2019", href: "https://africa.espn.com/esports/story/_/id/26458054/citing-mental-health-fuel-effect-retires-overwatch" },
  sportsnaut: { label: "Sportsnaut, 2022", href: "https://sportsnaut.com/evil-geniuses-danny-taking-mental-health-break/" },
  betterhelp: { label: "BetterHelp", href: "https://www.betterhelp.com/advice/general/betterhelp-insurance-tips-and-betterhelp-benefits/" },
  talkspace: { label: "Talkspace", href: "https://www.talkspace.com/blog/blog-how-much-talkspace-costs/" },
  healthygamer: { label: "Healthy Gamer", href: "https://healthygamer.gg/products-services" },
  takethis: { label: "Take This", href: "https://takethis.org/about" },
  tundra: { label: "Tundra", href: "https://esports-news.co.uk/2022/11/07/sport-psychologist-tundra-coaching" },
} satisfies Record<string, Source>;
export const SOURCES = S;

/** Tag for what a question does in matching. */
export type Effect = "Filter" | "Score" | "Context";

export type Rationale = {
  /** short label used on the Research page table */
  question: string;
  effect: Effect;
  /** one-line "what it does" for the Research table */
  does: string;
  /** the inline "Why we ask" note (from the original questionnaire) */
  why: string;
  sources: Source[];
};

/* Keyed by questionnaire field. Order = order on the Research page. */
export const WHY: Record<string, Rationale> = {
  state: {
    question: "Where you live",
    effect: "Filter",
    does: "Hard rule. Clinicians must be licensed in your state, or in the PSYPACT compact for psychologists. Also sets your time zone and leaves room for in-person care later.",
    why: "State licensing is a hard rule. A licensed therapist may only treat clients located in a state where they hold a license, and psychologists in the PSYPACT compact may practice across member states. Coaches are not licensed, so location does not limit them. We also use it for your time zone and, later, in-person options.",
    sources: [S.psypact],
  },
  age: {
    question: "Age",
    effect: "Context",
    does: "Not scored. Players under 18 get a guardian-consent note when they book.",
    why: "Not scored. Players under 18 usually need a parent or guardian to consent to care, so we flag that at booking instead of after.",
    sources: [],
  },
  lang: {
    question: "Session language",
    effect: "Filter",
    does: "Hard rule. Culturally and linguistically matched care is moderately more effective across 76 studies.",
    why: "A hard rule. Therapy in a client's preferred language, and culturally adapted care in general, works better than care that is not. A meta-analysis of 76 studies found culturally adapted treatment was moderately more effective.",
    sources: [S.griner],
  },
  formats: {
    question: "How you want to meet",
    effect: "Filter",
    does: "Hard rule. Video therapy matches in-person outcomes in randomized trials, so virtual-first costs nothing in quality.",
    why: "A hard rule: a provider must offer at least one format you picked. Video therapy produces outcomes equivalent to in-person care across randomized trials, so starting virtual-first does not trade away quality.",
    sources: [S.fernandez],
  },
  times: {
    question: "When you're free",
    effect: "Score",
    does: "Availability, 15%. Provider hours are converted into your time zone first. Scrims run late and events fall on weekends.",
    why: "15% of the score. Scrims run late and tournaments fall on weekends, so a provider with only weekday-morning hours will not be used however good the fit. We convert every provider's hours into your time zone before comparing. Missed first appointments are the point where most people drop out of care.",
    sources: [S.swift, S.difrancisco],
  },
  budget: {
    question: "Budget and partner code",
    effect: "Score",
    does: "Cost, 15%. Cost is the most common reason adults give for skipping care. A sliding scale earns points back; a partner code removes cost from the ranking.",
    why: "15% of the score. Cost is the reason adults most often give for not getting mental health care they felt they needed. Providers over your budget lose points on a curve and get some back if they offer a sliding scale. A partner code from your org or school (next page) removes cost from the ranking entirely.",
    sources: [S.samhsa],
  },
  prefs: {
    question: "Provider and style preference",
    effect: "Score",
    does: "Preferences, 10%. Accommodated preferences cut dropout across 53 studies. Optional.",
    why: "10% of the score. Across 53 studies and 16,000 clients, people whose stated preferences were accommodated were less likely to drop out and had better outcomes. Nothing here is required, so No preference is a fine answer.",
    sources: [S.swift],
  },
  games: {
    question: "Games",
    effect: "Score",
    does: "Esports experience, 20% (with level). Shared context speeds the working alliance, the most reliable predictor of outcome across 295 studies.",
    why: "The client-therapist relationship is one of the strongest predictors of outcome, and shared context builds it faster. A provider who knows what a scrim block or a ranked reset feels like does not need it explained. If your game isn't listed, pick Other and type it — we check it against every provider's games. Together with level, this is 20% of the score.",
    sources: [S.fluckiger],
  },
  level: {
    question: "Competitive level",
    effect: "Score",
    does: "Esports experience, 20% (with games). Stressors differ by level.",
    why: "Stressors differ by level. Collegiate players juggle coursework and 3 to 10 hours of daily practice, while professionals face contracts, travel, and public losses. A provider who has worked at your level counts toward the esports experience score.",
    sources: [S.difrancisco],
  },
  code: {
    question: "Team and partner code",
    effect: "Score",
    does: "A valid partner code means your org or school covers sessions: $0 to you, and every provider gets full cost points. Team name itself is not scored.",
    why: "This is how GetGud is paid for: orgs and collegiate programs buy a partnership, and their players book at no cost. A valid code shows \"Covered by your org\" and removes cost from the ranking. Your org sees usage counts only — never names, answers, or notes. The team name itself doesn't change matching.",
    sources: [S.samhsa],
  },
  role: {
    question: "Role and hours",
    effect: "Context",
    does: "Not scored. Sent to the provider you book so the first session starts with context.",
    why: "Role and hours do not change the ranking. They go to the provider you book so the first session starts with context instead of a questionnaire. In a 313-player study, esports stressors predicted worse sleep and burnout, and hours are the quickest signal of load.",
    sources: [S.smith22],
  },
  concerns: {
    question: "What you want help with",
    effect: "Score",
    does: "Care needed, 40%. Matched to listed specialties; your top concern counts double. The list is the stressors esports studies find most often.",
    why: "The biggest part of the score, 40%. Each concern is matched against a provider's listed specialties, and the one you mark as most important counts double. The list comes from what the esports research finds most often: losing, pressure to perform, team communication, sleep, burnout, and harassment. Picking \"Feeling down or hopeless\" also limits matches to licensed clinicians.",
    sources: [S.leis, S.poulus],
  },
  impact: {
    question: "Duration and impact",
    effect: "Filter",
    does: "Life impact of 4 or 5 routes to licensed clinicians only, the way the functional-impairment item on a PHQ-9 screen does. Duration and game impact go to your provider.",
    why: "Standard screens such as the PHQ-9 end by asking how much the problem interferes with daily life. If you rate life impact 4 or 5, we show licensed clinicians only, because a coach is not trained to treat that. How long it's been going on and how much it affects your game don't change the ranking; they go to the provider you book.",
    sources: [S.kroenke],
  },
  care: {
    question: "Type of care",
    effect: "Filter",
    does: "Hard rule. A CMPC may train skills and may not diagnose or treat a condition.",
    why: "A Certified Mental Performance Consultant may train skills but may not diagnose or treat a mental health condition, so this is a hard rule rather than a preference. If you're unsure, your other answers decide, and you can change it any time with Edit answers on your matches.",
    sources: [S.aasp],
  },
  meds: {
    question: "Medication",
    effect: "Score",
    does: "Preferences, 10%. Only psychiatrists (MDs) can prescribe, so they get full points.",
    why: "Only a psychiatrist (a medical doctor) can prescribe. Turning this on gives prescribers full preference points; it doesn't hide anyone else.",
    sources: [],
  },
  crisis: {
    question: "Crisis",
    effect: "Filter",
    does: "Shows the 988 Lifeline immediately and routes to licensed clinicians only.",
    why: "Safety first. A booking days away is not crisis care, so a Yes shows the 988 Suicide & Crisis Lifeline right away and limits your matches to licensed clinicians for ongoing support.",
    sources: [S.lifeline],
  },
};
