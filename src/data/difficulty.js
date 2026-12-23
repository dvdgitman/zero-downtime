// Difficulty settings, unlock chain and tooltip rows.
// Generated from the legacy single-file build; edit freely.

export const DIFFICULTY = {
  "easy": {
    "name": "JUNIOR",
    "color": "#00e5a0",
    "timer": 0,
    "penalty": 0,
    "hints": true,
    "briefs": true,
    "reviewBtn": true
  },
  "medium": {
    "name": "SENIOR",
    "color": "#ffb347",
    "timer": 45,
    "penalty": 10,
    "hints": false,
    "briefs": true,
    "reviewBtn": true
  },
  "hard": {
    "name": "STAFF",
    "color": "#ff4d6d",
    "timer": 25,
    "penalty": 25,
    "hints": false,
    "briefs": false,
    "reviewBtn": false
  },
  "expert": {
    "name": "PRINCIPAL",
    "color": "#c084fc",
    "timer": 15,
    "penalty": 40,
    "hints": false,
    "briefs": false,
    "reviewBtn": false
  },
  "insane": {
    "name": "CTO MODE",
    "color": "#f97316",
    "timer": 10,
    "penalty": 60,
    "hints": false,
    "briefs": false,
    "reviewBtn": false
  }
};

export const DIFF_CHAIN = [
  "easy",
  "medium",
  "hard",
  "expert",
  "insane"
];

export const DIFF_DETAILS = {
  "easy": {
    "rows": [
      {
        "icon": "⏱",
        "text": "No time limit",
        "cls": "buff"
      },
      {
        "icon": "💡",
        "text": "Hints available",
        "cls": "buff"
      },
      {
        "icon": "📖",
        "text": "Concept briefs shown",
        "cls": "buff"
      },
      {
        "icon": "❌",
        "text": "No XP penalty on wrong",
        "cls": "buff"
      },
      {
        "icon": "🔁",
        "text": "Review brief button shown",
        "cls": "buff"
      }
    ]
  },
  "medium": {
    "rows": [
      {
        "icon": "⏱",
        "text": "45s per question",
        "cls": "neutral"
      },
      {
        "icon": "💡",
        "text": "No hints",
        "cls": "debuff"
      },
      {
        "icon": "📖",
        "text": "Concept briefs shown",
        "cls": "buff"
      },
      {
        "icon": "❌",
        "text": "-10 XP on wrong answer",
        "cls": "debuff"
      },
      {
        "icon": "🔁",
        "text": "Review brief button shown",
        "cls": "buff"
      }
    ]
  },
  "hard": {
    "rows": [
      {
        "icon": "⏱",
        "text": "25s per question",
        "cls": "debuff"
      },
      {
        "icon": "💡",
        "text": "No hints",
        "cls": "debuff"
      },
      {
        "icon": "📖",
        "text": "No briefs — straight to Q",
        "cls": "debuff"
      },
      {
        "icon": "❌",
        "text": "-25 XP on wrong answer",
        "cls": "debuff"
      },
      {
        "icon": "🔁",
        "text": "No brief review button",
        "cls": "debuff"
      }
    ]
  },
  "expert": {
    "rows": [
      {
        "icon": "⏱",
        "text": "15s per question",
        "cls": "debuff"
      },
      {
        "icon": "💡",
        "text": "No hints",
        "cls": "debuff"
      },
      {
        "icon": "📖",
        "text": "No briefs — straight to Q",
        "cls": "debuff"
      },
      {
        "icon": "❌",
        "text": "-40 XP on wrong answer",
        "cls": "debuff"
      },
      {
        "icon": "🔁",
        "text": "No brief review button",
        "cls": "debuff"
      },
      {
        "icon": "🧠",
        "text": "Only for DevOps veterans",
        "cls": "neutral"
      }
    ]
  },
  "insane": {
    "rows": [
      {
        "icon": "⏱",
        "text": "10s per question",
        "cls": "debuff"
      },
      {
        "icon": "💡",
        "text": "No hints",
        "cls": "debuff"
      },
      {
        "icon": "📖",
        "text": "No briefs — cold questions",
        "cls": "debuff"
      },
      {
        "icon": "❌",
        "text": "-60 XP on wrong answer",
        "cls": "debuff"
      },
      {
        "icon": "🔁",
        "text": "No brief review button",
        "cls": "debuff"
      },
      {
        "icon": "💀",
        "text": "Instant failure pressure",
        "cls": "debuff"
      },
      {
        "icon": "🔥",
        "text": "CTO-level knowledge required",
        "cls": "neutral"
      }
    ]
  }
};

