function item(id, text) {
  return { id, text };
}

function question(id, text) {
  return { id, text, resolved: false };
}

function goal(id, text) {
  return { id, text, status: 'not_started' };
}

function phase(id, title, detail, kind = 'phase') {
  return { id, title, detail, targetDate: '', status: 'not_started', kind };
}

/** Seed taken from Master Design Sheet v4 and the project hub, both dated 2026-12-07. */
export function seedHub() {
  const decisions = [
    {
      id: 'dec-mmo',
      seq: 1,
      date: '2026-12-07',
      status: 'chosen',
      text: 'Persistent district MMO inspired by ROB RUN, with a Hunger Games arena mode',
      reason: 'Players hold districts together on a shared server. Tributes are drawn for the arena. A win makes the district rich, and a death resets that character.',
    },
    {
      id: 'dec-vehicles',
      seq: 2,
      date: '2026-12-07',
      status: 'killed',
      text: 'Vehicles',
      reason: 'No vehicles for the foreseeable future. All travel is on foot.',
    },
    {
      id: 'dec-demo',
      seq: 3,
      date: '2026-12-07',
      status: 'chosen',
      text: 'Demo-first release',
      reason: 'Start with a demo build, not a full release. A full release is only considered after the demo proves the core loop.',
    },
    {
      id: 'dec-hundreds',
      seq: 4,
      date: '2026-12-07',
      status: 'chosen',
      text: 'Hundreds of players per server, not thousands',
      reason: 'The game is multiplayer from the start, but not at ROB RUN\'s thousands-of-players scale. There are no massive servers.',
    },
    {
      id: 'dec-art',
      seq: 5,
      date: '2026-12-07',
      status: 'chosen',
      text: 'Dark, moody, cel-shaded, Sly Cooper-style art',
      reason: 'Moody, dark, cel-shaded environments inspired by Sly Cooper. One style guide covers palette, outline weight, lighting and fog, and asset packs go through one shared cel-shader.',
    },
    {
      id: 'dec-tribute',
      seq: 6,
      date: '2026-12-07',
      status: 'chosen',
      text: 'Tribute by lottery, with a volunteer option',
      reason: 'The default is a Reaping lottery. Any player can volunteer to go in place of the drawn tribute.',
    },
    {
      id: 'dec-death',
      seq: 7,
      date: '2026-12-07',
      status: 'chosen',
      text: 'Death resets only the character, not the district',
      reason: 'If a tribute dies in the arena, only that character resets. The district, its properties and the other players are not affected.',
    },
    {
      id: 'dec-wipes',
      seq: 8,
      date: '2026-12-07',
      status: 'chosen',
      text: 'No server wipes',
      reason: 'Districts and properties persist. There are no server wipes.',
    },
    {
      id: 'dec-ip',
      seq: 9,
      date: '2026-12-07',
      status: 'chosen',
      text: 'Rename the Hunger Games IP terms',
      reason: 'Rename Hunger Games-owned terms like Cornucopia, Capitol and the numbered districts.',
    },
    {
      id: 'dec-name',
      seq: 10,
      date: '2026-12-07',
      status: 'chosen',
      text: 'Game name stays TBA',
      reason: 'The name is pending, and Clay will decide later. Reaping Run and District Holdout are working labels only.',
    },
    {
      id: 'dec-budget',
      seq: 11,
      date: '2026-12-07',
      status: 'chosen',
      text: 'Total budget $10,000',
      reason: 'The budget is $10,000. About $6,100 is planned and about $3,900 stays in reserve, earmarked first for server hosting and paid playtests.',
    },
    {
      id: 'dec-quell',
      seq: 12,
      date: '2026-12-07',
      status: 'chosen',
      text: 'Quarter Quell voting moved to the dream tier',
      reason: 'A Quarter Quell-style vote, where the district elects its tribute, is a special event. It stays in Absolute Dream so it never delays a Need to Have.',
    },
  ];

  return {
    name: 'TBA',
    workingLabels: ['Reaping Run', 'District Holdout'],
    concept: 'A persistent district MMO in the style of ROB RUN, with a Hunger Games arena mode. Players hold rentable templated settlements. Tribute selection is a lottery with a volunteer option, and a later election can send someone into a separate arena instance. Spectators watch live matches from the districts. Sponsors are a future system. Raid, pillage and capital-assault loops sit outside the arena. Dark, cel-shaded Sly Cooper aesthetic. Demo first.',
    hook: 'Players hold districts together on a shared server. Tributes are drawn for the arena. A win makes the district rich, and a death resets that character.',
    pillars: [
      item('pillar-base', 'Base-building that matters (Rust)'),
      item('pillar-loot', 'Loot that matters (DayZ, Tarkov)'),
      item('pillar-stakes', 'High stakes: a podium start where you can die fast or survive the long game (Hunger Games)'),
      item('pillar-look', 'Moody, dark, cel-shaded world with animated lore (Sly Cooper)'),
      item('pillar-fair', 'Hard, but fair and readable'),
    ],
    features: {
      need: [
        item('need-plots', 'Templated rentable district plots and settlements'),
        item('need-sectors', 'Sectors within each district'),
        item('need-lottery', 'Tribute selection by lottery draw, with a volunteer option'),
        item('need-instance', 'A separate arena instance for each match'),
        item('need-reset', 'Character reset on death (only the tribute resets; district, property and other players untouched)'),
        item('need-hundreds', 'Hundreds of players per server'),
        item('need-spectator', 'Spectator viewing of live arena matches from the districts'),
      ],
      love: [
        item('love-sponsors', 'Sponsor drops and a full sponsor mechanic'),
        item('love-raids', 'Raid, pillage and capital-assault loops outside the arena'),
        item('love-economy', 'A district economy'),
        item('love-upgrades', 'Property upgrades and attachments'),
      ],
      dream: [
        item('dream-quell', 'Full Quarter Quell voting, where the district elects its tribute'),
        item('dream-events', 'Events that span several districts'),
        item('dream-lore', 'Deeper animated lore cutscenes'),
        item('dream-capital', 'Expanded capital systems'),
      ],
    },
    philosophy: [
      item('phil-core', 'Ship the core mechanics first'),
      item('phil-layers', 'Adapt and add the rest in layers'),
      item('phil-delay', 'A higher tier never delays a NEED TO HAVE feature'),
    ],
    multiplayer: [
      item('mp-start', 'The game is multiplayer from the start.'),
      item('mp-scale', 'Hundreds of players per server, not thousands like ROB RUN.'),
      item('mp-crews', 'Crews are 2–4 players, and AI fills empty crew slots and arena spots.'),
      item('mp-instance', 'Arena matches run as separate instances away from the main server.'),
      item('mp-persist', 'Districts and properties persist, with no server wipes.'),
    ],
    art: [
      item('art-mood', 'The atmosphere is moody and dark.'),
      item('art-cel', 'Environments are cel-shaded, inspired by Sly Cooper.'),
      item('art-guide', 'One style guide covers the palette, outline weight, lighting and fog.'),
      item('art-shader', 'Asset packs go through a single shared cel-shader so everything looks consistent.'),
    ],
    loops: {
      moment: 'Move, scout, loot, sneak or fight, and manage hunger, thirst and injuries.',
      session: 'Raid or pillage a settlement, extract on foot, upgrade the base, and defend it at night. About 30–60 minutes.',
      cycle: 'Build up the district, then the Reaping, then the arena match, then a reward or a reset.',
    },
    world: [
      item('world-sectors', 'Districts are split into sectors and tiers, and higher tiers hold better goods.'),
      item('world-plots', 'Plots are templated and rentable. Pieces like storage, crafting, production and defense go into slots.'),
      item('world-settlements', 'Rentable templated settlements are the plots players hold.'),
      item('world-foot', 'No vehicles for the foreseeable future. All travel is on foot.'),
      item('world-wipes', 'There are no massive servers and no wipes.'),
    ],
    tribute: [
      item('trib-lottery', 'Default: tributes are picked by a lottery, the Reaping draw.'),
      item('trib-volunteer', 'Volunteer: any player can volunteer to go in place of the drawn tribute.'),
      item('trib-quell', 'Special event: a Quarter Quell-style vote where the district elects its tribute. That election sits in Absolute Dream.'),
      item('trib-offline', 'Unresolved: what happens if the drawn player is offline.'),
    ],
    death: [
      item('death-only', 'If a tribute dies in the arena, only that character resets.'),
      item('death-safe', 'The district, its properties and the other players are not affected.'),
      item('death-win', 'A win brings big rewards for the district.'),
    ],
    scope: {
      p0: [
        item('p0-move', 'Networked third-person controller, inventory and loot, hunger and thirst'),
        item('p0-district', 'One district with 2–3 sectors and one templated plot'),
        item('p0-arena', 'A small arena with a podium start, a central supply cache and AI tributes'),
        item('p0-reaping', 'The lottery and volunteer system, a win or death screen, and the cel-shader'),
        item('p0-server', 'A basic dedicated server, tested with a small group first'),
      ],
      p1: [
        item('p1-scale', 'Scale up toward hundreds of players'),
        item('p1-raids', 'Raids and sponsor drops, 2–3 arena events, and AI crewmates'),
        item('p1-presentation', 'One animated cutscene, saving, menus and audio'),
      ],
      p2: [
        item('p2-later', 'The capital assault, district industries, Victor rewards and more arenas'),
      ],
      cut: [
        item('cut-vehicles', 'Vehicles'),
        item('cut-thousands', 'Servers with thousands of players'),
        item('cut-clans', 'Clans'),
        item('cut-wipes', 'Wipes'),
        item('cut-premium', 'Premium currency'),
      ],
    },
    questions: [
      question('q-name', 'Name: TBA, and Clay decides.'),
      question('q-offline', 'Offline tribute: what happens if the drawn player is offline?'),
      question('q-engine', 'Engine: Godot 4 or Unity, now that multiplayer comes first? Godot is simpler, but Unity has more proven multiplayer tooling for large player counts.'),
      question('q-cost', 'Server cost: dedicated servers are a recurring monthly cost that still needs pricing.'),
      question('q-hard', 'Multiplayer difficulty: supporting hundreds of players is the hardest technical piece for a first-time, non-coder dev.'),
      question('q-pop', 'Low population: if too few players show up, servers feel empty, so AI fill may be needed.'),
      question('q-size', 'Demo server size: a few dozen first, or hundreds right away?'),
      question('q-pvp', 'Are raids and the capital assault player-vs-player, or AI only?'),
      question('q-industry', 'Which industries should the sectors have?'),
      question('q-pack', 'Which asset-pack style best fits the dark Sly Cooper look?'),
    ],
    risks: [
      item('risk-mp', 'Multiplayer with hundreds of players is the hardest piece for a first-time, non-coder dev.'),
      item('risk-empty', 'If too few players show up, servers feel empty, so AI fill is essential.'),
      item('risk-cost', 'Server costs keep running as long as servers are online.'),
    ],
    ipNote: 'Rename Hunger Games-owned terms like Cornucopia, Capitol and the numbered districts.',
    budget: {
      total: 10000,
      items: [
        { id: 'bud-ai', label: 'AI tools', amount: 670 },
        { id: 'bud-assets', label: 'Asset packs, sound effects and UI', amount: 900 },
        { id: 'bud-freelance', label: 'Freelancers (cutscenes, music, rigging)', amount: 1950 },
        { id: 'bud-steam', label: 'Steam fee', amount: 100 },
        { id: 'bud-marketing', label: 'Trailer, store art and marketing', amount: 2500 },
      ],
      reserveNote: 'The reserve is earmarked first for server hosting and paid playtests.',
      steamNote: 'Steam takes 30% of revenue.',
      spends: [],
    },
    workflow: {
      aiHandles: [
        item('ai-code', 'Code'),
        item('ai-3d', 'Placeholder 3D assets'),
        item('ai-concept', 'Concept art'),
        item('ai-lore', 'Lore drafts'),
        item('ai-boards', 'Cutscene storyboards'),
      ],
      clayHandles: [
        item('clay-design', 'Design decisions'),
        item('clay-art', 'Art direction and taste'),
        item('clay-lore', 'Core lore'),
        item('clay-play', 'Playtesting'),
      ],
      antiSlop: [
        item('slop-one', 'One system per prompt'),
        item('slop-paste', 'Paste in the current code and any errors'),
        item('slop-plan', 'The AI explains its plan before it edits anything'),
        item('slop-git', 'Commit to Git after every working change'),
        item('slop-shader', 'Asset packs are the base, and everything goes through one cel-shader'),
        item('slop-guide', 'Keep one style guide'),
      ],
      buildOrder: [
        item('order-net', 'Networking and movement'),
        item('order-loot', 'Loot and survival'),
        item('order-district', 'District, sectors and plots'),
        item('order-arena', 'Arena instance and spectating'),
        item('order-reaping', 'Reaping and death reset'),
        item('order-load', 'Load testing'),
      ],
      note: 'The engine is still open. Godot 4 is simpler, but Unity has more proven multiplayer tooling for large player counts.',
    },
    ideas: [
      {
        id: 'idea-crews',
        text: 'Crews of 2–4 players, with AI filling empty crew slots and arena spots.',
        tags: ['multiplayer', 'ai'],
        promotedTier: null,
        createdAt: '2026-12-07',
      },
      {
        id: 'idea-night',
        text: 'Session loop of about 30–60 minutes: raid or pillage a settlement, extract on foot, upgrade the base, and defend it at night.',
        tags: ['loop'],
        promotedTier: null,
        createdAt: '2026-12-07',
      },
      {
        id: 'idea-industry',
        text: 'District industries in the sectors.',
        tags: ['economy', 'world'],
        promotedTier: null,
        createdAt: '2026-12-07',
      },
      {
        id: 'idea-victor',
        text: 'Victor rewards for a district that wins the arena.',
        tags: ['economy'],
        promotedTier: null,
        createdAt: '2026-12-07',
      },
    ],
    goals: [
      goal('goal-demo', 'Ship a demo build, not a full release.'),
      goal('goal-loop', 'Prove the core loop before considering a full release.'),
      goal('goal-engine', 'Pick the engine: Godot 4 or Unity.'),
      goal('goal-cost', 'Price dedicated servers before launch.'),
      goal('goal-ip', 'Rename Hunger Games-owned terms.'),
      goal('goal-test', 'Test a basic dedicated server with a small group first.'),
    ],
    plans: [
      item('plan-demo', 'Start with a demo build, not a full release.'),
      item('plan-full', 'Consider a full release only after the demo proves the core loop.'),
      item('plan-phases', 'Build in phases: networking and movement, then loot and survival, then district, sectors and plots, then arena instance and spectating, then Reaping and death reset, then load testing.'),
      item('plan-estimate', 'Re-estimate the timeline once the engine is picked. Multiplayer first pushes the demo well past the earlier 18-week solo estimate.'),
    ],
    timeline: {
      note: 'Going multiplayer first pushes the demo well past the earlier 18-week solo estimate. It needs a new estimate once the engine is picked.',
      items: [
        phase('phase-net', 'Networking and movement', 'Networked third-person controller.'),
        phase('phase-loot', 'Loot and survival', 'Inventory, loot, hunger and thirst.'),
        phase('phase-district', 'District, sectors and plots', 'One district with 2–3 sectors and one templated plot.'),
        phase('phase-arena', 'Arena instance and spectating', 'A separate arena instance for each match, with spectator viewing from the districts.'),
        phase('phase-reaping', 'Reaping and death reset', 'Lottery and volunteer selection, then a reset that touches only the tribute.'),
        phase('phase-load', 'Load testing', 'A basic dedicated server, tested with a small group first, then toward hundreds of players.'),
        phase('mile-demo', 'Demo release', 'A demo build, not a full release. A full release is only considered after the demo proves the core loop.', 'milestone'),
      ],
    },
    decisions,
    updatedAt: '2026-12-07T18:00:00.000Z',
  };
}
