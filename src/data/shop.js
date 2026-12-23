// Shop items. once:false = lasts one chapter, once:true = permanent for the run.
// Generated from the legacy single-file build; edit freely.

export const SHOP_ITEMS = [
  {
    "id": "hint_reveal",
    "section": "gameplay",
    "icon": "💡",
    "name": "HINT REVEAL",
    "desc": "Eliminates one wrong answer. Expires next chapter.",
    "cost": 8,
    "effect": "one_wrong_removed",
    "once": false
  },
  {
    "id": "xp_boost",
    "section": "gameplay",
    "icon": "⚡",
    "name": "XP BOOSTER",
    "desc": "+50% XP earned this chapter only.",
    "cost": 10,
    "effect": "xp_multiplier",
    "once": false
  },
  {
    "id": "time_extend",
    "section": "gameplay",
    "icon": "⏱",
    "name": "TIME EXTEND",
    "desc": "+15s timer this chapter only.",
    "cost": 6,
    "effect": "extra_time",
    "once": false
  },
  {
    "id": "second_chance",
    "section": "gameplay",
    "icon": "🔄",
    "name": "SECOND CHANCE",
    "desc": "One wrong answer skips XP penalty this chapter.",
    "cost": 12,
    "effect": "no_penalty_once",
    "once": false
  },
  {
    "id": "speed_boost",
    "section": "gameplay",
    "icon": "👟",
    "name": "SPEED BOOST",
    "desc": "Player moves faster this chapter only.",
    "cost": 5,
    "effect": "speed",
    "once": false
  },
  {
    "id": "brief_peek",
    "section": "gameplay",
    "icon": "👁",
    "name": "BRIEF PEEK",
    "desc": "Shows brief even on Staff+ difficulties. This chapter only.",
    "cost": 9,
    "effect": "brief_peek",
    "once": false
  },
  {
    "id": "freeze_time",
    "section": "gameplay",
    "icon": "❄️",
    "name": "FREEZE TIME",
    "desc": "Pauses the timer once per chapter.",
    "cost": 11,
    "effect": "freeze_time",
    "once": false
  },
  {
    "id": "xp_insurance",
    "section": "gameplay",
    "icon": "🛡",
    "name": "XP INSURANCE",
    "desc": "No XP lost on wrong answer this chapter.",
    "cost": 8,
    "effect": "no_penalty_once",
    "once": false
  },
  {
    "id": "streak_save",
    "section": "gameplay",
    "icon": "🔥",
    "name": "STREAK SAVER",
    "desc": "Keeps your streak alive on one wrong answer.",
    "cost": 10,
    "effect": "streak_save",
    "once": false
  },
  {
    "id": "double_xp",
    "section": "powerups",
    "icon": "💎",
    "name": "DOUBLE XP",
    "desc": "All XP doubled. Permanent for this run.",
    "cost": 120,
    "effect": "double_xp",
    "once": true
  },
  {
    "id": "auto_hint",
    "section": "powerups",
    "icon": "🤖",
    "name": "AUTO HINT",
    "desc": "Always eliminates a wrong answer. Permanent.",
    "cost": 150,
    "effect": "auto_hint",
    "once": true
  },
  {
    "id": "no_timer",
    "section": "powerups",
    "icon": "🛡",
    "name": "SHIELD",
    "desc": "Disables all timers permanently this run.",
    "cost": 130,
    "effect": "no_timer",
    "once": true
  },
  {
    "id": "xp_magnet",
    "section": "powerups",
    "icon": "🧲",
    "name": "XP MAGNET",
    "desc": "+25 XP bonus on every correct answer. Permanent.",
    "cost": 100,
    "effect": "xp_magnet",
    "once": true
  },
  {
    "id": "marathon",
    "section": "powerups",
    "icon": "🏃",
    "name": "MARATHON MODE",
    "desc": "Streak multiplier never resets on wrong. Permanent.",
    "cost": 180,
    "effect": "marathon",
    "once": true
  }
];

