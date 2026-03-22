const CITIES = [
  { name: 'Delhi', lat: 28.6139, lng: 77.2090 },
  { name: 'Mumbai', lat: 19.0760, lng: 72.8777 },
  { name: 'Bangalore', lat: 12.9716, lng: 77.5946 },
  { name: 'Chennai', lat: 13.0827, lng: 80.2707 },
  { name: 'Kolkata', lat: 22.5726, lng: 88.3639 },
  { name: 'Hyderabad', lat: 17.3850, lng: 78.4867 },
  { name: 'Pune', lat: 18.5204, lng: 73.8567 },
  { name: 'Ahmedabad', lat: 23.0225, lng: 72.5714 },
  { name: 'Jaipur', lat: 26.9124, lng: 75.7873 },
  { name: 'Lucknow', lat: 26.8467, lng: 80.9462 },
];

const MOCK_REQUESTS = [
  { title: 'Medical Emergency – Heart Attack', description: 'Elderly patient needs immediate cardiac care and ambulance transport.', type: 'medical', urgency: 'high', volunteersNeeded: 3 },
  { title: 'Food Distribution – Flood Relief', description: 'Distribute food packages to 200 displaced families in flood-affected area.', type: 'food', urgency: 'high', volunteersNeeded: 5 },
  { title: 'Building Collapse Rescue', description: 'Multi-story building collapse, survivors trapped under debris.', type: 'rescue', urgency: 'high', volunteersNeeded: 8 },
  { title: 'Medical Camp Setup', description: 'Set up temporary medical camp for ongoing disease outbreak.', type: 'medical', urgency: 'medium', volunteersNeeded: 4 },
  { title: 'Water Supply Delivery', description: 'Deliver clean water to villages cut off by landslide.', type: 'food', urgency: 'medium', volunteersNeeded: 3 },
  { title: 'Earthquake Survivor Search', description: 'Search for survivors in partially collapsed residential area.', type: 'rescue', urgency: 'high', volunteersNeeded: 6 },
  { title: 'First Aid Station', description: 'Manage first aid station at crowded evacuation center.', type: 'medical', urgency: 'medium', volunteersNeeded: 2 },
  { title: 'Meal Preparation Drive', description: 'Cook and distribute meals for relief workers and affected communities.', type: 'food', urgency: 'low', volunteersNeeded: 4 },
  { title: 'River Rescue Operation', description: 'Rescue stranded individuals from rising river waters.', type: 'rescue', urgency: 'high', volunteersNeeded: 5 },
  { title: 'Medicine Distribution', description: 'Distribute essential medicines to remote health centers.', type: 'medical', urgency: 'low', volunteersNeeded: 2 },
  { title: 'Emergency Shelter Setup', description: 'Set up emergency tents and shelters for displaced families.', type: 'rescue', urgency: 'medium', volunteersNeeded: 6 },
  { title: 'Community Kitchen', description: 'Run community kitchen for 500+ affected people.', type: 'food', urgency: 'medium', volunteersNeeded: 5 },
];

const SKILLS_POOL = [
  ['medical', 'first-aid'],
  ['food', 'cooking', 'logistics'],
  ['rescue', 'swimming', 'driving'],
  ['medical', 'paramedic', 'healthcare'],
  ['food', 'distribution', 'supply-chain'],
  ['rescue', 'firefighting', 'climbing'],
  ['medical', 'nurse'],
  ['food', 'logistics'],
  ['rescue', 'search', 'driving'],
  ['medical', 'doctor', 'first-aid'],
];

const VOLUNTEER_NAMES = [
  'sim_volunteer_alpha', 'sim_volunteer_bravo', 'sim_volunteer_charlie',
  'sim_volunteer_delta', 'sim_volunteer_echo', 'sim_volunteer_foxtrot',
  'sim_volunteer_golf', 'sim_volunteer_hotel', 'sim_volunteer_india',
  'sim_volunteer_juliet',
];

function randomCity() {
  return CITIES[Math.floor(Math.random() * CITIES.length)];
}

function jitterLocation(loc) {
  return {
    lat: loc.lat + (Math.random() - 0.5) * 0.2,
    lng: loc.lng + (Math.random() - 0.5) * 0.2,
  };
}

export function generateMockRequests(count = 10) {
  const shuffled = [...MOCK_REQUESTS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, MOCK_REQUESTS.length)).map(r => {
    const city = randomCity();
    return {
      ...r,
      location: jitterLocation(city),
      assignedVolunteers: [],
      status: 'pending',
      createdAt: new Date().toISOString(),
      isSimulated: true,
    };
  });
}

export function generateMockVolunteers(count = 8) {
  return VOLUNTEER_NAMES.slice(0, count).map((name, i) => {
    const city = randomCity();
    return {
      email: `${name}@resqnet-sim.com`,
      role: 'volunteer',
      location: jitterLocation(city),
      skills: SKILLS_POOL[i % SKILLS_POOL.length],
      availability: true,
      tasksCompleted: Math.floor(Math.random() * 10),
      createdAt: new Date().toISOString(),
      isSimulated: true,
    };
  });
}
