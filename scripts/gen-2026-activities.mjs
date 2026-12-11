// Generates sanity/activities-2026.ndjson: the 2026 workshops, talks, book
// release and recognition, as new Sanity documents.
//
//   node scripts/gen-2026-activities.mjs
//   npx sanity dataset import sanity/activities-2026.ndjson production --missing
//
// Every document uses a new `*-2026-*` _id, and `--missing` only creates
// documents that don't exist yet, so the import never overwrites anything
// already edited in the Studio. Covers are not seeded: upload them in the
// Studio (3:2, ~1600 px wide). Edits to existing documents (stats, the book's
// publisher line) are listed in the pull request and are made in the Studio.
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

let k = 0;
const key = () => `y26k${(k += 1)}`;
const pt = (...paras) =>
  paras.map((text) => ({
    _type: "block",
    _key: key(),
    style: "normal",
    markDefs: [],
    children: [{ _type: "span", _key: key(), text, marks: [] }],
  }));
const slug = (s) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 90);

const docs = [];

// ── highlights ───────────────────────────────────────────────────────────────
// [ _id, title, category, date, featured, summary, body paragraphs, links ]
const highlights = [
  [
    "hl-2026-agentic-ai-book",
    "Agentic AI for Actuaries: book release",
    "book",
    "2026-12-08",
    true,
    "My book with Satya Sai Mudigonda, published by ACTEX Learning, was released at the IFoA India Conference 2026 in New Delhi.",
    [
      "Agentic AI for Actuaries, which I co-authored with Satya Sai Mudigonda, was released on 8 December 2026 at the IFoA India Conference in New Delhi. ACTEX Learning, the publisher and the conference's education partner, hosted the launch.",
      "The book was released by current and past Presidents of the Institute of Actuaries of India: K S Gopalakrishnan, Sunil Sharma and Preeti Chandrashekhar.",
      "The book explains how AI agents that plan, use tools and keep an audit trail can support actuarial work. The digital edition is free for everyone, and the printed edition is available at a nominal cost.",
    ],
    [{ label: "Publisher", url: "https://www.actexlearning.com/" }],
  ],
  [
    "hl-2026-soa-webcast",
    "Society of Actuaries webcast: Agentic AI for Actuaries",
    "conference",
    "2026-12-09",
    true,
    "A 90-minute SOA webcast on agentic AI for actuaries, with 751 registrations and 493 people attending live.",
    [
      "On 9 December 2026 I presented the Society of Actuaries webcast \"Agentic AI for Actuaries – Foundations to Real-World Agents\", with Satya Sai Mudigonda as moderator. It drew 751 registrations, mostly from the United States, and 493 people joined live.",
      "The session covered the move from AI tools that only answer questions to agents that plan and carry out multi-step actuarial work. Worked examples included a pricing agent that compares models and records its recommendation, and a reserving agent that runs chain-ladder projections and flags results outside tolerance.",
      "We also discussed where an agent can act alone and where an actuary must step in, how the audit trail is kept, and the governance questions to ask before adopting these tools.",
    ],
    [],
  ],
  [
    "hl-2026-ifoa-ai-workshops",
    "IFoA workshop series: AI for Actuaries – From Foundations to AI Agents",
    "teaching",
    "2026-09-26",
    true,
    "Six full-day IFoA workshops in Mumbai, Gurugram and Bengaluru, reaching over 230 professionals from about 36 organisations.",
    [
      "With the Institute and Faculty of Actuaries, Satya Sai Mudigonda and I designed and delivered a hands-on AI workshop for actuaries working across the industry in India.",
      "We ran six editions in 2026: 15 May in Mumbai, 10 July in Gurugram, 24 and 25 July in Bengaluru, and 25 and 26 September in Gurugram. Together they reached over 230 professionals from about 36 organisations.",
      "Each edition is a full day in two live sessions. The first covers AI foundations and predictive modelling in Python: GLMs, tree models, model evaluation and interpretability. The second covers generative AI, prompting for actuarial documentation and building an AI agent live.",
      "Participants then work in teams on a two-week mentored case study and present their solution to experts. More than 40 group projects have been completed.",
    ],
    [],
  ],
  [
    "hl-2026-ifoa-india-agentic-demo",
    "IFoA India Conference 2026: agentic AI demonstration workshop",
    "conference",
    "2026-12-07",
    false,
    "A live demonstration of five working actuarial AI agents and a multi-agent pricing system, at the IFoA India Conference in New Delhi.",
    [
      "At the IFoA India Conference 2026 in New Delhi, Satya Sai Mudigonda and I presented \"Agentic AI for Actuaries: A Demonstration Workshop Featuring Five Real-World Use Cases, Intelligent Agent Ecosystems, and Industry Learnings\".",
      "Drawing on six months of AI for Actuaries workshops, we demonstrated a multi-agent insurance pricing system and five working agents: product suitability assessment, underwriting and non-disclosure checks, regulatory and actuarial compliance reviews, reserve movement analysis, and the ClimateIQ Agent for the Actuaries Climate Index.",
      "The session closed with practical lessons on reliability, explainability, data protection, auditability and regulatory compliance.",
    ],
    [],
  ],
  [
    "hl-2026-fdp-educators",
    "Faculty Development Programme: Agentic AI Foundations for Educators",
    "teaching",
    "2026-12-06",
    false,
    "A programme run with the IFoA that brought actuarial educators from 13 institutions in India and Nepal together to learn agentic AI.",
    [
      "On 6 December 2026, alongside the IFoA India Conference in New Delhi, the Sri Sathya Sai Institute of Actuaries ran the Faculty Development Programme \"Agentic AI Foundations for Educators\" with the Institute and Faculty of Actuaries. I co-facilitated it with Satya Sai Mudigonda and colleagues from SSSIA.",
      "For the first time, it brought together actuarial educators from across India and Nepal, representing 13 institutions and organisations.",
      "The in-person day covered how machines learn, how chat assistants work, what makes an agent, and how to use AI responsibly in teaching and assessment, with live demonstrations. It opens a 45-hour programme that continues with online sessions, a mentored three-week project and project evaluation.",
    ],
    [],
  ],
  [
    "hl-2026-cas-teaching-summit",
    "CAS Teaching Summit 2026: The Hidden Fabric case study",
    "teaching",
    "2026-05-21",
    false,
    "Demonstrated our award-winning extended-warranty teaching case at the 2026 CAS General Insurance Teaching Summit in Bangkok.",
    [
      "At the 2026 CAS General Insurance Teaching Summit in Bangkok, Satya Sai Mudigonda and I presented \"The Hidden Fabric – Weaving Data, Risk, and Market into Smart Extended Warranty Protection\", one of the winning entries in the CAS teaching materials competition.",
      "The session showed how the case is used in class: the context it sets, the teaching approach, and what students take away.",
    ],
    [],
  ],
  [
    "hl-2026-ai-actuarial-internship",
    "AI Actuarial Internship Program 2026",
    "teaching",
    "2026-06-27",
    false,
    "An eight-week, hands-on internship that took actuarial students from data and modelling basics to building AI assistants.",
    [
      "From 2 May to 27 June 2026, the Sri Sathya Sai Institute of Actuaries ran its AI Actuarial Internship Program for students, online and in Puttaparthi.",
      "Interns learned the foundations of actuarial science, data and AI, then predictive modelling for insurance, agentic AI and large language models, and how to build actuarial AI assistants. The programme ended with a capstone project.",
      "Across its programmes, SSSIA has now trained more than 320 students in AI for actuarial work.",
    ],
    [],
  ],
];

