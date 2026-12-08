function row(id, text) {
  return { id, text };
}

const URL = {
  helpFaq: 'https://kefirgames.helpshift.com/hc/en/14-rob-run/faq/1361-how-do-i-rent-a-plot-for-my-base/',
  helpSection: 'https://kefirgames.helpshift.com/hc/en/14-rob-run/section/136-districts-settlements-base/',
  steam: 'https://store.steampowered.com/app/4262460/',
  gamesWiki: 'https://thegameswiki.com/rob-run/wiki/districts-and-settlements',
  wikiPlots: 'https://robrunwiki.com/en/how-to/plots-and-settlements/',
  wikiMap: 'https://robrunwiki.com/en/map/world/',
  wikiLand: 'https://robrunwiki.org/global-map/land-and-settlements/',
  xp: 'https://xpjournal.com/rob-run-settlement/',
  info: 'https://robrun.info/en/mechanics/base/',
  baseGuide: 'https://robrun-wiki.com/en/guides/base-and-settlement/',
  wipeGuide: 'https://robrun-wiki.com/en/guides/federal-raid-wipe/',
  rrWiki: 'https://rr-wiki.com/en/guides/uchastok-i-dom-arenda-tituly-pereezd',
  clanHouse: 'https://www.robrun.fit/clans/clan-house',
  shareGuide: 'https://robrungame.org/base-and-plots/',
  mapWiki: 'https://robrunmap.wiki/guides/base-building-raiding-guide/',
  space: 'https://www.robrun.space/mechanics/base-and-plots/',
  gitlab: 'https://robrun.gitlab.io/guides/settlements-and-taxes/',
  locations: 'https://thegameswiki.com/rob-run/wiki/settlement-locations',
};

function finding(id, topic, confidence, fact, sources) {
  return { id, topic, confidence, fact, sources: sources.join('\n') };
}

