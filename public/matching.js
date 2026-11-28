export function matchOpportunity(profile, opportunity, now = new Date()) {
  const reasons = [];
  const blockers = [];
  if (opportunity.deadline && new Date(opportunity.deadline + 'T23:59:59+05:30') < now) blockers.push('Applications have closed');
  const fitsYear = opportunity.years.includes(Number(profile.year));
  if (!fitsYear) {
    const years = opportunity.years.map(year => year === 0 ? 'alumni' : `Year ${year}`);
    blockers.push(`Open to ${years.join(', ')}`);
  }
  if (opportunity.branches?.length && !opportunity.branches.includes(profile.branch)) blockers.push(`Requires ${opportunity.branches.join(' / ')}`);
  const skills = opportunity.skills.filter(skill => profile.skills.some(s => s.toLowerCase() === skill.toLowerCase()));
  if (skills.length) reasons.push(`${skills.join(' + ')} match your skills`);
  if (fitsYear) reasons.push(Number(profile.year) === 0 ? 'Open to alumni' : `Your year ${profile.year} is eligible`);
  if (!opportunity.branches?.length || opportunity.branches.includes(profile.branch)) reasons.push(`Open to ${profile.branch} students`);
  const score = blockers.length ? 0 : Math.min(99, 65 + Math.round(skills.length / Math.max(opportunity.skills.length, 1) * 34));
  return { eligible: blockers.length === 0, score, reasons, blockers, missing: opportunity.skills.filter(s => !skills.includes(s)) };
}
export function draftIntroduction(profile, person) {
  const shared = profile.skills.filter(s => person.skills.some(t => s.toLowerCase() === t.toLowerCase()));
  const affiliation = Number(profile.year) === 0 ? 'a Bennett alum' : `a year ${profile.year} ${profile.branch} student at Bennett`;
  const reason = shared.length ? ` I noticed we both enjoy ${shared.join(' and ')}.` : person.skills.length ? ` Your work in ${person.skills[0]} caught my eye.` : '';
  return `Hi ${person.name.split(' ')[0]}! I'm ${profile.name}, ${affiliation}.${reason} I'd love to hear about what you're working on and learn from your experience. Would you be open to connecting?`;
}
