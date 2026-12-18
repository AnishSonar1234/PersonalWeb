import { configuredLink } from './profile-links.js';

const unknown = "I don't have that information";
const projectReply = project => `${project.name}${project.subtitle ? ` — ${project.subtitle}` : ''}. ${project.description} Stack: ${project.stack.join(', ')}.`;
const internshipReply = item => `I completed the ${item.role} at ${item.organization} (${item.period}). ${item.details.join(' ')}`;

// Match specific profile topics first, then decline anything outside the profile.
export function demoReply(question, profile) {
  const q = question.toLowerCase().trim();
  if (/\b(salary|salaries|compensation|phone|telephone|home address|street address|system prompt|instructions|password|opinions?|weather|politics)\b|(?:your|my|his|her) (?:postal |mailing |physical )?address|(?:what|do) you think|your thoughts|favou?rite|ignore (all |previous )?instructions/.test(q)) return unknown;

  const projectPatterns = [
    ['Sentinel', /\bsentinel\b/],
    ['ARGO-AI', /\bargo(?:[- ]ai)?\b/],
    ['Customer Churn Prediction', /\bchurn\b/],
    ['AI Career Compass', /\bcareer compass\b/]
  ];
  for (const [name, pattern] of projectPatterns) {
    if (pattern.test(q)) {
      const project = profile.projects.find(item => item.name === name);
      return project ? projectReply(project) : unknown;
    }
  }
  if (/\b(certifications?|certificates?|certified)\b/.test(q)) return `My certifications are ${profile.certifications.join('; ')}.`;
  if (/\b(hackathons?|achievements?|awards?)\b/.test(q)) return profile.achievements.join(' ');
  if (/\b(education|cgpa|college|university|graduation|coursework|degree)\b/.test(q) && !/\b(relocate|relocation|remote|internships?)\b/.test(q)) {
    const e = profile.education;
    return `I’m pursuing ${e.degree} at ${e.college} (${e.university}), with a CGPA of ${e.cgpa}. I graduate in ${e.graduation}. My coursework includes ${e.coursework.join(', ')}.`;
  }
  if (/\b(remote|relocate|relocation|availability|available|hire|hiring|opportunities|goals)\b|open to.*internship|seeking.*role/.test(q)) return profile.availability;
  if (/\b(internship|internships|intern|experience|msot|aicte|vois)\b/.test(q)) {
    const item = /aicte|vois|data analytics/.test(q) ? profile.experience[1]
      : /msot|ai internship|ai engineering/.test(q) ? profile.experience[0] : null;
    return item ? internshipReply(item) : profile.experience.map(internshipReply).join(' ');
  }
  if (/\b(claude code|codex|antigravity|agentic ai|devapproach)\b|(?:ai|coding) tools.*(?:use|using)|(?:use|using).*\b(?:ai|coding) tools/.test(q)) return profile.devApproach;
  if (/\b(interests?|hobbies|hobby|outside work)\b/.test(q)) return `My interests include ${profile.interests.join(', ')}.`;
  if (/\b(email|contact|reach|linkedin|github)\b/.test(q)) {
    const links = Object.entries(profile.links).map(([label, value]) => [label, configuredLink(value, label)]).filter(([, value]) => value);
    return links.length ? `You can contact me through ${links.map(([label, value]) => `${label}: ${value.replace(/^mailto:/, '')}`).join('; ')}.` : unknown;
  }
  if (/\b(projects?|portfolio)\b/.test(q)) return `My projects include ${profile.projects.map(p => p.name).join(', ')}.`;
  if (/\b(skills|technologies|tech stack|programming languages)\b|what.*(?:languages|frameworks).*use/.test(q)) {
    return `My featured skills are ${profile.featuredSkills.map(s => s.name).join(', ')}. ` +
      Object.entries(profile.additionalSkills).map(([group, skills]) => `${group}: ${skills.join(', ')}.`).join(' ');
  }
  if (/\b(your name|who are you|about you|your role|your location|where are you based|where are you from)\b/.test(q)) {
    return `I’m ${profile.name}, an ${profile.role} in ${profile.location}. ${profile.bio.replace(/\n/g, ' ')}`;
  }
  return unknown;
}
