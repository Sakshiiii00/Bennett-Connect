// Small, auditable training set for the browser-local intent model.
const campusExamples = {
  opportunities: [
    'find opportunities for me', 'what internships can I apply for',
    'which hackathons am I eligible for', 'show competitions matching my profile',
    'where can I get research experience', 'koi internship ya hackathon batao',
    'which listings suit my skills and year', 'where can i apply',
    'show early career jobs for graduates', 'any full time jobs for alumni',
  ],
  hello: [
    'help me connect with someone', 'how do I find a teammate',
    'draft a first message for a senior', 'how can I approach an alum for advice',
    'introduce me to a classmate', 'help me find a mentor',
    'mujhe teammate dhundna hai', 'write a friendly hello',
  ],
  groups: [
    'where is my class chat', 'how do I join the ai lab group',
    'find my batch group', 'where are my subject discussions',
    'open the group messages', 'class ya lab ka group kaha hai',
    'find campus club communities', 'how can I join a study group',
  ],
};

const tokens = text => text.toLowerCase().match(/[a-z0-9]+/g) ?? [];

function trainCampusModel(examples) {
  const vocabulary = new Set();
  const classes = Object.entries(examples).map(([intent, sentences]) => {
    const counts = new Map();
    const words = sentences.flatMap(tokens);
    for (const word of words) {
      vocabulary.add(word);
      counts.set(word, (counts.get(word) ?? 0) + 1);
    }
    return { intent, counts, total: words.length };
  });

  return text => {
    const known = tokens(text).filter(word => vocabulary.has(word));
    if (!known.length) return null;

    const ranked = classes.map(({ intent, counts, total }) => ({
      intent,
      score: known.reduce((sum, word) => {
        return sum + Math.log(((counts.get(word) ?? 0) + 1) / (total + vocabulary.size));
      }, 0),
    })).sort((a, b) => b.score - a.score);

    return ranked[0].score - ranked[1].score >= Math.log(2) ? ranked[0].intent : null;
  };
}

export const classifyCampusQuestion = trainCampusModel(campusExamples);
