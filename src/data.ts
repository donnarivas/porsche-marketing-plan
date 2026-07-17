/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ActionItem, CarModel, ProspectPersona } from './types';

export const INITIAL_ACTION_ITEMS: ActionItem[] = [
  // Days 1-30: Foundations & Evangelism
  {
    id: '30-1',
    text: 'Analyze previous 12 months of Porsche Riverside sales records in the CRM to identify dormant HNWI clients.',
    completed: false,
    category: 'Systems',
    timeline: '30'
  },
  {
    id: '30-2',
    text: 'Create a personal dossier of Porsche motorsport milestones, including 1970 Le Mans victories and PDK development, for storytelling.',
    completed: true,
    category: 'Evangelize',
    timeline: '30'
  },
  {
    id: '30-3',
    text: 'Complete certified Porsche Exclusive Manufaktur custom option training to guide bespoke allocations.',
    completed: false,
    category: 'Mastery',
    timeline: '30'
  },
  {
    id: '30-4',
    text: 'Reach out to 50 local dormant clients with personalized "Heritage Notes" regarding classic Porsche restorations.',
    completed: false,
    category: 'Evangelize',
    timeline: '30'
  },
  {
    id: '30-5',
    text: 'Audit and test-drive the local canyon roads (Ortega Highway, Rim of the World) to design the optimal sensory route.',
    completed: true,
    category: 'Demonstration',
    timeline: '30'
  },
  {
    id: '30-6',
    text: 'Establish connection with Porsche Club of America (Inland Empire Region) leadership to align on upcoming monthly events.',
    completed: false,
    category: 'Community',
    timeline: '30'
  },

  // Days 31-60: Cultivation & Bespoke Journeys
  {
    id: '60-1',
    text: 'Draft and deploy the "Bespoke Allocation Guide" for the 911 Carrera GTS and Taycan to 100 qualified warm leads.',
    completed: false,
    category: 'Bespoke Journey',
    timeline: '60'
  },
  {
    id: '60-2',
    text: 'Host a private weekend Coffee & Cars event at Porsche Riverside for 20 local enthusiasts and high-value referrals.',
    completed: false,
    category: 'Community',
    timeline: '60'
  },
  {
    id: '60-3',
    text: 'Conduct 15 highly sensory precision test drives with prospects, emphasizing Porsche chassis dynamics and emotional sound.',
    completed: false,
    category: 'Demonstration',
    timeline: '60'
  },
  {
    id: '60-4',
    text: 'Establish strategic referral programs with local yacht clubs, country clubs, and luxury real estate networks.',
    completed: false,
    category: 'Bespoke Journey',
    timeline: '60'
  },
  {
    id: '60-5',
    text: 'Deepen CRM optimization: segment the warm lead list by lifestyle triggers (Motorsport enthusiast vs. Eco-Luxury Tech).',
    completed: false,
    category: 'Systems',
    timeline: '60'
  },

  // Days 61-90: Velocity, Closing & Loyalty
  {
    id: '90-1',
    text: 'Launch the "Porsche Riverside Owners Elite Circle" to automate milestone gifts, anniversary notes, and referrals.',
    completed: false,
    category: 'Community',
    timeline: '90'
  },
  {
    id: '90-2',
    text: 'Execute a private performance driving clinic or skidpad session at Thermal Club or a private site for 10 top-tier custom order prospects.',
    completed: false,
    category: 'Demonstration',
    timeline: '90'
  },
  {
    id: '90-3',
    text: 'Convert 12 active leads from the custom allocation pipeline into signed vehicle order submissions.',
    completed: false,
    category: 'Systems',
    timeline: '90'
  },
  {
    id: '90-4',
    text: 'Exceed the Riverside premium monthly sales quota by maintaining a strict lead-to-test-drive ratio of >30%.',
    completed: false,
    category: 'Mastery',
    timeline: '90'
  },
  {
    id: '90-5',
    text: 'Maintain an outstanding customer satisfaction rating (CSPI) of over 98% during bespoke vehicle delivery handovers.',
    completed: false,
    category: 'Bespoke Journey',
    timeline: '90'
  }
];

export const PROSPECT_PERSONAS: ProspectPersona[] = [
  {
    id: 'per-1',
    name: 'The Vintage Purist',
    role: 'Real Estate Developer / Classic Collector',
    description: 'Deeply passionate about brand history, mechanical purity, and air-cooled models. Values analogue sensory feedback, manual gearboxes, and historical racing victories.',
    typicalVehicles: ['911 GT3 Touring', '911 S/T', '718 Spyder RS'],
    keyTriggers: ['Motorsport heritage', 'Limited mechanical allocation availability', 'VIP track day access'],
    preferredChannel: 'Bespoke handwritten notes or private vintage garage invites',
    avatarColor: 'border-amber-500 bg-amber-950/30 text-amber-500'
  },
  {
    id: 'per-2',
    name: 'The Eco-Tech Innovator',
    role: 'Venture Capitalist / Biotech Founder',
    description: 'Obsessed with peak engineering efficiency, zero-emissions technology, ultra-luxury comfort, and futuristic software. Demands the pinnacle of electric performance.',
    typicalVehicles: ['Taycan Turbo S', 'Macan Turbo Electric', 'Panamera Turbo E-Hybrid'],
    keyTriggers: ['Advanced thermal dynamics', 'Porsche Active Ride suspension', '800V architecture performance'],
    preferredChannel: 'Hyper-detailed technical email briefs with 3D model configurations',
    avatarColor: 'border-emerald-500 bg-emerald-950/30 text-emerald-500'
  },
  {
    id: 'per-3',
    name: 'The Executive Track Enthusiast',
    role: 'Corporate CEO / Surgeon',
    description: 'Seeking a dual-purpose high-performance machine. Wants something that can dictate authority in the executive parking lot on Friday and shred lap records on Sunday.',
    typicalVehicles: ['911 Turbo S', '911 GT3 RS', 'Cayenne Turbo GT'],
    keyTriggers: ['Aerodynamic downforce stats', 'Lap timing telemetry', 'Exclusive track driving clinics'],
    preferredChannel: 'Bespoke executive lunch briefing or customized video presentation',
    avatarColor: 'border-rose-500 bg-rose-950/30 text-rose-500'
  },
  {
    id: 'per-4',
    name: 'The Elite Multi-Car Parent',
    role: 'Family Office Trustee / Executive',
    description: 'Prioritizes peerless passenger security, elevated luxury ride-feel, off-road engineering capability, and dynamic styling. Expects absolute custom finish perfection.',
    typicalVehicles: ['Cayenne Coupe Turbo', 'Panamera GTS', 'Macan GTS'],
    keyTriggers: ['Porsche Paint to Sample (PTS)', 'Burmester High-End sound performance', 'Safety engineering milestones'],
    preferredChannel: 'VIP multi-generational family test-drive excursions',
    avatarColor: 'border-sky-500 bg-sky-950/30 text-sky-500'
  }
];