export function seedHousing() {
  return {
    summary:
      "ROB RUN does not use districts, sectors, plots and several houses per plot exactly. It uses district > settlement (one hex) > plot, and one plot holds one base. Clay's structure keeps the same three layers. Its 'hex plot' is ROB RUN's settlement hex, and its 'house' is ROB RUN's plot. That is how a hex holds several houses.",
    robRunStructure:
      "ROB RUN's world map has 10 districts around Looty Bay. Each district is a cluster of numbered hex settlements (51 per district by fan wiki counts). Each settlement is a block of plots, and about 10 of them are rentable (counts conflict; see below). A player rents one plot at a For Rent sign, and a base stands on it: a Trailer first, then a Small House or Mansion in higher-level districts. A settlement must have a player owner before anyone can rent in it. The owner takes a cut of tenants' laundering and Black Market buying. There is no recurring rent. Everything is wiped every 7 days.",
    findings: [
      finding('f-layers', 'Layers: district > settlement (hex) > plot', 'secondary', "The world map is split into districts, each district is made of settlements, and each settlement contains plots that players rent to build a base. The map shows a settlement as one hexagon. Kefir's Help Center section uses the terms settlement, plot and district. The layer breakdown comes from fan wikis.", [URL.helpSection, URL.gamesWiki, URL.wikiLand, URL.xp]),
      finding('f-sectors', "No 'sectors' layer found", 'unverified', "None of the sources I read use the word 'sector' for a layer between districts and plots. ROB RUN goes straight from district to settlement. This is an absence of evidence, not a Kefir statement.", [URL.gamesWiki, URL.wikiPlots, URL.info]),
      finding('f-districts', '10 districts, 3 levels', 'secondary', "10 districts surround Looty Bay: Rustvale, Fairfield, Dustbowl, Redstone, Loneford, Cascadas, Fallrock, Rivertown, El Peso and the central Highlands. Kefir says a district's level decides which features and goods are available. One wiki maps the levels as 6 at Level 1, 3 at Level 2 and Highlands at Level 3. Another says the game files don't show which district has which level, so that split is not confirmed.", [URL.gamesWiki, URL.info, URL.baseGuide]),
      finding('f-settlements', '51 hex settlements per district', 'secondary', "Fan wikis reading the game client report 51 numbered settlement hexes per district, 510 in total. Kefir has not published this number.", [URL.wikiPlots, URL.wikiMap, URL.locations]),
      finding('f-plots', 'Plots per settlement: 10 or 31 (conflict)', 'conflicting', "Guides say a settlement has 10 plots: the owner gets one free and the other 9 are rented out. One fan wiki reading the client says the layout has 31 plot spots and the game opens only part of them. Kefir has not published a count, and a guide checked on 5 Dec 2026 still lists the plot count as unknown. Use 10 as the working number, not a fact.", [URL.xp, URL.rrWiki, URL.wikiPlots, URL.gitlab]),
      finding('f-house', 'Houses per plot: one', 'secondary', "One plot holds one base. A fence and a free Trailer appear when you rent. A Small House (Level 2 districts) or Mansion (Level 3) is placed on the same plot with the Plot Plan table, and it replaces the Trailer. I found no case of two houses on one plot.", [URL.xp, URL.baseGuide, URL.info]),
      finding('f-tenants', 'Several players in one plot: no', 'secondary', "A plot belongs to one player. There is no co-ownership and no permission system for friends. Party members (up to 3) can enter the owner's house while grouped. Friends who want to live together rent neighbouring plots in the same settlement. Several different players do share a settlement, up to its plot count. Kefir has not documented any sharing, so this is inferred from the lack of a feature.", [URL.mapWiki, URL.clanHouse, URL.shareGuide, URL.space]),
      finding('f-rent', 'Renting: sign, title, no recurring rent', 'official', "Official: you can only set up a base in a settlement that has an owner. You find a vacant plot and pay rent at the sign next to it. Plots in Level 2 and 3 districts need special Black Market documents. Since 4 Nov 2026 Tier 1 rentals cost documents instead of cash. Guides add that a Land Plot Title of the district's level is consumed on renting and there is no weekly rent. Kefir publishes no rent schedule.", [URL.helpFaq, URL.xp, URL.wikiLand]),
      finding('f-prices', 'Title prices (stale game-file data)', 'conflicting', "Game-file data for Land Plot Titles: Level 1 $50,000 to unlock plus $100,000 to buy; Level 2 $200,000 plus $800,000; Level 3 $1,000,000 plus $2,000,000. Settlement Titles are higher. Kefir raised title prices on 5 Nov and Tier 1 moved to documents on 4 Nov, so treat all of these as a guide. Kefir has not published prices.", [URL.xp, URL.baseGuide, URL.gitlab]),
      finding('f-owner', 'Settlement owner: tax, free plot, no seizure', 'official', "Official: a settlement owner receives a cut of what tenants spend and launder, collected in person. Guides add that the owner lives in the settlement for free, that nobody can seize it before the wipe, and that one player can own at most 5 settlements. The level 1 cut is 5% of laundering by game data; Kefir gave no rate.", [URL.helpSection, URL.xp, URL.info, URL.space]),
      finding('f-upgrades', 'Upgrades: Trailer > Small House > Mansion', 'secondary', "The house tier is gated by the district level. A Small House needs a plot in a Level 2 district, and the Mansion needs Level 3. Game data: Trailer base defense 5, 9 fuse slots, $5M dirty cash limit; Small House defense 15, 27 fuse slots, $50M limit. Small House costs $200,000 to unlock plus $600,000. The Mansion's price and defense are not confirmed by any reliable source.", [URL.xp, URL.baseGuide]),
      finding('f-storage', 'Storage and workbench counts', 'unverified', "Kefir says a base holds loot and vehicles and has workbenches and safes. One guide lists the Trailer at 1 workbench and 2 storage and the Small House at 2 and 7, but the same guide says those counts are not confirmed by a reliable source.", [URL.steam, URL.baseGuide]),
      finding('f-claim', 'Claiming, moving and expanding', 'official', "Official: you cannot claim land in an unowned settlement. You can move your whole base, with its contents, at any time. Renting another plot moves the base and frees the old plot, and moving is blocked during a raid lock. I found no way to enlarge a plot. You grow by moving to a higher-level district, or by buying a whole settlement. A plot can be taken from you only by an extremely rare loot-only Eviction Right.", [URL.helpFaq, URL.info, URL.xp, URL.shareGuide]),
      finding('f-wipe', 'Everything resets every 7 days', 'official', "Official: plots, bases, weapons and cash are wiped every 7 days on each server's own clock, and an owned settlement is lost with them. The Steam page says the same: in one week you rise, and then you start over.", [URL.steam, URL.wipeGuide, URL.xp]),
      finding('f-pvp', 'Settlements are PvP, with no police', 'secondary', "There is no police inside settlements. You can do anything there, but death costs your gear and bag. Each base can be raided on its own, with Decoders against its Security System and Fuses.", [URL.wikiPlots, URL.info, URL.space]),
    ],
    notInRobRun: [
      row('n-sector', "A 'sector' layer between districts and plots."),
      row('n-multi-house', 'More than one house on a single plot.'),
      row('n-multi-tenant', 'Two or more tenants or co-owners of one plot.'),
      row('n-recurring', 'A recurring rent period. The title is a one-time payment, and the 7-day wipe ends the lease.'),
      row('n-owner-price', 'Owner-set rent prices. I found no evidence owners choose rents (unverified).'),
      row('n-expand', 'Enlarging a plot in place.'),
    ],
    clayDistricts: [
      { id: 'd-1', name: 'District 1 (outer)', tier: 'Tier 1', note: 'Proposal. A starter district. Name to be decided.' },
      { id: 'd-2', name: 'District 2 (outer)', tier: 'Tier 1', note: 'Proposal. A starter district. Name to be decided.' },
      { id: 'd-3', name: 'District 3 (outer)', tier: 'Tier 1', note: 'Proposal. A starter district. Name to be decided.' },
      { id: 'd-4', name: 'District 4 (middle)', tier: 'Tier 2', note: 'Proposal. Unlocks better goods and the Small House.' },
      { id: 'd-5', name: 'District 5 (core)', tier: 'Tier 3', note: 'Proposal. The most contested district, like ROB RUN\'s Highlands.' },
    ],
    clayRules: [
      { id: 'r-layers', label: 'Layers', basis: 'mapped', text: 'Server > 5 districts > hex plots > houses. A hex plot matches a ROB RUN settlement, and a house matches a ROB RUN plot.' },
      { id: 'r-tiers', label: 'District tiers', basis: 'mapped', text: "A district's tier decides which goods and features its residents get, as in ROB RUN. Proposal: 3 districts at Tier 1, 1 at Tier 2 and 1 at Tier 3. This copies ROB RUN's ring, scaled from 10 districts down to 5." },
      { id: 'r-hexes', label: 'Hex plots per district', basis: 'proposal', text: 'About 7 hex plots per district, so 35 across the server. ROB RUN has 51 per district. This is a placeholder to tune once the demo has a map.' },
      { id: 'r-houses', label: 'Houses per hex plot', basis: 'proposal', text: 'Up to 10 house lots per hex plot, from the working number for ROB RUN. That gives about 350 houses across the server, which fits hundreds of players. The hex layout can reserve more spots than are open, as ROB RUN seems to.' },
      { id: 'r-tenancy', label: 'Tenancy', basis: 'mapped', text: 'One household per house. Several players share a hex plot in different houses. Friends rent neighbouring houses. A party can enter its leader\'s house, as in ROB RUN. No co-ownership in the demo.' },
      { id: 'r-landlord', label: 'Hex owner', basis: 'proposal', text: 'ROB RUN needs a player to own a settlement before anyone can rent, and fresh servers start with none. Proposal: every hex starts owned by the server, so renting works from minute one. Players can buy a hex later, which is a post-demo feature, with a cap of 5 hexes per player.' },
      { id: 'r-rent', label: 'Rental', basis: 'proposal', text: 'A one-time deed bought with in-game money, matched to the district tier. No recurring rent, because the weekly wipe already ends every lease. No real-money purchase. Price numbers are to be decided in playtests, not copied from ROB RUN.' },
      { id: 'r-upgrades', label: 'House upgrades', basis: 'proposal', text: 'Three house tiers, like ROB RUN: Trailer, Small House, Mansion. Names are placeholders. Each tier is gated by district tier, and the house is swapped on the same lot. Tier 1 starts everyone with a free starter house.' },
      { id: 'r-storage', label: 'Storage', basis: 'proposal', text: "Storage and workbench slots grow with house tier. Counts are to be decided. Skip garages and key lockers, because Clay's game has no vehicles." },
      { id: 'r-claim', label: 'Claiming and moving', basis: 'mapped', text: 'You rent a free house lot at its sign. You can move your base and its contents to another free lot at any time, except while under raid. Nobody can take a lot from you. Taking a lot by force is cut for the demo.' },
      { id: 'r-wipe', label: 'Wipe', basis: 'mapped', text: 'Houses, deeds and hex ownership reset with the weekly server wipe, as in the existing wipe schedule.' },
    ],
    openQuestions: [
      row('q-sector', "Does 'sector' in the earlier plan (District, sectors and plots) mean a hex plot, or a bigger area between districts and hexes?"),
      row('q-names', 'What are the 5 district names, and does each get its own look and theme?'),
      row('q-counts', 'How many hex plots per district and houses per hex plot for the demo, and what do we do about the 10-versus-31 plot-count conflict in ROB RUN?'),
      row('q-landlord', 'Is a player-owned hex (landlord with taxes) in the demo, or only server-owned hexes?'),
      row('q-pvp', 'Are housing areas PvP and raidable like ROB RUN, or safe zones?'),
      row('q-arena', "How does the district a player lives in connect to the Hunger Games tribute draw and the district's wealth?"),
      row('q-share', 'Do friends and clans get shared access to a house, which ROB RUN does not have?'),
      row('q-verify', 'The plot count, tax rate and storage counts are unverified in ROB RUN. Do we verify them by playing, or tune our own?'),
    ],
    source: 'https://kefirgames.helpshift.com/hc/en/14-rob-run/faq/1361-how-do-i-rent-a-plot-for-my-base/',
    sourceChecked: '2026-12-07',
  };
}
