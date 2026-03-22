import { haversineDistance } from './haversine';

const URGENCY_WEIGHT = { high: 1.0, medium: 0.6, low: 0.3 };

const SKILL_MAP = {
  medical: ['medical', 'first-aid', 'healthcare', 'nurse', 'doctor', 'paramedic'],
  food: ['food', 'cooking', 'distribution', 'logistics', 'supply-chain'],
  rescue: ['rescue', 'search', 'firefighting', 'swimming', 'climbing', 'driving'],
};

function skillMatchScore(volunteerSkills = [], requestType = '') {
  const relevantSkills = SKILL_MAP[requestType] || [];
  if (relevantSkills.length === 0 || volunteerSkills.length === 0) return 0;
  const matched = volunteerSkills.filter(s => relevantSkills.includes(s.toLowerCase()));
  return Math.min(matched.length / relevantSkills.length, 1);
}

export function scoreVolunteer(volunteer, request) {
  const vLoc = volunteer.location || {};
  const rLoc = request.location || {};
  const dist = haversineDistance(vLoc.lat, vLoc.lng, rLoc.lat, rLoc.lng);
  const normalizedDist = Math.min(dist / 100, 1);

  const skill = skillMatchScore(volunteer.skills, request.type);
  const urgency = URGENCY_WEIGHT[request.urgency] || 0.3;

  const score = (skill * 0.5) + (urgency * 0.3) - (normalizedDist * 0.2);
  return { score: Math.round(score * 100) / 100, skill, urgency, dist: Math.round(dist * 10) / 10 };
}

export function generateExplanation(result) {
  const parts = [];
  if (result.skill > 0.5) parts.push('matching skills');
  else if (result.skill > 0) parts.push('partial skill match');
  if (result.dist < 10) parts.push('very close proximity');
  else if (result.dist < 30) parts.push('close proximity');
  else parts.push(`${result.dist}km away`);
  if (result.urgency >= 0.8) parts.push('high urgency priority');
  return `Assigned due to ${parts.join(' and ')}.`;
}

export function runSmartAllocation(volunteers, requests) {
  const assignments = [];

  const pendingRequests = requests.filter(r => (r.status === 'pending' || r.status === 'assigned') && (r.assignedVolunteers || []).length < (r.volunteersNeeded || 1));
  const availableVolunteers = volunteers.filter(v => v.availability !== false);

  const assignedSet = new Set();

  for (const request of pendingRequests) {
    const needed = (request.volunteersNeeded || 1) - (request.assignedVolunteers || []).length;
    const scored = availableVolunteers
      .filter(v => !assignedSet.has(v.id))
      .map(v => ({ volunteer: v, ...scoreVolunteer(v, request) }))
      .sort((a, b) => b.score - a.score);

    const topN = scored.slice(0, needed);
    for (const match of topN) {
      assignedSet.add(match.volunteer.id);
      assignments.push({
        requestId: request.id,
        requestTitle: request.title || 'Untitled',
        volunteerId: match.volunteer.id,
        volunteerEmail: match.volunteer.email || 'Unknown',
        score: match.score,
        explanation: generateExplanation(match),
      });
    }
  }

  return assignments;
}
