/* Toroborn — shared data (seeds + reference maps) */
window.TOROBORN = {
  /* Seeded, honestly-attributed entries. Live approved submissions are merged in from the API. */
  testimonialSeeds: [
    {
      id: "seed-keeper",
      name: "Gio Celeste",
      role: "Record keeper · Data subject",
      message: "I keep this record so that anyone facing the same silence — unnamed payors, unproduced contracts, unconsented data use — can find the statutes, the steps, and the standing to ask for verification. Everything here is sourced, version-controlled, and open to correction.",
      created_at: "2026-12-26",
      keeper: true
    },
    {
      id: "seed-specimen",
      name: "Your name — or Anonymous",
      role: "e.g. Former contractor · Overseas worker · Consumer",
      message: "Share only what you personally experienced. Dates, documents, and the offices you contacted help reviewers verify your account. Never post private data about other people. Every submission is read by the record keeper before anything is published.",
      specimen: true
    }
  ],

  /* Rights-check result mapping */
  laws: {
    labor: {
      title: "Proxy payment indicators",
      body: "Wages are generally payable directly to the worker (Labor Code, Art. 105). Payment through another person requires written authority or a recognized exception — and liability can extend through the chain (Art. 109).",
      links: [["Validate wages — action plan", "/action-plans#plan-wages"], ["Read the explainer", "/journal/proxy-payments-labor-code"]]
    },
    privacy: {
      title: "Unconsented data processing",
      body: "RA 10173 (Data Privacy Act) gives you rights as a data subject — to be informed, to object, and to demand the lawful basis for processing. The NPC can investigate even without a named complainant.",
      links: [["File with the NPC — action plan", "/action-plans#plan-npc"], ["Filing guide", "/journal/filing-npc-complaint"]]
    },
    contract: {
      title: "A contract you don't remember signing",
      body: "A void contract produces no rights and may be attacked whenever it is invoked (Fullido v. Grilli, G.R. No. 215014). Demand the original, the signatory's identity, and the authority claimed.",
      links: [["The Declaration", "/declaration"], ["Doctrine note", "/journal/void-contracts-fullido"]]
    },
    consumer: {
      title: "Withheld refunds, unnamed principals",
      body: "The Consumer Act (RA 7394) bars deceptive sales acts and protects implied warranties. Front-facing solicitors can be liable even when the principal hides — 'no refund' clauses do not cure an illegal service.",
      links: [["Demand a refund — action plan", "/action-plans#plan-refund"], ["Legal framework", "/legal"]]
    },
    trafficking: {
      title: "Coercion, deception, or abuse of vulnerability",
      body: "If work or services were obtained through threat, fraud, coercion, or abuse of vulnerability, the circumstances may warrant examination under RA 9208 as amended by RA 11862. This is an indicator for authorities to examine — not a conclusion.",
      links: [["Position statement", "/legal#trafficking"], ["Preserve evidence — action plan", "/action-plans#plan-preserve"]]
    },
    voyeurism: {
      title: "Intimate images involved",
      body: "RA 9995 (Anti-Photo and Video Voyeurism Act) applies where intimate images or private areas were captured, copied, or shared without consent — sharing can be unlawful even if recording was once consented to.",
      links: [["RA 9995 — conditional scope", "/legal#voyeurism"], ["Preserve evidence — action plan", "/action-plans#plan-preserve"]]
    }
  }
};