export const PORSCHE_MODELS: CarModel[] = [
  {
    id: 'car-1',
    name: 'Porsche 911 GT3 RS',
    slogan: 'Born from Racing',
    description: 'The absolute pinnacle of naturally aspirated performance. Optimized aerodynamic profiles and motorsport-derived suspension systems turn the road into a podium.',
    type: 'Sports Car',
    priceRange: '$241,300 - $310,000+',
    highlights: ['4.0L Naturally Aspirated Boxer-6', '518 Horsepower / 9000 RPM Redline', 'Active Aerodynamic DRS Rear Wing'],
    colors: ['Guards Red', 'GT Silver Metallic', 'Shark Blue', 'Paint to Sample (PTS)']
  },
  {
    id: 'car-2',
    name: 'Porsche Taycan Turbo S',
    slogan: 'Soul, Electrified',
    description: 'A masterpiece of electric luxury. Combining dual-motor high-voltage performance with exquisite chassis balance, defining the future of motorsport energy.',
    type: 'Electric',
    priceRange: '$211,700 - $250,000+',
    highlights: ['Up to 938 Horsepower with Overboost', '0-60 mph in 2.3 seconds', 'Porsche Active Ride Chassis Control'],
    colors: ['Carrera White Metallic', 'Ice Grey Metallic', 'Oak Green Metallic Neo', 'Crayon']
  },
  {
    id: 'car-3',
    name: 'Porsche Macan Turbo Electric',
    slogan: 'The All-Electric Compact Athlete',
    description: 'The beloved Porsche SUV reinvented with fully electrified E-Performance, responsive digital cockpits, and signature athletic versatility.',
    type: 'Electric',
    priceRange: '$105,300 - $130,000+',
    highlights: ['630 Horsepower with Launch Control', 'Dual-valve adaptive dampers', 'Rear-Axle Steering for canyon agility'],
    colors: ['Provence Lavender', 'Papaya Metallic', 'Jet Black Metallic', 'Chalk']
  },
  {
    id: 'car-4',
    name: 'Porsche Cayenne Turbo GT',
    slogan: 'The Elite Sports SUV',
    description: 'Engineered exclusively for track-level dynamics, merging extreme family utility with the lap-time-crushing soul of a true Porsche sports car.',
    type: 'SUV',
    priceRange: '$203,800 - $240,000+',
    highlights: ['4.0L Twin-Turbo V8 (650 hp)', 'Carbon Ceramic brakes standard', 'Titanium lightweight sport exhaust system'],
    colors: ['Arctic Grey', 'Crayon', 'Jet Black Metallic', 'Chromite Black']
  }
];

export const SENSORY_ROUTES = [
  {
    id: 'route-1',
    name: 'The Ortega Canyon Precision Run',
    terrain: 'Tight sweeping S-curves & elevation shifts',
    focus: 'Chassis balance, rear-wheel steering, and PDK downshift acoustics.',
    sensoryTouch: 'Exiting a hairpin canyon bend, opening the naturally aspirated throttle, feeling the mechanical traction of active rear torque vectoring.',
    mileage: '24 miles',
    vibe: 'Raw Athletic Performance'
  },
  {
    id: 'route-2',
    name: 'The Temecula Wine Country Cruise',
    terrain: 'Gentle rolling hills, open horizons, and smooth avenues',
    focus: 'Active air suspension comfort, cabin quietness, Paint to Sample styling.',
    sensoryTouch: 'Gliding past premium vineyards with zero engine noise, enjoying high-fidelity Burmester acoustics, demonstrating effortless instant torque.',
    mileage: '35 miles',
    vibe: 'Eco-Luxury Sophistication'
  },
  {
    id: 'route-3',
    name: 'The Rim of the World Peak Ascent',
    terrain: 'High mountain elevation sweeps, sweeping alpine lookouts',
    focus: 'All-Wheel-Drive traction, turbocharger oxygen compensation, sports seats support.',
    sensoryTouch: 'Feeling the dual twin-scroll turbos compress cold mountain air, taking sweeping corners with active roll stabilization, pulling over at scenic summits for bespoke custom configure chats.',
    mileage: '40 miles',
    vibe: 'Elite Technical Command'
  }
];
