const U = {
  pyramid: 'https://store.steampowered.com/news/app/4262460/view/1847920302231404',
  faq: 'https://store.steampowered.com/news/app/4262460/view/1845383656385404',
  helpClan: 'https://kefirgames.helpshift.com/hc/en/14-rob-run/faq/1345-how-do-i-join-or-create-a-clan/',
  helpOwner: 'https://kefirgames.helpshift.com/hc/en/14-rob-run/faq/1362-how-do-i-become-a-settlement-owner-and-earn-income/',
  helpWipe: 'https://kefirgames.helpshift.com/hc/en/14-rob-run/faq/1346-what-is-the-federal-raid-wipe/',
  helpRaid: 'https://kefirgames.helpshift.com/hc/en/14-rob-run/faq/1364-how-do-i-raid-other-players-bases/',
  helpProtect: 'https://kefirgames.helpshift.com/hc/en/14-rob-run/faq/1363-how-do-i-protect-my-base-from-raids/',
  helpRent: 'https://kefirgames.helpshift.com/hc/en/14-rob-run/faq/1361-how-do-i-rent-a-plot-for-my-base/',
  helpMoney: 'https://kefirgames.helpshift.com/hc/en/14-rob-run/faq/1354-how-do-i-make-money/?l=en',
  steam: 'https://store.steampowered.com/app/4262460/',
  rrWiki: 'https://rr-wiki.com/en/guides/klanovye-voyny-biznesy-rayony-raspisanie',
  cityEvents: 'https://robrun.city/events',
  infoFaq: 'https://robrun.info/en/faq/',
  unofficial: 'https://unofficialrobrun.com/clans/guide',
  gitlabTaxes: 'https://robrun.gitlab.io/guides/settlements-and-taxes/',
  neuralOwner: 'https://neuralboost.gg/blog/rob-run-settlement-guide-buy-own-collect-rent',
  timesaver: 'https://timesaver.gg/blog/rob-run-base-raid-guide',
};

function finding(id, topic, confidence, fact, sources) {
  return { id, topic, confidence, fact, sources: sources.join('\n') };
}

function item(id, text) {
  return { id, text };
}

function adapt(id, topic, proposal, reason) {
  return { id, topic, proposal, reason };
}

