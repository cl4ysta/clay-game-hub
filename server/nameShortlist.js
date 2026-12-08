export function emptyNameShortlist() {
  return {
    drafted: '',
    status: '',
    note: '',
    items: [],
    termRenames: [],
  };
}

export function seedNameShortlist() {
  return {
    drafted: '2026-12-07',
    status: 'working title, subject to change',
    note: 'Clay picked Black Draw as the working title (subject to change). The shortlist entry was “The Black Draw.” These are original-title candidates, not a legal clearance. Official USPTO TESS could not be queried from here (the site loaded but is a JavaScript app); notes below come from Steam store search, wider web search, Justia/web trademark search, and RDAP domain checks on Dec 7–8, 2026.',
    items: [
      {
        id: 'ns-iron-levy',
        title: 'The Iron Levy',
        rationale: 'A tribute is recast as a hard tax the districts owe, with an industrial, post-collapse edge and no Hunger Games wording.',
        conflict: 'No Steam game under this name (nearby but distinct: The Iron Oath, Iron Mandate). No matching mark in web or Justia searches; official USPTO TESS could not be queried from here. ironlevy.com, theironlevy.com, and iron-levy.com appear unregistered in RDAP. An unverified article called it a Blood of Dawnwalker edict; that was not confirmed on official sources.',
      },
      {
        id: 'ns-pale-levy',
        title: 'The Pale Levy',
        rationale: '“Pale” as a bounded territory plus a levy, so the name is about the district line and the drawing without copying existing IPs.',
        conflict: 'No Steam game under this name. Nearby but distinct titles include The Pale, The Pale City, The Pale Piper, and The Pale Place. No matching mark in web or Justia searches; official USPTO TESS could not be queried from here. palelevy.com, thepalelevy.com, and pale-levy.com appear unregistered in RDAP.',
      },
      {
        id: 'ns-ash-levy',
        title: 'The Ash Levy',
        rationale: 'Collapse and tribute in two words: the districts pay their due from a world already burned down.',
        conflict: 'No Steam game under this name. No matching mark in web or Justia searches; official USPTO TESS could not be queried from here. ashlevy.com, theashlevy.com, and ash-levy.com appear unregistered in RDAP. An unrelated person named Ash Levi is not a game conflict.',
      },
      {
        id: 'ns-wards-due',
        title: "Ward's Due",
        rationale: 'District-themed and original: what each ward is owed, and what it must give up, when the drawing comes.',
        conflict: 'No Steam game under this name. Nearby but distinct titles: WARD (horror, coming soon) and Wardudes. No matching mark in web or Justia searches; official USPTO TESS could not be queried from here. wardsdue.com, wards-due.com, and thewardsdue.com appear unregistered in RDAP.',
      },
      {
        id: 'ns-interward',
        title: 'Interward',
        rationale: 'A coined word for life between the five districts: travel, rivalry, and the pull from one ward into the arena.',
        conflict: 'No Steam game under this name. interward.com has been registered since March 1999 (the site did not load cleanly here). An asset-management firm is named Interward Asset Management Ltd. theinterward.com appears unregistered in RDAP. No matching game mark in web or Justia searches; official USPTO TESS could not be queried from here.',
      },
      {
        id: 'ns-black-draw',
        title: 'The Black Draw',
        picked: true,
        rationale: 'Picked as the working title Black Draw (subject to change). Names the dark lottery that sends someone into the arena, without saying “reaping” or “tribute games.”',
        conflict: 'No Steam game under this name. A Steam search for “Black Draw” only surfaced Black Dungeon: Draw A Card, a different title. theblackdraw.com appears unregistered in RDAP; blackdraw.com is registered (Feb 2025) but the site returned 404. The Quay Brothers art book The Black Drawings is a near phrase, not a game. No matching mark in web or Justia searches; official USPTO TESS could not be queried from here.',
      },
      {
        id: 'ns-fifth-levy',
        title: 'The Fifth Levy',
        rationale: 'Points at the five-district map and the obligatory drawing that binds them together.',
        conflict: 'No Steam game under this name. Delaware has a government subdivision called the Fifth Levy Court District, which is not a game. No matching mark in web or Justia searches; official USPTO TESS could not be queried from here. thefifthlevy.com and fifthlevy.com appear unregistered in RDAP.',
      },
      {
        id: 'ns-lotward',
        title: 'Lotward',
        rationale: 'Compact coinage: “lot” for the name-draw, “ward” for the district you fight to hold.',
        conflict: 'No Steam game under this name. lotward.com is taken by an inventory-tracking product (title: “Lotward | Inventory you can trust, down to the lot,” domain registered Sep 2026). The name also appears as a village in the Dragon Eye Atlas, not a game. thelotward.com appears unregistered in RDAP. No matching mark in web or Justia searches; official USPTO TESS could not be queried from here.',
      },
    ],
    termRenames: [
      {
        id: 'tr-hex',
        from: 'settlement / hex plot',
        to: 'hex',
        note: 'Proposal: a district is divided into hexes. This drops ROB RUN’s “settlement” and “plot.”',
      },
      {
        id: 'tr-holding',
        from: 'house / rentable property',
        to: 'holding',
        note: 'Proposal: one household occupies one holding inside a hex.',
      },
      {
        id: 'tr-grant',
        from: 'deed / land title',
        to: 'grant',
        note: 'Proposal: a one-time grant to occupy a holding until the weekly wipe. Not a recurring rent, and not a “deed.”',
      },
    ],
  };
}
