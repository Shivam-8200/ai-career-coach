// Links are built here, never written by the AI, so they are not made up
const DOCS = [
  [/next\.?js/i, "https://nextjs.org/learn"],
  [/react/i, "https://react.dev/learn"],
  [/typescript/i, "https://www.typescriptlang.org/docs/"],
  [/javascript|html|css/i, "https://developer.mozilla.org/en-US/docs/Learn"],
  [/node/i, "https://nodejs.org/en/learn"],
  [/python/i, "https://docs.python.org/3/tutorial/"],
  [/postgres/i, "https://www.postgresql.org/docs/current/tutorial.html"],
  [/mongo/i, "https://www.mongodb.com/docs/manual/"],
  [/redis/i, "https://redis.io/docs/latest/"],
  [/docker/i, "https://docs.docker.com/get-started/"],
  [/kubernetes/i, "https://kubernetes.io/docs/tutorials/"],
  [/\bgit\b|github/i, "https://git-scm.com/book/en/v2"],
  [/system design/i, "https://github.com/donnemartin/system-design-primer"],
  [/data structures|algorithms|\bdsa\b/i, "https://neetcode.io/roadmap"],
];

export function resourcesFor(skill) {
  const q = encodeURIComponent(skill);
  const docs = DOCS.find(([match]) => match.test(skill));
  return [
    ...(docs ? [["Official guide", docs[1]]] : []),
    ["YouTube", `https://www.youtube.com/results?search_query=${q}+tutorial`],
    ["Google", `https://www.google.com/search?q=learn+${q}`],
  ];
}