highlights.forEach(([_id, title, category, date, featured, summary, body, links]) =>
  docs.push({
    _id,
    _type: "highlight",
    title,
    slug: { _type: "slug", current: slug(title) },
    category,
    date,
    summary,
    featured,
    body: pt(...body),
    ...(links.length
      ? { links: links.map((l) => ({ _key: key(), _type: "link", ...l })) }
      : {}),
  }),
);

// ── conference talks (publication · presentation) ────────────────────────────
// Order 90–98 places these above the earlier talks (which start at 100).
const talks = [
  ["Speaker, SOA webcast: Agentic AI for Actuaries", "Society of Actuaries · Online"],
  ["Speaker, IFoA India Conference 2026", "Institute and Faculty of Actuaries · New Delhi"],
  ["Speaker, 2026 CAS General Insurance Teaching Summit", "Casualty Actuarial Society · Bangkok"],
];
talks.forEach(([title, venue], i) =>
  docs.push({
    _id: `pub-2026-p${String(i + 1).padStart(2, "0")}`,
    _type: "publication",
    title,
    venue,
    year: "2026",
    type: "presentation",
    order: 90 + i,
  }),
);

// ── milestones ───────────────────────────────────────────────────────────────
// Existing milestones use order 0–4, oldest first.
[
  ["ms-2026-workshops", "230+ actuaries trained in AI", "Six IFoA \"AI for Actuaries\" workshops across Mumbai, Gurugram and Bengaluru, with 40+ group case-study projects.", 5],
  ["ms-2026-prism", "CAS Ratemaking Call for Papers winner", "Our PRISM paper on spotting turning points in loss-cost trends was selected as a winning entry by the CAS Ratemaking group.", 6],
  ["ms-2026-book", "Agentic AI for Actuaries released", "Co-authored with Satya Sai Mudigonda and published by ACTEX Learning; released at the IFoA India Conference 2026.", 7],
].forEach(([_id, title, description, order]) =>
  docs.push({ _id, _type: "milestone", title, year: "2026", description, order }),
);

const ndjson = docs.map((d) => JSON.stringify(d)).join("\n") + "\n";
const out = join(dirname(fileURLToPath(import.meta.url)), "..", "sanity", "activities-2026.ndjson");
writeFileSync(out, ndjson);
console.log(`Wrote ${docs.length} documents to sanity/activities-2026.ndjson`);
const counts = docs.reduce((m, d) => ((m[d._type] = (m[d._type] || 0) + 1), m), {});
console.log(counts);