export function seedRobrunConflict() {
  return {
    summary: 'ROB RUN splits conflict into two layers. A player can buy a settlement, collect a cut from tenants, and — in Kefir’s words — no one can seize that settlement before the weekly Federal Raid (wipe). District control is separate and requires a clan: the controlling clan takes a cut of settlement-owner taxes and a laundering-speed boost. Clans also fight over city businesses. Kefir has not published how a district conflict is started or won, or any cooldown, reputation gate, or tax rate. Fan guides describe a “Sit-down” claim window and a timed flag fight; those details are tagged as fan wiki / guide. Read 7 December 2026.',
    howToRead: 'Official means the wording was read on Kefir’s Help Center or a Steam announcement. Fan wiki / guide means a third-party guide or wiki, including claims from game files. Conflicting means sources disagree. Unverified means no reliable source. Proposals for Black Draw are in the Capital assault adapt notes and are not decisions.',
    findings: [
      finding(
        'f-two-layers',
        'Settlement ownership and district control are different systems',
        'official',
        'Kefir’s Power Pyramid post (28 Oct 2026) treats these as separate tiers. A Settlement Owner buys an entire settlement and rents plots to other players. District control is the next tier and “you’ll need a clan.” The Help Center also splits them: settlement owners “receive a cut of the money your tenants spend and launder,” while “Members fight together for control by taking over desert districts and city businesses,” and “Settlement owners and clans that control territories also collect taxes.”',
        [U.pyramid, U.helpOwner, U.helpClan, U.helpMoney],
      ),
      finding(
        'f-no-seize',
        'An owned settlement cannot be seized before the wipe — this earlier finding holds',
        'official',
        'The Power Pyramid post says, verbatim: “Best of all, no one can seize your settlement before the wipe.” Cross-checked on 7 Dec 2026 against that Steam announcement. This is a rule about the settlement title, not about the bases inside it. Bases can still be raided (see raid findings). Kefir has not described any mid-cycle PvP takeover of an owned settlement.',
        [U.pyramid, U.helpOwner, U.gitlabTaxes],
      ),
      finding(
        'f-wipe-title',
        'Whether settlement or district control survives the Federal Raid is not stated',
        'unverified',
        'The Help Center wipe article says that every seven days “all plots, bases, weapons, and cash are wiped and converted into jail time and authority,” and that “Each wipe levels the playing field for a brand-new power struggle.” The Power Pyramid post ends by asking “who will hold the title of Shadow Governor when the wipe hits?” Kefir does not say, in so many words, that settlement titles or district control are wiped. Fan guides infer that owner protection and the pyramid end at the wipe because plots are wiped. Treat survival of titles across the wipe as unverified until Kefir says so.',
        [U.helpWipe, U.pyramid, U.gitlabTaxes, U.neuralOwner],
      ),
      finding(
        'f-settlement-transfer',
        'How settlement control transfers',
        'official',
        'You become a settlement owner by buying a settlement with rentable plots (Help Center). The Power Pyramid says you can “buy not just a single plot, but an entire settlement and rent plots out to other players.” Combined with “no one can seize your settlement before the wipe,” mid-cycle transfer of an already-owned settlement is not a conflict action: you buy one that is available. The Help Center does not describe a bidding war or a forced sale.',
        [U.helpOwner, U.pyramid, U.helpRent],
      ),
      finding(
        'f-settlement-perks',
        'Buffs and cuts for a settlement owner',
        'official',
        'Power Pyramid (28 Oct 2026): owners “collect taxes on laundered money and Black Market purchases made by all settlement residents” and get “free base placement on your own turf.” The Help Center (newer wording) says “you’ll receive a cut of the money your tenants spend and launder” and “You have to collect your cut in person.” Kefir has not published a tax rate, a pickup location, or how often the cut accrues. The wording of what is taxed has shifted between Kefir posts (an earlier Global Map post used broader “financial transactions” language); go by the Help Center plus the 28 Oct post, and do not invent a percentage.',
        [U.pyramid, U.helpOwner, U.neuralOwner],
      ),
      finding(
        'f-district-clan',
        'District control can only be held by a clan',
        'official',
        'Power Pyramid: “The next tier is taking control of an entire district — but this time, you’ll need a clan.” The Help Center: open the Clan tab; founding a clan “requires laundered funds in your bank account”; “Members fight together for control by taking over desert districts and city businesses.” Kefir has not published the founding cost. A Steam FAQ (2 Oct 2026) says you can switch clans during a server wipe cycle.',
        [U.pyramid, U.helpClan, U.faq],
      ),
      finding(
        'f-district-perks',
        'Buffs for the clan that controls a district, and for the Shadow Governor',
        'official',
        'Power Pyramid: the clan controlling a district “collects a cut of all taxes paid to settlement owners on its turf and receives a boost to money laundering speed. The higher the district’s level, the bigger the boost.” The Shadow Governor is “the leader of the clan controlling the central Highlands district.” “There can only ever be one Shadow Governor in the entire game world.” That clan “secures prime money laundering rates and taxes every other clan on the map.” Kefir has not published the cut percentages, the laundering-speed numbers, or the Governor’s tax rate.',
        [U.pyramid],
      ),
      finding(
        'f-no-rep',
        'No official reputation or scoring threshold for control',
        'official',
        'Searched official Help Center articles and the Power Pyramid and FAQ Steam posts. No reputation, authority, or score threshold is stated as a requirement to buy a settlement or to take a district. Founding a clan requires “laundered funds,” with no official amount. Authority and jail time appear in the wipe article as what plots, bases, weapons and cash are converted into; nothing official ties that conversion to a control gate. Fan guides describe a flag-capture score of 1,200 points during a conflict and clan-account minimums to file a claim — those are battle or claim costs, not a reputation system, and they are not official.',
        [U.pyramid, U.helpClan, U.helpOwner, U.helpWipe, U.faq, U.rrWiki],
      ),
      finding(
        'f-conflict-schedule',
        'How district and business conflicts are scheduled and won (not in official docs)',
        'secondary',
        'Kefir has not published a conflict schedule, a battle length, or win conditions. Fan guides (rr-wiki, RobRun City, and others), some citing game data, describe this: a clan files a claim in a “Sit-down” window; an uncontested claim wins without a fight; a contested fight is 30 minutes (7 min preparation, 15 min battle, 8 min wrap-up). Attackers win by eliminating all defenders or holding a flag (1,200 capture points); defenders win by lasting the timer or eliminating the attackers. District claims in Europe are described as once a day, 07:00–16:00 UTC, with battles at 18:00, 18:30, 19:00 or 19:30 UTC; the current owner picks the slot, otherwise the earliest. City businesses are described as six Sit-downs a day. rr-wiki says “The game data has no bidding between clans and no cooldown between conflicts,” meaning rivals can claim again at the next window. None of this is on the Help Center or in the Steam posts read for this note. Numbers and times can change; check the in-game timer.',
        [U.rrWiki, U.cityEvents, U.unofficial],
      ),
      finding(
        'f-adjacent',
        'Claiming a neighboring district',
        'secondary',
        'rr-wiki, citing game data, says a clan that already controls a district may claim neighboring districts, a clan can claim only one district at a time, and control of a district is established at the Hangar. unofficialrobrun.com says the same adjacency rule and that officers or above file the claim. Kefir has not published this. Treat adjacency and “one district claim at a time” as fan-guide rules until confirmed in-game or by Kefir.',
        [U.rrWiki, U.unofficial],
      ),
      finding(
        'f-fan-rates',
        'Fan-reported district tax rates and claim minimums',
        'secondary',
        'rr-wiki, citing game data, lists district conflicts as 12 vs 12, with minimum claims of $200,000 (level I), $300,000 (level II) and $500,000 (Highlands, level III), and “control tax” of 8%, 12% and 16%, plus fence bonuses of +10% / +20% / +30%. Business claims are listed at $50,000, $100,000 or $200,000 depending on class. Kefir has not published these figures. Earlier housing research already treated some title-price dumps as conflicting or stale. Do not treat the percentages or dollar amounts as official.',
        [U.rrWiki],
      ),
      finding(
        'f-raid-access',
        'Base raids give temporary access; the owner can lock raiders out',
        'official',
        'Help Center raid FAQ: “Use a decoder on a rival player’s Security System to gain temporary access to their building. Act fast: the owners can repair the system and lock you out.” Protect FAQ: “Install fuses in your Security System: attackers will have to spend far more time and resources trying to hack it. Defense modules will alert your allies to an ongoing attack.” Steam FAQ (2 Oct 2026), on offline raid protection: “Your primary defense is investing in base fortification.” It does not describe an offline-protection window or a timed shield. The same post says wiping a base off the map “requires an extremely rare, loot-only item,” which “keeps total base wipes from being spammed or abused.” That item would seize the property’s contents; it is not described as seizing the settlement title.',
        [U.helpRaid, U.helpProtect, U.faq],
      ),
      finding(
        'f-raid-lock',
        'Raid-lock duration, blocked actions, and moving a base',
        'secondary',
        'Kefir’s Help Center says access is temporary and that the owner can repair and lock raiders out, but it does not give a duration, and the official rent FAQ does not mention a raid lock. robrun.info’s FAQ says: “You can’t move while a raid lock is active on your base,” and “While a raid lock is active, some actions at the base are blocked.” timesaver.gg reports that one wiki lists a 7-minute raid block, and calls that a single source. Do not treat 7 minutes as confirmed. A December 1 patch added a red fuse with enhanced protection (low drop chance); Kefir’s notes for that patch were not found to mention a change to raid-lock length.',
        [U.helpRaid, U.helpRent, U.infoFaq, U.timesaver],
      ),
    ],
    notInRobRun: [
      item('missing-seize-cycle', 'No official mid-cycle way to seize another player’s settlement title. Kefir’s rule is that no one can seize it before the wipe.'),
      item('missing-official-cooldown', 'No official cooldown or protection window between district assaults. Fan guides say game data has no cooldown between conflicts; the next Sit-down is the next chance.'),
      item('missing-official-fight', 'No official description of how a district fight is started, timed, or scored. Flag points, team sizes and Sit-down hours come only from fan guides.'),
      item('missing-rep-gate', 'No official reputation, authority, or score threshold for buying a settlement or holding a district.'),
      item('missing-rates', 'No official tax rate, laundering-boost number, claim cost, or Governor tax rate.'),
    ],
    capitalAssault: {
      recorded: 'Black Draw records “capital assault” as a named feature, but not as a worked-out mechanic. In the live portal it appears in the concept (“Raid, pillage and capital-assault loops sit outside the arena”), in Would Love to Have as “Raid, pillage and capital-assault loops outside the arena,” and in Absolute Dream as “Expanded capital systems.” Scope P1 includes “Raids and sponsor drops”; Scope P2 is “The capital assault, district industries, Victor rewards and more arenas.” The session loop is “Raid or pillage a settlement, extract on foot, upgrade the base, and defend it at night,” which does not mention capital assault. An open question, still unresolved, asks: “Are raids and the capital assault player-vs-player, or AI only?” Clans are in the cut list for now. The same wording is in Master Design Sheet v4 (15 Dec-7 questions and scope) and in PROJECT-HUB.md (feature tiers and the P8 raid/pillage roadmap line; capital assault is not given its own phase). No document defines what the “capital” is, how an assault starts, how control transfers, what a cooldown or protection window would be, or what the winner gets. The IP note says to rename Hunger Games-owned terms such as Capitol, so “capital assault” should not be read as a copy of that franchise’s Capitol.',
      verdict: 'Named in the concept, the Would Love tier, P2 scope, and an open PvP-versus-AI question, but the rules are not recorded. The adapt notes below are proposals for that thin concept, not decisions and not a reconstruction of a missing design.',
    },
    adaptNotes: [
      adapt(
        'ad-title-safe',
        'Do not let a holding or hex title be seized mid-wipe',
        'Proposal: keep a player’s holding (and the hex grant) safe from mid-wipe seizure, matching ROB RUN’s official “no one can seize your settlement before the wipe.” Capital assault, if built, should target a district seat or other shared objective, not another player’s house.',
        'This is the one official control rule that is clear. Seizing someone’s home mid-cycle is something ROB RUN explicitly does not do for settlements. Black Draw already treats houses as one household per holding.',
      ),
      adapt(
        'ad-no-clan',
        'Hold a district seat without a formal clan in the demo',
        'Proposal: because clans are cut for now, let a crew of 2–4 (with AI fill) or a temporary district alliance hold a seat. Add a clan system later if Clay wants a closer ROB RUN match. ROB RUN officially requires a clan for district control.',
        'The portal and design sheet v4 list clans in “Cut for now.” A demo still needs a holder if capital assault is ever built.',
      ),
      adapt(
        'ad-window',
        'Scheduled assaults, not instant takeovers',
        'Proposal: if capital assault is PvP, use a scheduled claim window rather than an anytime attack. A reasonable range for Black Draw’s weekly wipe and 10–12 hour weeks is one window a day, or about three windows per wipe. If the open question is answered as AI-only, use a scripted assault on a timer instead. ROB RUN’s official docs do not give a schedule; fan guides describe a daily district Sit-down and no extra cooldown in game data.',
        'Stops chain-takeovers. Still an open question whether the fight is PvP or AI.',
      ),
      adapt(
        'ad-protect',
        'A short protection window after a capture or a successful defense',
        'Proposal: 12–24 hours of protection after a team takes or holds the seat, so a part-time group is not immediately re-assaulted. ROB RUN has no official post-victory cooldown; fan guides say there is no cooldown, only the next Sit-down. This would be a deliberate change, not a copy.',
        'Fits Clay’s locked 10–12 hours a week better than an always-open fight.',
      ),
      adapt(
        'ad-transfer',
        'How control transfers',
        'Proposal: a 10–15 minute fight at a single objective (a flag or seat). Attackers win by holding it or by clearing defenders; defenders win by lasting the timer. Do not treat ROB RUN’s fan-reported 1,200 flag points or 7/15/8-minute split as official. Tune times in playtests.',
        'Gives a readable transfer rule where ROB RUN’s official posts are silent.',
      ),
      adapt(
        'ad-cut',
        'What the holder gets',
        'Proposal: the group that holds a district seat gets a modest cut of that district’s eligible economy, in the 5–10% range, plus a small crafting or processing-speed buff. ROB RUN published no rate; official perks are a cut of settlement-owner taxes and a laundering-speed boost that scales with district level. Player-owned hex taxes are already out of the Black Draw demo, so this cut should not depend on a landlord tax. Skip a map-wide “Shadow Governor” tax for the demo; that sits closer to the dream-tier “expanded capital systems.”',
        'Keeps a reason to fight for the seat without inventing ROB RUN’s unpublished numbers or adding a whole pyramid.',
      ),
      adapt(
        'ad-no-rep',
        'No reputation gate',
        'Proposal: do not add a reputation or score threshold to start or hold a capital assault. No official ROB RUN threshold was found.',
        'Avoids a system Kefir did not document and that Black Draw has not designed.',
      ),
      adapt(
        'ad-raid-lock',
        'House raid locks, separate from capital assault',
        'Proposal: keep house raids as temporary access that the owner can end by repairing, as in Kefir’s Help Center. A starting range for a raid lock is 5–15 minutes, during which moving that holding is blocked. The 7-minute figure in one fan wiki is unverified. This is the session-loop raid, not the capital-assault seat fight.',
        'Adapts the official temporary-access rule and the fan-reported move lock, with a clear duration because official docs give none.',
      ),
    ],
    openQuestions: [
      item('cq-pvp', 'The existing open question still stands: are raids and the capital assault player-vs-player, or AI only?'),
      item('cq-capital', 'What is the “capital” in capital assault — a district seat, a shared objective, or something else? It is not recorded.'),
      item('cq-wipe', 'Kefir has not said whether settlement titles and district control reset at the Federal Raid. Black Draw already uses a weekly wipe; should a district seat reset with it?'),
      item('cq-window', 'If PvP, how often should a claim window open inside the 7-day wipe?'),
    ],
    source: 'Kefir Help Center and Steam announcements, cross-checked with fan guides on 7 Dec 2026.',
    sourceChecked: '2026-12-07',
  };
}
