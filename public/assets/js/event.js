/* ==========================================================================
   ROBOCIRCUIT — EVENT DATA
   Edit names, dates, categories, fees, prizes, judges, sponsors, winners and
   every image URL here. All amounts are plain numbers in BDT; the UI formats
   them with Bangladeshi grouping (৳1,25,000).
   ========================================================================== */
const EVENT_DATA = {
  event: {
    name: 'ROBOCIRCUIT 2026',
    edition: 'Season 04',
    tagline: 'Build the machine. Beat the circuit.',
    venue: 'Bangabandhu International Conference Centre (BICC)',
    venueAddress: 'Agargaon, Sher-e-Bangla Nagar, Dhaka 1207',
    venueNote: 'Hall 2 & 3, West Wing. Gates open 08:00.',
    mapQuery: 'Bangabandhu International Conference Centre, Dhaka',
    mapEmbed: 'https://www.openstreetmap.org/export/embed.html?bbox=90.3695%2C23.7715%2C90.3905%2C23.7835&layer=mapnik&marker=23.7776%2C90.3800',
    registrationOpens: '2026-10-20T10:00:00+06:00',
    registrationDeadline: '2026-12-05T23:59:59+06:00',
    finalsDate: '2027-01-16T09:00:00+06:00',
    teamsRegistered: 348,
    slotCap: 420,
    prizePool: 1250000,
    heroImage: 'https://images.pexels.com/photos/8438865/pexels-photo-8438865.jpeg?auto=compress&cs=tinysrgb&w=1200',
    heroImageFallback: '/assets/img/fallback-wide.svg',
    heroImageAlt: 'A black and silver industrial robotic arm against a black studio background',
    highlightVideo: 'https://videos.pexels.com/video-files/7868416/7868416-hd_1920_1080_25fps.mp4',
    highlightPoster: 'https://images.pexels.com/videos/7868416/club-diy-futuristic-learning-7868416.jpeg?auto=compress&cs=tinysrgb&w=1200',
    highlightCaption: 'Inside the 2025 finals — build day, pit lane and the arena floor.'
  },

  categories: [
    {
      id: 'line-follower',
      name: 'Line Follower',
      icon: 'route',
      level: ['School', 'College', 'University'],
      teamMin: 2,
      teamMax: 4,
      fee: 1000,
      prize: [50000, 30000, 15000],
      tagline: 'Fastest lap wins. No remote control.',
      description: 'Build a car that thinks in black and white. Your robot has to read a 12-metre track, survive six tight curves and finish three laps without a human hand on the controls.',
      rules: [
        'The robot must be fully autonomous from start to finish. No radio, Bluetooth or phone input during a run.',
        'Maximum footprint is 25 × 25 cm and total weight must stay under 1.5 kg.',
        'Power may only come from an onboard battery pack. No wired power on the track.',
        'Three laps per run, with two attempts. The faster clean run counts.',
        'A run is void if the robot leaves the track or is touched by a team member.',
        'Teams must bring their own robot, tools and spare sensors. Bench power is provided.'
      ],
      judging: [
        { criterion: 'Track completion', weight: 35 },
        { criterion: 'Best lap time', weight: 30 },
        { criterion: 'Build quality', weight: 20 },
        { criterion: 'Design innovation', weight: 15 }
      ],
      arenaSpecs: [
        'Track: 12 m closed black-line loop with six curves',
        'Line width: 18–20 mm matte black on white',
        'Robot footprint: 25 × 25 cm maximum',
        'Weight: 1.5 kg maximum',
        'Power: 7.4–12 V onboard only',
        'Control: fully autonomous, no live input'
      ],
      faq: [
        { q: 'Can we use a camera instead of IR sensors?', a: 'Yes. Any onboard sensing is allowed as long as no operator or external computer is involved during the run.' },
        { q: 'Will practice time be given?', a: 'Every team gets a 10-minute open practice slot on the morning of the finals. The track layout is revealed at check-in.' }
      ],
      image: 'https://images.pexels.com/photos/7868890/pexels-photo-7868890.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop',
      imageAlt: 'A small two-wheeled robot car built by students sitting on a table'
    },
    {
      id: 'robo-soccer',
      name: 'Robo Soccer',
      icon: 'goal',
      level: ['School', 'College', 'University'],
      teamMin: 3,
      teamMax: 5,
      fee: 1500,
      prize: [75000, 45000, 25000],
      tagline: 'Two teams. Five bots. One glowing ball.',
      description: 'A walled pitch, an infrared ball and two squads of autonomous robots. Score more than the other side in ten minutes of controlled chaos.',
      rules: [
        'Each team fields up to three robots per match. Only one goalkeeper may stay inside the goal box.',
        'Robots must be autonomous during play. A 60-second manual reset is allowed between halves only.',
        'Maximum robot size is 22 × 22 × 22 cm; maximum weight is 1.2 kg per robot.',
        'Pushing is allowed; lifting, grabbing and damaging another robot is not.',
        'The ball is a 74 mm IR-emitting sphere. Robots must use onboard sensing to find it.',
        'Yellow card for unsafe behaviour, red card for a second offence or deliberate damage.'
      ],
      judging: [
        { criterion: 'Goals scored', weight: 40 },
        { criterion: 'Ball control', weight: 25 },
        { criterion: 'Autonomy and strategy', weight: 20 },
        { criterion: 'Build durability', weight: 15 }
      ],
      arenaSpecs: [
        'Pitch: 3 × 2 m walled arena, green mat',
        'Match: two 5-minute halves, 2-minute break',
        'Robots: 3 per team, 22 cm maximum each',
        'Weight: 1.2 kg maximum per robot',
        'Ball: IR-emitting 74 mm sphere',
        'Kick-off: staggered, no human input'
      ],
      faq: [
        { q: 'Do we build one robot or three?', a: 'At least two working robots are required. Championship matches allow up to three per team, and substitutions are allowed between halves.' },
        { q: 'What happens if a robot stops moving?', a: 'The referee may pause play to remove it. You may re-enter it at the next break without losing the slot.' }
      ],
      image: 'https://images.pexels.com/photos/8294618/pexels-photo-8294618.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop',
      imageAlt: 'A white humanoid robot in a kicking pose on a blue and magenta studio backdrop'
    },
    {
      id: 'robo-race',
      name: 'Robo Race',
      icon: 'flag',
      level: ['School', 'College', 'University'],
      teamMin: 2,
      teamMax: 4,
      fee: 1200,
      prize: [60000, 35000, 20000],
      tagline: 'Three laps. One clean line.',
      description: 'Sprint bots against the clock on a barrier-lined circuit. Precision through the gates, power on the straights, and no second chances on a crash.',
      rules: [
        'Robots must start from a stationary position behind the start gate.',
        'Three laps per run. Fastest total time decides the qualifying order.',
        'A gate missed or knocked down adds a 3-second penalty to the run.',
        'Maximum footprint is 30 × 20 cm; wheels may not exceed 8 cm diameter.',
        'Remote control is allowed in the open class; autonomous entrants receive a 10% time bonus.',
        'No external power, no traction compounds and no sharp exposed edges.'
      ],
      judging: [
        { criterion: 'Lap time', weight: 45 },
        { criterion: 'Gate accuracy', weight: 25 },
        { criterion: 'Build quality', weight: 20 },
        { criterion: 'Design innovation', weight: 10 }
      ],
      arenaSpecs: [
        'Circuit: 24 m barrier-lined loop, six gates',
        'Runs: three laps, two attempts',
        'Robot footprint: 30 × 20 cm maximum',
        'Wheels: 8 cm diameter maximum',
        'Classes: open remote + autonomous',
        'Penalty: +3 seconds per missed gate'
      ],
      faq: [
        { q: 'Is this a remote-control race?', a: 'Both classes run together. Remote control is allowed, but autonomous robots get a 10% time bonus to reward the extra engineering.' },
        { q: 'Can we repair between runs?', a: 'Yes, you get a 10-minute pit window between attempts. Repairs must keep the robot within the size and power rules.' }
      ],
      image: 'https://images.pexels.com/photos/10875411/pexels-photo-10875411.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop',
      imageAlt: 'A line of small white racing robots waiting on a dark track'
    },
    {
      id: 'innovation',
      name: 'Innovation Project',
      icon: 'lightbulb',
      level: ['School', 'College', 'University'],
      teamMin: 2,
      teamMax: 5,
      fee: 800,
      prize: [100000, 60000, 35000],
      tagline: 'Build something Bangladesh actually needs.',
      description: 'A working prototype that solves a real local problem — water, waste, agriculture, accessibility, disaster response or education. Bring the demo, the data and the story.',
      rules: [
        'Projects must address a clearly documented problem in Bangladesh.',
        'A working prototype is required. Slide-only entries are not accepted.',
        'Teams submit a two-page abstract and a 90-second demo video before the deadline.',
        'Finals include a 5-minute pitch and 4 minutes of judge questions.',
        'Open-source libraries are welcome; you must credit them in your abstract.',
        'Projects that have already won a national award are not eligible.'
      ],
      judging: [
        { criterion: 'Problem fit', weight: 30 },
        { criterion: 'Working prototype', weight: 30 },
        { criterion: 'Impact and feasibility', weight: 25 },
        { criterion: 'Pitch and documentation', weight: 15 }
      ],
      arenaSpecs: [
        'Booth: 1.8 m table, one power socket',
        'Pitch: 5 minutes + 4 minutes Q&A',
        'Abstract: 2 pages PDF, 600-word limit',
        'Demo video: 90 seconds, unlisted link',
        'Prototype: must run on the day',
        'Judging: open floor, two rounds'
      ],
      faq: [
        { q: 'Does the project need to be finished?', a: 'It must work in a live demo, but it does not need to be production-ready. A clear prototype and honest limitations score better than an over-claimed deck.' },
        { q: 'Can we use a project from coursework?', a: 'Yes, if you built it and it has not already won a national competition. Mention the course context in your abstract.' }
      ],
      image: 'https://images.pexels.com/photos/7869085/pexels-photo-7869085.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop',
      imageAlt: 'Students and a teacher examining red robotics kits in a classroom'
    },
    {
      id: 'drone',
      name: 'Drone Challenge',
      icon: 'radar',
      level: ['College', 'University'],
      teamMin: 2,
      teamMax: 4,
      fee: 2000,
      prize: [80000, 50000, 30000],
      tagline: 'Clear the gates. Bring it home in one piece.',
      description: 'Pilot a quad through a timed obstacle course of gates, flags and a precision landing pad. Speed matters, but a clean flight matters more.',
      rules: [
        'Only multirotor aircraft up to 450 mm diagonal are allowed.',
        'Maximum take-off weight is 1.5 kg including battery.',
        'Pilots must fly in line of sight; FPV spotters are mandatory.',
        'Two timed attempts. The faster clean run counts; a crash ends the attempt.',
        'Flying outside the netted arena or over spectators is an immediate disqualification.',
        'All batteries must be LiPo-safe bagged and inspected at check-in.'
      ],
      judging: [
        { criterion: 'Course time', weight: 40 },
        { criterion: 'Gate precision', weight: 25 },
        { criterion: 'Flight stability', weight: 20 },
        { criterion: 'Safety and check-in', weight: 15 }
      ],
      arenaSpecs: [
        'Arena: netted 30 × 20 m indoor course',
        'Aircraft: multirotor, 450 mm diagonal max',
        'Weight: 1.5 kg maximum with battery',
        'Course: 8 gates, 2 flags, 1 landing pad',
        'Runs: two attempts, best clean run',
        'Safety: line of sight + dedicated spotter'
      ],
      faq: [
        { q: 'Can we use a ready-to-fly drone?', a: 'Yes. Stock airframes are allowed as long as they meet the size, weight and safety rules. Judges score the flight, not the parts list.' },
        { q: 'Is FPV allowed?', a: 'Yes, with a dedicated spotter standing beside the pilot. The spotter must keep visual contact at all times.' }
      ],
      image: 'https://images.pexels.com/photos/442589/pexels-photo-442589.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop',
      imageAlt: 'A black quadcopter drone hovering low over a sunlit field'
    },
    {
      id: 'ai-iot',
      name: 'AI / IoT Showcase',
      icon: 'cpu',
      level: ['School', 'College', 'University'],
      teamMin: 2,
      teamMax: 4,
      fee: 1000,
      prize: [70000, 40000, 20000],
      tagline: 'Sense the world. Prove the result.',
      description: 'Ship a working sensor-to-dashboard system. Collect real data, run a model, show the decision and explain what breaks when the network drops.',
      rules: [
        'The system must collect live data from at least one physical sensor.',
        'A trained model or rule engine must make a visible decision from that data.',
        'A dashboard or device interface must display the result during the demo.',
        'Cloud services are optional; offline fallback must be demonstrated.',
        'Every dataset and library must be credited in the abstract.',
        'No personal data may be collected without consent; anonymise demo data.'
      ],
      judging: [
        { criterion: 'Working live demo', weight: 30 },
        { criterion: 'Model accuracy and method', weight: 25 },
        { criterion: 'Data and system design', weight: 25 },
        { criterion: 'Story and impact', weight: 20 }
      ],
      arenaSpecs: [
        'Booth: 1.8 m table, one power socket',
        'Demo: live sensor + live dashboard',
        'Data: at least 200 samples or a real stream',
        'Connectivity: Wi-Fi provided, offline mode required',
        'Pitch: 4 minutes + 3 minutes Q&A',
        'Hardware: bring your own sensors and laptop'
      ],
      faq: [
        { q: 'Do we need our own hardware?', a: 'Yes — bring the sensors, microcontroller and laptop you need. We provide a table, power and Wi-Fi, but not components.' },
        { q: 'Can we use a public dataset?', a: 'Yes, but the live demo must also include at least one physical sensor reading. Credit the dataset source in your abstract.' }
      ],
      image: 'https://images.pexels.com/photos/40270826/pexels-photo-40270826.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop',
      imageAlt: 'Macro photograph of a circuit board lit in neon magenta and blue'
    }
  ],

  timeline: [
    { date: '2026-10-20', label: 'Registration opens', desc: 'Team slots open across six arenas. Early entries get first pick of workshop times.' },
    { date: '2026-12-05', label: 'Registration deadline', desc: 'Last day to submit your team, category and project abstract.' },
    { date: '2026-12-12', label: 'Abstract review', desc: 'Judges screen every project and confirm the final line-up by email.' },
    { date: '2026-12-19', label: 'Bootcamp & workshop', desc: 'Two days of build clinics, sensor labs and mentor sessions at BICC.' },
    { date: '2027-01-16', label: 'National finals', desc: 'Six arenas, one day, live scoring. Gates open at 08:00.' },
    { date: '2027-01-16', label: 'Award night', desc: '৳12,50,000 in prizes, medals and the Circuit Cup.' }
  ],

  prizes: {
    overall: [
      { place: '1st', amount: 500000, title: 'Circuit Cup', note: 'Champion team · trophy + travel grant', icon: 'trophy' },
      { place: '2nd', amount: 300000, title: 'Silver Circuit', note: 'Runner-up · trophy + component grant', icon: 'medal' },
      { place: '3rd', amount: 150000, title: 'Bronze Circuit', note: 'Third place · trophy + mentor pack', icon: 'award' }
    ],
    special: [
      { title: 'Best Innovation', amount: 100000, icon: 'lightbulb' },
      { title: 'Best Social Impact', amount: 75000, icon: 'heart-handshake' },
      { title: 'Best School Team', amount: 50000, icon: 'school' },
      { title: 'First-Time Team', amount: 50000, icon: 'sparkles' },
      { title: "People's Choice", amount: 25000, icon: 'users' }
    ]
  },

  judges: [
    {
      name: 'Dr. Farhana Rahman',
      role: 'Chief Judge',
      org: 'Robotics & Mechatronics, BUET',
      photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&crop=faces&w=600&h=700&q=80',
      bio: 'Leads the autonomous systems lab at BUET. Has judged robotics finals in Tokyo, Singapore and Dhaka, and still mentors a school line-follower team on Fridays.'
    },
    {
      name: 'Md. Tanvir Hasan',
      role: 'Arena Judge · Line Follower',
      org: 'Head of Engineering, ServoLab',
      photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&crop=faces&w=600&h=700&q=80',
      bio: 'Builds motion-control hardware for garment automation. Obsessed with clean PID tuning, tidy wiring and robots that survive a second run.'
    },
    {
      name: 'Nusrat Jahan Chowdhury',
      role: 'Mentor · Innovation',
      org: 'Founder, Turing Academy',
      photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&crop=faces&w=600&h=700&q=80',
      bio: 'Runs a maker school for 1,200 students across Dhaka and Chattogram. Helps teams turn a good demo into a product story that funders understand.'
    },
    {
      name: 'Arif Hossain',
      role: 'Arena Judge · Robo Race',
      org: 'Senior Robotics Engineer, Padma Power',
      photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&crop=faces&w=600&h=700&q=80',
      bio: 'Designs inspection robots for power substations. Cares about gate accuracy, safe wiring and whether your robot can be repaired in ten minutes.'
    },
    {
      name: 'Sabrina Karim',
      role: 'Mentor · AI / IoT',
      org: 'AI Research Lead, CloudBridge',
      photo: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&crop=faces&w=600&h=700&q=80',
      bio: 'Ships computer-vision models for agriculture and retail. Will ask about your baseline, your false positives and what happens when the internet dies.'
    },
    {
      name: 'Imran Kabir',
      role: 'Flight Safety Lead · Drone',
      org: 'Flight Systems Mentor, Aerial Dhaka',
      photo: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&crop=faces&w=600&h=700&q=80',
      bio: 'Certified UAV pilot and flight-safety instructor. Briefs every pilot, checks every battery and has never lost a drone inside the nets.'
    }
  ],

  workshops: [
    { date: '19 Dec', time: '10:00', title: 'Sensor Fusion Lab', desc: 'Build a five-channel IR array and tune a PID loop on a live track.', icon: 'circuit-board' },
    { date: '19 Dec', time: '14:30', title: 'Drone Safety Clinic', desc: 'Pre-flight checks, battery hygiene and gate-line technique with certified pilots.', icon: 'radar' },
    { date: '20 Dec', time: '11:00', title: 'Pitch Like an Engineer', desc: 'Turn a working prototype into a five-minute story judges can repeat.', icon: 'presentation' }
  ],

  sponsors: [
    { name: 'NEXUS ENGINEERING', tier: 'Platinum' },
    { name: 'PADMA POWER', tier: 'Platinum' },
    { name: 'SERVOLAB', tier: 'Gold' },
    { name: 'TURING ACADEMY', tier: 'Gold' },
    { name: 'CLOUDBRIDGE', tier: 'Gold' },
    { name: 'BUET ROBOTICS CLUB', tier: 'Knowledge' },
    { name: 'BANGLADESH ROBOTICS SOCIETY', tier: 'Knowledge' },
    { name: 'DAFFODIL ROBOTICS', tier: 'Knowledge' },
    { name: 'VOLT & GEAR', tier: 'Community' },
    { name: 'MAKER DHAKA', tier: 'Community' },
    { name: 'CHITTAGONG MAKERSPACE', tier: 'Community' },
    { name: 'AGRA PATH', tier: 'Community' }
  ],

  winners: [
    {
      year: 2025,
      category: 'Line Follower',
      team: 'Team Byteforce',
      institution: 'Rajshahi College',
      project: 'A 9.4-second clean lap on a six-curve track — still the arena record.',
      image: 'https://images.pexels.com/photos/7868886/pexels-photo-7868886.jpeg?auto=compress&cs=tinysrgb&w=1200&h=900&fit=crop',
      imageAlt: 'Students watching a small robot car on a table'
    },
    {
      year: 2025,
      category: 'Drone Challenge',
      team: 'Aerial Dhaka',
      institution: 'BUET',
      project: 'A gate-scanning drone that maps flood boundaries in under eight minutes.',
      image: 'https://images.pexels.com/photos/3722737/pexels-photo-3722737.jpeg?auto=compress&cs=tinysrgb&w=900&h=900&fit=crop',
      imageAlt: 'A white quadcopter drone flying against a blue sky'
    },
    {
      year: 2024,
      category: 'Innovation Project',
      team: 'Project Nirbhoy',
      institution: 'Notre Dame College',
      project: 'A low-cost flood-alert buoy built for char communities in Kurigram.',
      image: 'https://images.pexels.com/photos/7868836/pexels-photo-7868836.jpeg?auto=compress&cs=tinysrgb&w=900&h=900&fit=crop',
      imageAlt: 'Hands wiring a small robot chassis on a dark table'
    },
    {
      year: 2024,
      category: 'AI / IoT Showcase',
      team: 'AgriSense',
      institution: 'Daffodil International University',
      project: 'A soil-moisture mesh that cut irrigation water use by 31% in Savar.',
      image: 'https://images.pexels.com/photos/40270826/pexels-photo-40270826.jpeg?auto=compress&cs=tinysrgb&w=900&h=900&fit=crop',
      imageAlt: 'A circuit board glowing in magenta and blue light'
    },
    {
      year: 2023,
      category: 'Robo Soccer',
      team: 'Circuit Breakers',
      institution: 'Dhaka College',
      project: 'Three bots, one goalkeeper and a 4–1 final that emptied the stands.',
      image: 'https://images.pexels.com/photos/8294618/pexels-photo-8294618.jpeg?auto=compress&cs=tinysrgb&w=900&h=900&fit=crop',
      imageAlt: 'A white humanoid robot kicking with one leg raised'
    }
  ],

  faq: [
    {
      q: 'Who can take part?',
      a: 'Teams from schools (Class 6–10), colleges (HSC) and universities (undergraduate) in Bangladesh. Each team needs one team leader and a teacher or faculty mentor is recommended but not required.'
    },
    {
      q: 'How many teams can one institution send?',
      a: 'Up to three teams per institution across the whole competition. A team can enter one category per registration; you can submit again for a second category with the same leader phone number.'
    },
    {
      q: 'What does the registration fee cover?',
      a: 'The fee covers your arena slot, the two-day bootcamp, a team pack, lunch on finals day and certificate printing. Fees differ by category and are shown on every category card.'
    },
    {
      q: 'Do we need to bring our own robot?',
      a: 'Yes for Line Follower, Robo Soccer, Robo Race and Drone Challenge. Innovation and AI/IoT teams bring their prototype, sensors and laptop; we provide a table, power and Wi-Fi.'
    },
    {
      q: 'How is payment confirmed?',
      a: 'Pay manually through bKash, Nagad, Rocket or bank transfer, then enter the transaction ID in the registration form. Our team verifies it within 24–48 hours on WhatsApp.'
    },
    {
      q: 'Is the finals in person?',
      a: 'Yes. The finals and award night run in person at BICC, Dhaka on 16 January 2027. Abstract review happens online before that.'
    },
    {
      q: 'What if registration closes before we are ready?',
      a: 'Message us on WhatsApp to join the waitlist. If a confirmed team withdraws, we release the slot to the next team on the list.'
    }
  ]
};

window.EVENT_DATA = EVENT_DATA;
