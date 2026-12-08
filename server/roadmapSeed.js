// Roadmap, weekly plan and AI-in-engine research. Prices and facts were read on 2026-12-07.
const ROADMAP = {
 "summary": "Ten phases take Black Draw (working title, subject to change) from a live design hub to a locked, playable demo build in 40 part-time weeks (Dec 14, 2026 to Sep 19, 2027), driven by an AI agent inside Unity 6.3 LTS with Fish-Net. Clay does design, art taste and playtesting; the agent writes the code. Pace is locked at 10 to 12 hours a week.",
 "engineVerdict": "Stay on Unity 6.3 LTS with Fish-Net. Unity gives free first-party agent tooling and Fish-Net has no player cap, while Godot's built-in networking showed mass disconnects at 80 to 100 clients in a published test. Nothing found is a compelling reason to switch, but Phase 1 ends with a 50-bot canary that can overturn this.",
 "firstPhaseId": "p0",
 "firstPhaseFocus": "Get the AI agent driving a real Unity 6.3 LTS project with Fish-Net and prove two players can see each other move on a headless server, before any art or game design.",
 "startDate": "2026-12-14",
 "demoLockDate": "2027-09-19",
 "pacing": "Locked at 10 to 12 hours a week. The 40-week schedule, Dec 14, 2026 to Sep 19, 2027, stands.",
 "phases": [
  {
   "id": "p0",
   "name": "Toolchain and first multiplayer cube",
   "weeks": "W1–2",
   "startWeek": 1,
   "endWeek": 2,
   "start": "2026-12-14",
   "end": "2026-12-27",
   "status": "not_started",
   "goal": "Get an AI agent driving a real Unity 6.3 LTS project with Fish-Net, and prove two players can see each other move, before any art or game design.",
   "deliverables": [
    {
     "id": "p0d1",
     "text": "Unity 6.3 LTS project (URP, 3D) in a private Git repo, committed after every working change"
    },
    {
     "id": "p0d2",
     "text": "Agent IDE connected to the Unity Editor through Unity's CLI/MCP server (fallback: CoplayDev MCP for Unity)"
    },
    {
     "id": "p0d3",
     "text": "Fish-Net installed; host plus one client working in the Editor"
    },
    {
     "id": "p0d4",
     "text": "A headless Linux dedicated-server build that starts and accepts a client"
    },
    {
     "id": "p0d5",
     "text": "One-page AI playbook (anti-slop rules from the hub) and a one-page style-guide stub"
    }
   ],
   "exit": [
    {
     "id": "p0x1",
     "text": "Clay types 'add a cube I can move with WASD' and watches it happen in Play mode"
    },
    {
     "id": "p0x2",
     "text": "Two Editor instances see each other's cube move"
    },
    {
     "id": "p0x3",
     "text": "The server build runs headless and a client connects to it"
    },
    {
     "id": "p0x4",
     "text": "Everything is in Git, and a broken change can be rolled back"
    }
   ],
   "tools": [
    {
     "id": "p0t1",
     "text": "Unity 6.3 LTS Personal"
    },
    {
     "id": "p0t2",
     "text": "Unity CLI + MCP server"
    },
    {
     "id": "p0t3",
     "text": "Agent IDE (cursor.com)"
    },
    {
     "id": "p0t4",
     "text": "Fish-Net (free)"
    },
    {
     "id": "p0t5",
     "text": "Git"
    }
   ],
   "spend": {
    "ai": 30,
    "assets": 0,
    "freelance": 0,
    "steamMarketing": 0,
    "hostingTests": 0,
    "total": 30
   },
   "spendNote": "Agent subscription only; engine, MCP and Fish-Net core are free."
  },
  {
   "id": "p1",
   "name": "Networking and character controller",
   "weeks": "W3–7",
   "startWeek": 3,
   "endWeek": 7,
   "start": "2026-12-28",
   "end": "2027-01-31",
   "status": "not_started",
   "goal": "A server-authoritative third-person controller that stays smooth for 50 headless bots, with a written go/no-go on the engine.",
   "deliverables": [
    {
     "id": "p1d1",
     "text": "Server-authoritative third-person movement with client prediction (capsule placeholder, camera, jump, sprint)"
    },
    {
     "id": "p1d2",
     "text": "Join/leave, spawn/despawn and an account ID"
    },
    {
     "id": "p1d3",
     "text": "Area-of-interest so players only receive nearby players"
    },
    {
     "id": "p1d4",
     "text": "Fish-Net Pro for Level of Detail and lag compensation (one-time $60 on GitHub)"
    },
    {
     "id": "p1d5",
     "text": "Headless bot client that logs in and walks around"
    },
    {
     "id": "p1d6",
     "text": "Metrics sheet: server CPU, bandwidth and tick time at 10, 25 and 50 bots"
    },
    {
     "id": "p1d7",
     "text": "Netcode consultant review of the networking code ($300, portal Phase 1)"
    }
   ],
   "exit": [
    {
     "id": "p1x1",
     "text": "Netcode canary: 50 bots plus 2 humans for 20 minutes on a small cloud server with no mass disconnects"
    },
    {
     "id": "p1x2",
     "text": "Metrics and the go/no-go on Unity + Fish-Net are written in the hub"
    },
    {
     "id": "p1x3",
     "text": "If the canary fails: stop and run a 1-week spike on the written fallback (Godot with a custom transport) before building more"
    }
   ],
   "tools": [
    {
     "id": "p1t1",
     "text": "Agent + Unity MCP"
    },
    {
     "id": "p1t2",
     "text": "Fish-Net Pro"
    },
    {
     "id": "p1t3",
     "text": "PlayFlow Free (1 small server, 1-hour sessions)"
    },
    {
     "id": "p1t4",
     "text": "Human consultant for review only"
    }
   ],
   "spend": {
    "ai": 70,
    "assets": 60,
    "freelance": 300,
    "steamMarketing": 0,
    "hostingTests": 0,
    "total": 430
   },
   "spendNote": "Fish-Net Pro $60 sits in the asset line. Consultant is the portal's $300 'prototype' review."
  },
  {
   "id": "p2",
   "name": "Art pipeline and cel-shader look",
   "weeks": "W8–11",
   "startWeek": 8,
   "endWeek": 11,
   "start": "2027-02-01",
   "end": "2027-02-28",
   "status": "not_started",
   "goal": "One repeatable way to turn an idea or an asset pack into something that looks like the dark Sly Cooper world, with Clay signing off the look.",
   "deliverables": [
    {
     "id": "p2d1",
     "text": "Style guide v1: references, palette, outline weight, lighting and fog"
    },
    {
     "id": "p2d2",
     "text": "Unity Toon Shader (UTS3) installed on URP; every material goes through it"
    },
    {
     "id": "p2d3",
     "text": "Test street built from a base asset pack"
    },
    {
     "id": "p2d4",
     "text": "AI asset pipeline run end to end: prompt, Meshy or Tripo model, remesh, rig, Mixamo clips, Unity import"
    },
    {
     "id": "p2d5",
     "text": "One animated placeholder character (idle, walk, run, shoot)"
    },
    {
     "id": "p2d6",
     "text": "Import checklist: any asset in under 30 minutes"
    }
   ],
   "exit": [
    {
     "id": "p2x1",
     "text": "Clay says 'yes, that is the look' to 5 screenshots from the test street"
    },
    {
     "id": "p2x2",
     "text": "Every visible asset uses the same toon shader and outline"
    },
    {
     "id": "p2x3",
     "text": "A new AI-made prop gets from prompt to in-game in one sitting"
    }
   ],
   "tools": [
    {
     "id": "p2t1",
     "text": "Unity Toon Shader (free)"
    },
    {
     "id": "p2t2",
     "text": "Meshy Pro or Tripo Pro"
    },
    {
     "id": "p2t3",
     "text": "Mixamo (free)"
    },
    {
     "id": "p2t4",
     "text": "Asset packs"
    },
    {
     "id": "p2t5",
     "text": "Shader Graph through the agent"
    }
   ],
   "spend": {
    "ai": 55,
    "assets": 190,
    "freelance": 300,
    "steamMarketing": 0,
    "hostingTests": 0,
    "total": 545
   },
   "spendNote": "The $300 shader artist is kept. The AI is pushed as far as possible first; the artist comes in afterward only for polish. UTS3 stays the base shader."
  },
  {
   "id": "p3",
   "name": "Loot and survival core",
   "weeks": "W12–14",
   "startWeek": 12,
   "endWeek": 14,
   "start": "2027-03-01",
   "end": "2027-03-21",
   "status": "not_started",
   "goal": "Moment-to-moment play: loot, hunger and thirst, injuries and gun fights, with no gore and bodies that despawn.",
   "deliverables": [
    {
     "id": "p3d1",
     "text": "Server-authoritative inventory and item data"
    },
    {
     "id": "p3d2",
     "text": "Loot containers and loot tables by tier"
    },
    {
     "id": "p3d3",
     "text": "Hunger, thirst and injuries"
    },
    {
     "id": "p3d4",
     "text": "Hit-scan weapons with lag compensation"
    },
    {
     "id": "p3d5",
     "text": "Hit reactions without gore; bodies despawn on a timer"
    },
    {
     "id": "p3d6",
     "text": "Basic HUD and inventory UI"
    }
   ],
   "exit": [
    {
     "id": "p3x1",
     "text": "10 players can loot, fight, die and respawn in one session"
    },
    {
     "id": "p3x2",
     "text": "Inventory cannot be duplicated by lag or reconnecting"
    },
    {
     "id": "p3x3",
     "text": "Bodies despawn and no gore effects exist in the build"
    }
   ],
   "tools": [
    {
     "id": "p3t1",
     "text": "Agent + Unity MCP"
    },
    {
     "id": "p3t2",
     "text": "Fish-Net Pro lag compensation"
    },
    {
     "id": "p3t3",
     "text": "UI and icon packs"
    },
    {
     "id": "p3t4",
     "text": "Meshy (props)"
    }
   ],
   "spend": {
    "ai": 40,
    "assets": 100,
    "freelance": 0,
    "steamMarketing": 0,
    "hostingTests": 0,
    "total": 140
   },
   "spendNote": "UI, icon and weapon packs."
  },
  {
   "id": "p4",
   "name": "Districts and hex-plot housing",
   "weeks": "W15–19",
   "startWeek": 15,
   "endWeek": 19,
   "start": "2027-03-22",
   "end": "2027-04-25",
   "status": "not_started",
   "goal": "ROB RUN's layout in Unity: 5 districts built from one template, hex plots inside each district, several houses per plot that players rent, and all of it saved.",
   "deliverables": [
    {
     "id": "p4d1",
     "text": "Data model: district > hex plot > house (ROB RUN has no sector layer; counts come from the hub's District & Housing section)"
    },
    {
     "id": "p4d2",
     "text": "One district built as a template, then cloned to a second district in under a day"
    },
    {
     "id": "p4d3",
     "text": "Hex plot grid with several houses per plot; different players can rent houses in the same plot"
    },
    {
     "id": "p4d4",
     "text": "Claim at a sign, rent timer, storage and workbench slots, move base (not during a raid)"
    },
    {
     "id": "p4d5",
     "text": "District streaming in additive scenes"
    },
    {
     "id": "p4d6",
     "text": "Database persistence for houses and inventories (survives a server restart)"
    },
    {
     "id": "p4d7",
     "text": "Hero character and key art sheet ($250 freelancer)"
    }
   ],
   "exit": [
    {
     "id": "p4x1",
     "text": "Two crews rent houses in the same hex plot"
    },
    {
     "id": "p4x2",
     "text": "Restart the server and every house, rent timer and inventory comes back"
    },
    {
     "id": "p4x3",
     "text": "District 2 exists from the template in under a day"
    },
    {
     "id": "p4x4",
     "text": "Clay can add a new house type without help"
    }
   ],
   "tools": [
    {
     "id": "p4t1",
     "text": "Agent + Unity MCP"
    },
    {
     "id": "p4t2",
     "text": "Modular city and house packs"
    },
    {
     "id": "p4t3",
     "text": "Postgres or SQLite"
    },
    {
     "id": "p4t4",
     "text": "Freelance artist (key art)"
    }
   ],
   "spend": {
    "ai": 70,
    "assets": 250,
    "freelance": 250,
    "steamMarketing": 0,
    "hostingTests": 60,
    "total": 630
   },
   "spendNote": "First always-on test server: Hetzner CCX13 class, about one month."
  },
  {
   "id": "p5",
   "name": "Arena, Reaping and tribute systems",
   "weeks": "W20–25",
   "startWeek": 20,
   "endWeek": 25,
   "start": "2027-04-26",
   "end": "2027-06-06",
   "status": "not_started",
   "goal": "The Hunger Games loop: the Reaping draw, tributes, a separate arena instance, spectating and the death reset that only touches the tribute.",
   "deliverables": [
    {
     "id": "p5d1",
     "text": "Decision on the offline tribute rule before building the draw"
    },
    {
     "id": "p5d2",
     "text": "Arena scene with podium start and central supply cache"
    },
    {
     "id": "p5d3",
     "text": "Arena runs as its own server instance, started per match"
    },
    {
     "id": "p5d4",
     "text": "Reaping lottery plus volunteer option and ceremony UI, with IP-safe names"
    },
    {
     "id": "p5d5",
     "text": "AI tributes reusing the bot framework"
    },
    {
     "id": "p5d6",
     "text": "Death reset touches only the tribute's character; a win pays the district"
    },
    {
     "id": "p5d7",
     "text": "Spectating a live match from the districts"
    },
    {
     "id": "p5d8",
     "text": "Rig cleanup for tribute characters ($450 freelancer)"
    }
   ],
   "exit": [
    {
     "id": "p5x1",
     "text": "A 24-player match (humans plus AI) runs start to finish in its own instance"
    },
    {
     "id": "p5x2",
     "text": "Dying in the arena changes nothing in the district except the tribute's character"
    },
    {
     "id": "p5x3",
     "text": "Spectators in a district can watch a live match"
    },
    {
     "id": "p5x4",
     "text": "Clay has run 3 full test matches and logged balance notes"
    }
   ],
   "tools": [
    {
     "id": "p5t1",
     "text": "Agent + Unity MCP"
    },
    {
     "id": "p5t2",
     "text": "PlayFlow Pro (per-minute arena servers)"
    },
    {
     "id": "p5t3",
     "text": "Freelance rigger"
    },
    {
     "id": "p5t4",
     "text": "Arena props pack"
    }
   ],
   "spend": {
    "ai": 85,
    "assets": 150,
    "freelance": 450,
    "steamMarketing": 0,
    "hostingTests": 70,
    "total": 755
   },
   "spendNote": "Arena instances bill by the minute on PlayFlow, so cost follows matches played."
  },
  {
   "id": "p6",
   "name": "AI crew",
   "weeks": "W26–28",
   "startWeek": 26,
   "endWeek": 28,
   "start": "2027-06-07",
   "end": "2027-06-27",
   "status": "not_started",
   "goal": "A solo player never feels alone and a thin server never feels empty: AI crewmates and AI fill for arena spots.",
   "deliverables": [
    {
     "id": "p6d1",
     "text": "AI crew framework: follow, guard the base, assist looting"
    },
    {
     "id": "p6d2",
     "text": "Crew slots of 2 to 4 with AI filling empty seats"
    },
    {
     "id": "p6d3",
     "text": "AI fills arena tribute spots when players are short"
    },
    {
     "id": "p6d4",
     "text": "Simple difficulty and 'AI' labelling so players can tell"
    }
   ],
   "exit": [
    {
     "id": "p6x1",
     "text": "A solo player with two AI crew finishes a district task"
    },
    {
     "id": "p6x2",
     "text": "Arena fills to 24 with AI when only 8 humans queue"
    },
    {
     "id": "p6x3",
     "text": "10 humans plus AI fill feel like a busy server to Clay's testers"
    }
   ],
   "tools": [
    {
     "id": "p6t1",
     "text": "Agent + Unity MCP"
    },
    {
     "id": "p6t2",
     "text": "Bot framework from P1/P5"
    }
   ],
   "spend": {
    "ai": 40,
    "assets": 0,
    "freelance": 0,
    "steamMarketing": 0,
    "hostingTests": 35,
    "total": 75
   },
   "spendNote": "Hosting continues on the test server."
  },
  {
   "id": "p7",
   "name": "Trading and rentable settlements",
   "weeks": "W29–31",
   "startWeek": 29,
   "endWeek": 31,
   "start": "2027-06-28",
   "end": "2027-07-18",
   "status": "not_started",
   "goal": "Players trade safely, spend in-game cash, and crews rent whole settlements from the server.",
   "deliverables": [
    {
     "id": "p7d1",
     "text": "Player-to-player trade window, server-authoritative and duplication-safe"
    },
    {
     "id": "p7d2",
     "text": "In-game cash economy, market stalls and vendors"
    },
    {
     "id": "p7d3",
     "text": "Roulette table with in-game money only (not purchasable, not cashable)"
    },
    {
     "id": "p7d4",
     "text": "Rentable settlements: a crew rents a hex of plots from the server"
    },
    {
     "id": "p7d5",
     "text": "Player-owned hexes and taxes stay out of the demo"
    }
   ],
   "exit": [
    {
     "id": "p7x1",
     "text": "15 players trade for an hour with no duplicated items"
    },
    {
     "id": "p7x2",
     "text": "Roulette uses only in-game cash and cannot be topped up with real money"
    },
    {
     "id": "p7x3",
     "text": "A crew rents, holds and loses a settlement through rent rules"
    }
   ],
   "tools": [
    {
     "id": "p7t1",
     "text": "Agent + Unity MCP"
    },
    {
     "id": "p7t2",
     "text": "Casino and market prop packs"
    }
   ],
   "spend": {
    "ai": 40,
    "assets": 50,
    "freelance": 0,
    "steamMarketing": 0,
    "hostingTests": 35,
    "total": 125
   },
   "spendNote": "Small prop pack for the roulette table and stalls."
  },
  {
   "id": "p8",
   "name": "Raid and pillage loops and the weekly wipe",
   "weeks": "W32–35",
   "startWeek": 32,
   "endWeek": 35,
   "start": "2027-07-19",
   "end": "2027-08-15",
   "status": "not_started",
   "goal": "The 30 to 60 minute session loop (raid, extract on foot, upgrade, defend) and a 7-day wipe that matches ROB RUN.",
   "deliverables": [
    {
     "id": "p8d1",
     "text": "Raid loop on settlements: windows, defense, loot, extract on foot"
    },
    {
     "id": "p8d2",
     "text": "Pillage of AI-run settlements"
    },
    {
     "id": "p8d3",
     "text": "Weekly wipe job on each server's 7-day cycle: land, plots, buildings, weapons, gear and cash wiped into a meta currency; cosmetics, name, settings and meta progress kept"
    },
    {
     "id": "p8d4",
     "text": "Wipe countdown and announcement UI"
    },
    {
     "id": "p8d5",
     "text": "Music theme and SFX polish ($350 freelancer)"
    },
    {
     "id": "p8d6",
     "text": "First outside playtest ($100)"
    }
   ],
   "exit": [
    {
     "id": "p8x1",
     "text": "Two accelerated wipe cycles run with no data loss and correct meta-currency conversion"
    },
    {
     "id": "p8x2",
     "text": "One full raid session completes end to end in 30 to 60 minutes"
    },
    {
     "id": "p8x3",
     "text": "Raid and relocation rules hold under lag"
    }
   ],
   "tools": [
    {
     "id": "p8t1",
     "text": "Agent + Unity MCP"
    },
    {
     "id": "p8t2",
     "text": "ElevenLabs or Unity sound generators"
    },
    {
     "id": "p8t3",
     "text": "Suno (music drafts)"
    },
    {
     "id": "p8t4",
     "text": "Freelance audio"
    }
   ],
   "spend": {
    "ai": 55,
    "assets": 50,
    "freelance": 350,
    "steamMarketing": 0,
    "hostingTests": 145,
    "total": 600
   },
   "spendNote": "Hosting plus the first paid outside playtest."
  },
  {
   "id": "p9",
   "name": "Load test, playtests and demo build",
   "weeks": "W36–40",
   "startWeek": 36,
   "endWeek": 40,
   "start": "2027-08-16",
   "end": "2027-09-19",
   "status": "not_started",
   "goal": "Prove 50 to 100 players per server and ship a locked demo build.",
   "deliverables": [
    {
     "id": "p9d1",
     "text": "100-bot load test, tuning of Level of Detail and relevance"
    },
    {
     "id": "p9d2",
     "text": "24-hour soak test"
    },
    {
     "id": "p9d3",
     "text": "Move to a 4-vCPU dedicated server"
    },
    {
     "id": "p9d4",
     "text": "Load-test review by the netcode consultant ($300)"
    },
    {
     "id": "p9d5",
     "text": "Menus, settings, saving and audio integrated"
    },
    {
     "id": "p9d6",
     "text": "Steam fee ($100), store art and trailer ($500)"
    },
    {
     "id": "p9d7",
     "text": "Paid playtest round ($400)"
    },
    {
     "id": "p9d8",
     "text": "Windows demo build plus Linux server build, locked"
    }
   ],
   "exit": [
    {
     "id": "p9x1",
     "text": "50 players sustained for 2 hours and 100 in a spike test with no mass disconnects"
    },
    {
     "id": "p9x2",
     "text": "24-hour soak with no crash and no wipe corruption"
    },
    {
     "id": "p9x3",
     "text": "Top 10 playtest bugs fixed"
    },
    {
     "id": "p9x4",
     "text": "Demo build installs and plays on a clean machine"
    }
   ],
   "tools": [
    {
     "id": "p9t1",
     "text": "Agent + Unity MCP"
    },
    {
     "id": "p9t2",
     "text": "PlayFlow/Hetzner"
    },
    {
     "id": "p9t3",
     "text": "Steam"
    },
    {
     "id": "p9t4",
     "text": "Freelance netcode reviewer"
    }
   ],
   "spend": {
    "ai": 70,
    "assets": 50,
    "freelance": 300,
    "steamMarketing": 600,
    "hostingTests": 540,
    "total": 1560
   },
   "spendNote": "Steam $100 + store art and trailer $500. Hosting $140 and playtests $400."
  }
 ],
 "weekly": [
  {
   "id": "w1",
   "week": 1,
   "start": "2026-12-14",
   "phase": "p0",
   "focus": "Install Unity 6.3 LTS and Hub, create the URP project and Git repo, connect the agent through Unity MCP; the red-cube test.",
   "clay": "Install and send screenshots of any error to the agent",
   "status": "not_started"
  },
  {
   "id": "w2",
   "week": 2,
   "start": "2026-12-21",
   "phase": "p0",
   "focus": "Fish-Net installed; host plus client; headless Linux server build; write the one-page AI playbook. Holiday week, light.",
   "clay": "Approve the playbook and style-guide stub",
   "status": "not_started"
  },
  {
   "id": "w3",
   "week": 3,
   "start": "2026-12-28",
   "phase": "p1",
   "focus": "Server-authoritative capsule movement with client prediction. New Year week, light.",
   "clay": "Feel test: floaty, stiff or good",
   "status": "not_started"
  },
  {
   "id": "w4",
   "week": 4,
   "start": "2027-01-04",
   "phase": "p1",
   "focus": "Third-person camera, jump, sprint, spawn and despawn, account ID.",
   "clay": "First 2-player test over the internet",
   "status": "not_started"
  },
  {
   "id": "w5",
   "week": 5,
   "start": "2027-01-11",
   "phase": "p1",
   "focus": "Area-of-interest (only nearby players replicate); Fish-Net Pro LOD; first save to a database.",
   "clay": "Bug log from a 4-player session",
   "status": "not_started"
  },
  {
   "id": "w6",
   "week": 6,
   "start": "2027-01-18",
   "phase": "p1",
   "focus": "Headless bot client; 10, 25 then 50 bots; CPU and bandwidth metrics.",
   "clay": "Read the metrics in plain words; set the lag you will accept",
   "status": "not_started"
  },
  {
   "id": "w7",
   "week": 7,
   "start": "2027-01-25",
   "phase": "p1",
   "focus": "Consultant review ($300); netcode canary: 50 bots plus 2 humans for 20 minutes. Buffer week.",
   "clay": "Go / no-go on the engine",
   "status": "not_started"
  },
  {
   "id": "w8",
   "week": 8,
   "start": "2027-02-01",
   "phase": "p2",
   "focus": "Style guide v1; install Unity Toon Shader; grey-box test street.",
   "clay": "Pick 10 reference images and the palette",
   "status": "not_started"
  },
  {
   "id": "w9",
   "week": 9,
   "start": "2027-02-08",
   "phase": "p2",
   "focus": "Choose and buy base asset packs; one toon shader on everything.",
   "clay": "Yes/no on 5 screenshots",
   "status": "not_started"
  },
  {
   "id": "w10",
   "week": 10,
   "start": "2027-02-15",
   "phase": "p2",
   "focus": "Full AI asset run: Meshy or Tripo, rig, Mixamo clips, import; animated placeholder character.",
   "clay": "Choose the best of 4 generations",
   "status": "not_started"
  },
  {
   "id": "w11",
   "week": 11,
   "start": "2027-02-22",
   "phase": "p2",
   "focus": "Import checklist under 30 minutes; shader artist polish review ($300). Buffer week.",
   "clay": "Sign off the look",
   "status": "not_started"
  },
  {
   "id": "w12",
   "week": 12,
   "start": "2027-03-01",
   "phase": "p3",
   "focus": "Inventory and item data on the server; loot containers.",
   "clay": "Write the 20 starter items",
   "status": "not_started"
  },
  {
   "id": "w13",
   "week": 13,
   "start": "2027-03-08",
   "phase": "p3",
   "focus": "Hunger, thirst, injuries; hit-scan weapons; hit reactions without gore; bodies despawn.",
   "clay": "Combat feel test",
   "status": "not_started"
  },
  {
   "id": "w14",
   "week": 14,
   "start": "2027-03-15",
   "phase": "p3",
   "focus": "HUD polish; 10-player loot, fight, die, respawn session. Buffer week.",
   "clay": "First 10-person playtest; bug log",
   "status": "not_started"
  },
  {
   "id": "w15",
   "week": 15,
   "start": "2027-03-22",
   "phase": "p4",
   "focus": "District template data model; one grey-box district with a few hex plots.",
   "clay": "Confirm hex and house counts from the housing section",
   "status": "not_started"
  },
  {
   "id": "w16",
   "week": 16,
   "start": "2027-03-29",
   "phase": "p4",
   "focus": "Hex plot grid; several houses per plot; signs and renting.",
   "clay": "Pick house styles; test claiming",
   "status": "not_started"
  },
  {
   "id": "w17",
   "week": 17,
   "start": "2027-04-05",
   "phase": "p4",
   "focus": "Rent timer, storage and workbench slots, move base; persistence.",
   "clay": "Play as the landlord of 3 houses",
   "status": "not_started"
  },
  {
   "id": "w18",
   "week": 18,
   "start": "2027-04-12",
   "phase": "p4",
   "focus": "District streaming; a full first district; hero key art ($250).",
   "clay": "Art direction on the key art",
   "status": "not_started"
  },
  {
   "id": "w19",
   "week": 19,
   "start": "2027-04-19",
   "phase": "p4",
   "focus": "Clone the template into District 2; restart-server persistence test. Buffer week.",
   "clay": "Check that two crews share one hex plot",
   "status": "not_started"
  },
  {
   "id": "w20",
   "week": 20,
   "start": "2027-04-26",
   "phase": "p5",
   "focus": "Decide the offline-tribute rule; arena grey-box with podium start and supply cache.",
   "clay": "Decide the offline rule; sketch the arena",
   "status": "not_started"
  },
  {
   "id": "w21",
   "week": 21,
   "start": "2027-05-03",
   "phase": "p5",
   "focus": "Arena as its own server instance; join and leave from a district; match state machine.",
   "clay": "Test the match flow",
   "status": "not_started"
  },
  {
   "id": "w22",
   "week": 22,
   "start": "2027-05-10",
   "phase": "p5",
   "focus": "Reaping lottery, volunteer option, ceremony UI, IP-safe names.",
   "clay": "Approve names and ceremony tone",
   "status": "not_started"
  },
  {
   "id": "w23",
   "week": 23,
   "start": "2027-05-17",
   "phase": "p5",
   "focus": "AI tributes; death resets only the tribute; a win pays the district.",
   "clay": "Balance test",
   "status": "not_started"
  },
  {
   "id": "w24",
   "week": 24,
   "start": "2027-05-24",
   "phase": "p5",
   "focus": "Spectating from districts; rig cleanup ($450).",
   "clay": "Spectate a live match",
   "status": "not_started"
  },
  {
   "id": "w25",
   "week": 25,
   "start": "2027-05-31",
   "phase": "p5",
   "focus": "24-player match with humans and AI; bug bash. Buffer week.",
   "clay": "Playtest report",
   "status": "not_started"
  },
  {
   "id": "w26",
   "week": 26,
   "start": "2027-06-07",
   "phase": "p6",
   "focus": "AI crew framework: follow, guard the base.",
   "clay": "Describe how a good crewmate behaves",
   "status": "not_started"
  },
  {
   "id": "w27",
   "week": 27,
   "start": "2027-06-14",
   "phase": "p6",
   "focus": "Crew roles; AI fills empty crew and arena slots.",
   "clay": "Test with a solo account",
   "status": "not_started"
  },
  {
   "id": "w28",
   "week": 28,
   "start": "2027-06-21",
   "phase": "p6",
   "focus": "10 humans plus AI fill test. Buffer week.",
   "clay": "Judge whether the server feels empty",
   "status": "not_started"
  },
  {
   "id": "w29",
   "week": 29,
   "start": "2027-06-28",
   "phase": "p7",
   "focus": "Secure player trading; cash economy.",
   "clay": "Try to break trading and report",
   "status": "not_started"
  },
  {
   "id": "w30",
   "week": 30,
   "start": "2027-07-05",
   "phase": "p7",
   "focus": "Market stalls and vendors; roulette table with in-game cash only.",
   "clay": "Economy feel test",
   "status": "not_started"
  },
  {
   "id": "w31",
   "week": 31,
   "start": "2027-07-12",
   "phase": "p7",
   "focus": "Rentable settlements; economy tuning.",
   "clay": "15-player economy session",
   "status": "not_started"
  },
  {
   "id": "w32",
   "week": 32,
   "start": "2027-07-19",
   "phase": "p8",
   "focus": "Raid loop: windows, defense, loot, extract on foot.",
   "clay": "Raid session test",
   "status": "not_started"
  },
  {
   "id": "w33",
   "week": 33,
   "start": "2027-07-26",
   "phase": "p8",
   "focus": "Pillage of AI-run settlements; relocation lock under raid.",
   "clay": "Pillage session test",
   "status": "not_started"
  },
  {
   "id": "w34",
   "week": 34,
   "start": "2027-08-02",
   "phase": "p8",
   "focus": "Weekly wipe job and meta-currency; countdown UI; brief the audio freelancer ($350).",
   "clay": "Approve the wiped-versus-kept list",
   "status": "not_started"
  },
  {
   "id": "w35",
   "week": 35,
   "start": "2027-08-09",
   "phase": "p8",
   "focus": "Two accelerated wipe cycles; first outside playtest ($100). Buffer week.",
   "clay": "Run and write up the playtest",
   "status": "not_started"
  },
  {
   "id": "w36",
   "week": 36,
   "start": "2027-08-16",
   "phase": "p9",
   "focus": "100-bot load test; tune LOD and relevance; move to a 4-vCPU server.",
   "clay": "Read the load report",
   "status": "not_started"
  },
  {
   "id": "w37",
   "week": 37,
   "start": "2027-08-23",
   "phase": "p9",
   "focus": "24-hour soak test; crash fixes; load-test review ($300).",
   "clay": "Triage the bug list",
   "status": "not_started"
  },
  {
   "id": "w38",
   "week": 38,
   "start": "2027-08-30",
   "phase": "p9",
   "focus": "Menus, settings, saving, audio integration; Steam fee ($100); store art and trailer ($500).",
   "clay": "Approve store art and trailer",
   "status": "not_started"
  },
  {
   "id": "w39",
   "week": 39,
   "start": "2027-09-06",
   "phase": "p9",
   "focus": "Paid playtest round ($400): 30 to 50 humans plus bots.",
   "clay": "Run the playtest and collect feedback",
   "status": "not_started"
  },
  {
   "id": "w40",
   "week": 40,
   "start": "2027-09-13",
   "phase": "p9",
   "focus": "Fix the top 10 bugs; lock the Windows demo and Linux server builds. Buffer week.",
   "clay": "Final acceptance play-through",
   "status": "not_started"
  }
 ],
 "workflow": [
  {
   "id": "wf1",
   "text": "Open the hub's Roadmap and read this week's row. That is the whole job for the week."
  },
  {
   "id": "wf2",
   "text": "Tell the agent one system at a time, in plain words, and ask it to explain its plan before it edits."
  },
  {
   "id": "wf3",
   "text": "The agent edits scripts and the scene through Unity MCP. Clay presses Play and describes what he sees, with a screenshot when it looks wrong."
  },
  {
   "id": "wf4",
   "text": "When it works, the agent commits to Git. When it breaks, roll back and say what broke."
  },
  {
   "id": "wf5",
   "text": "Art: Clay writes the idea and picks the best of four generations; the agent runs Meshy or Tripo, Mixamo and the import checklist."
  },
  {
   "id": "wf6",
   "text": "Friday playtest: Clay plays 45 minutes, writes the bug and feel log, and the agent turns it into next week's tasks."
  },
  {
   "id": "wf7",
   "text": "Cloud agent for pure server and C# work in Git; the local agent plus MCP for anything that needs the Editor open."
  },
  {
   "id": "wf-polish",
   "text": "Principle: the AI does the build and is pushed as far as possible first. Freelancers, including the $600 netcode consultant and the $300 shader artist, come in afterward only for polish. Whatever freelance help is needed is fine."
  }
 ],
 "risks": [
  {
   "id": "rk1",
   "text": "Netcode does not hold 50 to 100 players. Trigger: Phase 1 canary fails. Response: 1-week spike on the fallback, then re-plan."
  },
  {
   "id": "rk2",
   "text": "AI code rots as the project grows. Response: one system per prompt, Git after every working change, bot-client tests from Phase 1."
  },
  {
   "id": "rk3",
   "text": "Unity's AI tools are labelled beta. Response: fall back to the CoplayDev MCP; scripts also work without MCP."
  },
  {
   "id": "rk4",
   "text": "Art drifts from one style. Response: one toon shader, one style guide and the 30-minute import checklist."
  },
  {
   "id": "rk5",
   "text": "Pace is locked at 10 to 12 hours a week, and the 40-week schedule stands. If hours fall short, use the buffer weeks and the scope-cut ladder."
  },
  {
   "id": "rk6",
   "text": "Low population makes servers feel empty. Response: Phase 6 AI crew and arena fill."
  },
  {
   "id": "rk7",
   "text": "A wipe corrupts data. Response: accelerated wipe rehearsals in Phase 8 and a 24-hour soak in Phase 9."
  },
  {
   "id": "rk8",
   "text": "Server cost grows with always-on servers. Response: arena instances billed by the minute, one persistent server per district only when playtests need it."
  },
  {
   "id": "rk10",
   "text": "Roulette stays legal and rated only if the currency is non-purchasable and non-cashable (content policy)."
  }
 ],
 "cuts": [
  {
   "id": "cut1",
   "text": "Player-owned hexes and taxes (already out of the demo)"
  },
  {
   "id": "cut2",
   "text": "Sponsor drops"
  },
  {
   "id": "cut3",
   "text": "Player-versus-player raids become AI-only raids"
  },
  {
   "id": "cut4",
   "text": "Spectating becomes a recorded replay"
  },
  {
   "id": "cut5",
   "text": "Roulette table"
  },
  {
   "id": "cut6",
   "text": "Five districts become two full districts plus three template stubs"
  },
  {
   "id": "cut7",
   "text": "AI crew becomes arena-only fill"
  },
  {
   "id": "cut8",
   "text": "Target drops from 100 to 50 players per server"
  },
  {
   "id": "cut9",
   "text": "Freelancer polish (audio, key art) moves after the demo"
  }
 ],
 "research": [
  {
   "id": "r-unity-mcp",
   "topic": "Unity: agent hookup (official)",
   "finding": "Unity's CLI, MCP server and official plugin let a third-party agent (Claude Code, Codex, Grok and others) drive the Editor. Needs Unity 6+. Unity labels these tools beta.",
   "cost": "Free, no concurrency limits",
   "url": "https://unity.com/features/ai"
  },
  {
   "id": "r-coplay",
   "topic": "Unity: agent hookup (community)",
   "finding": "MCP for Unity (CoplayDev): 50 tools, auto-configures Cursor, Claude Code, VS Code and others, Unity 2021.3 to 6.x.",
   "cost": "No price listed on its site",
   "url": "https://coplaydev.github.io/unity-mcp/"
  },
  {
   "id": "r-unity-ai",
   "topic": "Unity: in-editor assistant and generators",
   "finding": "Assistant plus generators for sprites, textures, materials, sounds, animation and simple 3D props. Works on Unity 6.3. Credits reset monthly and do not roll over.",
   "cost": "Personal: free trial of 1,000 credits, then $10/month. A 3D model costs about 38 to 194 credits",
   "url": "https://docs.unity.com/en-us/ai/credits/credits-about"
  },
  {
   "id": "r-unity-lts",
   "topic": "Unity 6.3 LTS",
   "finding": "Released Dec 4, 2025, supported two years (through Dec 2027). Personal is for revenue and funding up to $200,000 in the last 12 months.",
   "cost": "Personal: $0",
   "url": "https://unity.com/releases/unity-6/support"
  },
  {
   "id": "r-godot-mcp",
   "topic": "Godot: agent hookup",
   "finding": "No official Godot MCP server. Godot AI (hi-godot, MIT, 46 tools, needs Godot 4.7+) works on the live editor; Coding-Solo godot-mcp is command-line only and was last updated April 2026. Paid options: Godot MCP Pro and Godot MCP Studio.",
   "cost": "Free (Godot AI); Pro $15 one-time; Studio Pro EUR 59 one-time",
   "url": "https://vibegamer.io/blog/godot-mcp"
  },
  {
   "id": "r-agent",
   "topic": "Agent IDE",
   "finding": "cursor.com/pricing lists Plus $8, Premium $30 (4x Plus usage, cloud agents, code hosting), Super $100 and Ultra $200 per month. Third-party models are billed separately.",
   "cost": "$30/month (Premium) recommended",
   "url": "https://cursor.com/pricing"
  },
  {
   "id": "r-fishnet",
   "topic": "Fish-Net networking",
   "finding": "No CCU caps or paywalls. Its own benchmark shows a 1.5% server-performance loss at 100 CCU on one core of an AMD EPYC 7402P, but its docs say those benchmarks are very old. Supports Unity 6.",
   "cost": "Free; Pro $50 (Asset Store) or $60 one-time (GitHub). Pro adds lag compensation and Level of Detail",
   "url": "https://fish-networking.gitbook.io/docs/overview/readme/pro-projects-and-support"
  },
  {
   "id": "r-fishnet-unity",
   "topic": "Fish-Net and Unity 6.3",
   "finding": "Fish-Net 4 supports Unity 6 LTS including 6.3.",
   "cost": "Free",
   "url": "https://fish-networking.gitbook.io/docs/overview/readme/features/unity-compatibility"
  },
  {
   "id": "r-godot-net",
   "topic": "Godot multiplayer at 50 to 100 CCU",
   "finding": "CipSoft's MMO test (Godot 4.4.1, high-level API with ENet) saw CPU spikes and mass disconnects at 80 to 100 clients on a 2-core, 2 GB VM. They replaced it with Telepathy TCP and a custom layer. The test was unoptimised and on a small server.",
   "cost": "Free engine; custom netcode work is the real cost",
   "url": "https://forum.godotengine.org/t/our-experience-building-an-mmo-tech-demo-with-godot-4-4-1-net-c/134348"
  },
  {
   "id": "r-meshy",
   "topic": "Meshy (AI 3D)",
   "finding": "Pro $20/month with 1,000 credits and commercial rights. Image-to-3D 20 credits, AI texturing 10, remesh 0, rigging 0, animation clips 0 (clips beyond the free set need a paid plan). Free tier is CC BY 4.0.",
   "cost": "$20/month",
   "url": "https://docs.meshy.ai/en/webapp/pricing"
  },
  {
   "id": "r-tripo",
   "topic": "Tripo (AI 3D)",
   "finding": "Pro $20/month with 3,000 credits. A model is 15 to 30 credits, rigging 20. Free plan: 200 credits, public and non-commercial.",
   "cost": "$20/month",
   "url": "https://www.tripo3d.ai/pricing"
  },
  {
   "id": "r-rodin",
   "topic": "Hyper3D Rodin (AI 3D)",
   "finding": "Creator $30/month; Free is pay-per-result at $1.50 a credit.",
   "cost": "$30/month",
   "url": "https://hyper3d.ai/pricing"
  },
  {
   "id": "r-mixamo",
   "topic": "Mixamo (rig and animation)",
   "finding": "Free with an Adobe ID, no Creative Cloud subscription. Auto-rigs bipedal humanoids only.",
   "cost": "Free",
   "url": "https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html"
  },
  {
   "id": "r-mocap",
   "topic": "AI mocap from video",
   "finding": "Rokoko Vision: free 30 seconds/month, Basic $10/month billed annually. DeepMotion Animate 3D from $9/month billed annually. Move One $18/month.",
   "cost": "$0 to $18/month, only if Mixamo's library is not enough",
   "url": "https://www.rokoko.com/pricing"
  },
  {
   "id": "r-toon",
   "topic": "Cel-shader",
   "finding": "Unity Toon Shader (UTS3) is Unity's own open-source toon shader for URP and works with Unity 6. URP deferred rendering is not supported.",
   "cost": "Free",
   "url": "https://github.com/Unity-Technologies/com.unity.toonshader"
  },
  {
   "id": "r-audio-sfx",
   "topic": "AI sound effects",
   "finding": "ElevenLabs: Starter $6/month (150 sound effects), Creator $22/month (605); commercial use included.",
   "cost": "$6/month when needed",
   "url": "https://elevenlabs.io/pricing"
  },
  {
   "id": "r-audio-music",
   "topic": "AI music",
   "finding": "Suno Pro $8/month billed annually; commercial rights apply to songs downloaded while subscribed.",
   "cost": "$8/month when needed",
   "url": "https://suno.com/pricing"
  },
  {
   "id": "r-playflow",
   "topic": "Hosting: PlayFlow",
   "finding": "Hosts Unity and Fish-Net server builds, billed by the minute. Pro $20/month with $10 of server time; shared Small $0.02/hour, Dedicated Medium (1 CPU, 4 GB) $0.09/hour, Dedicated Large (1 CPU, 8 GB) $0.13/hour. Free tier: one Small server, 1-hour sessions.",
   "cost": "From $0; arena matches cost cents",
   "url": "https://playflowcloud.com/en/pricing"
  },
  {
   "id": "r-hetzner",
   "topic": "Hosting: Hetzner Cloud",
   "finding": "Dedicated vCPU plans. CCX13 (2 vCPU, 8 GB) from EUR 36.99/month in the EU and EUR 43.99 in Hillsboro, US; CCX23 (4 vCPU, 16 GB) EUR 73.49 EU and EUR 87.99 US, excluding VAT. A third-party tracker lists Ashburn at $50.99 (CCX13) and $102.99 (CCX23) in USD.",
   "cost": "About $51 to $103/month",
   "url": "https://www.hetzner.com/cloud/general-purpose/"
  },
  {
   "id": "r-hetzner-usd",
   "topic": "Hetzner USD prices (third party)",
   "finding": "CloudTally price list verified Nov 10, 2026; Hetzner raised prices in 2026, so check at checkout.",
   "cost": "See above",
   "url": "https://cloudtally.eu/hetzner-cloud-prices"
  }
 ],
 "notVerified": [
  {
   "id": "nv1",
   "text": "Clay's computer: whether it can run the Unity Editor and an agent IDE together is unknown."
  },
  {
   "id": "nv2",
   "text": "Fish-Net at 100 players for this game. Its published benchmark is old and was not our workload; the Phase 1 canary tests it."
  },
  {
   "id": "nv3",
   "text": "Unity's official MCP with the agent IDE was not run here; the setup comes from Unity's and CoplayDev's own documentation."
  },
  {
   "id": "nv4",
   "text": "Hetzner prices in USD come from a third-party tracker; Hetzner's own page shows euros."
  },
  {
   "id": "nv5",
   "text": "Costs for paid playtests, store art and the trailer are Clay's estimates, not quotes."
  },
  {
   "id": "nv6",
   "text": "Dollar figures change; everything was read on Dec 7, 2026."
  }
 ],
 "sourceChecked": "2026-12-07"
};

export function seedRoadmap() {
  return JSON.parse(JSON.stringify(ROADMAP));
}
