/* ==========================================================================
   ROBOCIRCUIT — OWNER CONFIG
   This is the only file you need to edit for brand, contact, fees, payments
   and local storage keys. Every page reads these values through CONFIG.
   ========================================================================== */
const CONFIG = {
  /* Brand + event ---------------------------------------------------------- */
  eventName: 'ROBOCIRCUIT 2026',
  eventShortName: 'RoboCircuit',
  eventFullName: 'RoboCircuit National Robotics Challenge 2026',
  edition: 'Season 04',
  organiser: 'RoboCircuit Foundation',
  refPrefix: 'RB',

  /* Contact ---------------------------------------------------------------- */
  // International format, digits only — no +, spaces or dashes.
  whatsappNumber: '8801817807594',
  phoneDisplay: '+880 1817 807594',
  email: 'hello@robocircuit.bd',
  address: 'Level 3, Rupayan Trade Centre, 114 Kazi Nazrul Islam Avenue, Banglamotor, Dhaka 1000',
  openingHours: 'Saturday–Thursday · 10:00–19:00',
  social: {
    facebook: 'https://facebook.com/robocircuitbd',
    instagram: 'https://instagram.com/robocircuitbd',
    youtube: 'https://youtube.com/@robocircuitbd',
    tiktok: 'https://tiktok.com/@robocircuitbd'
  },

  /* Money ------------------------------------------------------------------ */
  currency: '৳',
  locale: 'en-BD',

  /* Manual payment details. Participants pay first, then type the TrxID. --- */
  payment: {
    bkash: {
      label: 'bKash',
      number: '01817 807594',
      type: 'Personal',
      note: 'Send Money → enter the amount → use your team name as reference.'
    },
    nagad: {
      label: 'Nagad',
      number: '01817 807594',
      type: 'Personal',
      note: 'Send Money → enter the amount → use your team name as reference.'
    },
    rocket: {
      label: 'Rocket',
      number: '01817807594-1',
      type: 'Personal',
      note: 'Send Money → enter the amount → use your team name as reference.'
    },
    bank: {
      label: 'Bank transfer',
      bank: 'City Bank PLC',
      accountName: 'RoboCircuit Foundation',
      accountNumber: '1234 5678 9012',
      branch: 'Gulshan Branch, Dhaka',
      routing: '225261729',
      note: 'Use “RB26 + team name” as the transfer reference.'
    }
  },

  /* Local storage (safe, versioned keys) ----------------------------------- */
  storageKeys: {
    draft: 'rb.draft.v1',
    team: 'rb.team.v1',
    history: 'rb.history.v1',
    theme: 'rb.theme.v1'
  },

  /* Limits ----------------------------------------------------------------- */
  maxSavedTeams: 3,
  maxHistory: 20,
  abstractLimit: 600
};

window.CONFIG = CONFIG;
