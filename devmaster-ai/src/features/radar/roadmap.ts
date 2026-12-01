import type { Kind, Tech } from './watchlist'

export interface RoadmapStep { title: string; body: string; to?: string; external?: string }

const PRACTICE: Record<Kind, { title: string; to: string; body: string }> = {
  language: { title: 'Practise the basics', to: '/coding-lab', body: 'Write small programs. The Live Coding Lab runs JavaScript in the browser; other languages need your local machine.' },
  framework: { title: 'Practise in the lab', to: '/coding-lab', body: 'Recreate the official tutorial example and change one thing at a time.' },
  database: { title: 'Practise queries', to: '/mysql-lab', body: 'Use the MySQL Database Lab to practise SQL concepts, then repeat them on a real local server.' },
  ai: { title: 'Try the AI concepts', to: '/ai-teacher', body: 'Read about prompts, retrieval and agents, then try a tiny experiment locally.' },
  devops: { title: 'Practise with commands', to: '/linux-devops', body: 'Follow the Linux & DevOps lessons, then run the commands in your own terminal.' },
  library: { title: 'Try it in a sandbox project', to: '/coding-lab', body: 'Add it to a throwaway project and read the changelog before using it for real.' },
  security: { title: 'Apply it to a checklist', to: '/security', body: 'Use the Security Center checklists and test on your own demo project only.' },
}

/** Template-generated learning path built from the existing course architecture. Not AI-generated. */
export function generateRoadmap(t: Tech): RoadmapStep[] {
  const p = PRACTICE[t.kind]
  return [
    { title: `Foundation: ${t.learn.label}`, body: t.learn.dedicated ? 'Start with the matching DEVMASTER course.' : 'No dedicated DEVMASTER course yet. Use the roadmap overview for prerequisites.', to: t.learn.to },
    { title: 'Read the official docs', body: `Skim the getting-started section of the ${t.name} docs first.`, external: t.docs },
    ...t.resources.map((r) => ({ title: `Free resource: ${r.label}`, body: 'Follow it end to end once.', external: r.url })),
    { title: p.title, body: p.body, to: p.to },
    { title: 'Build one small project', body: `Use the Idea to Production builder to plan a tiny project with ${t.name}.`, to: `/build?idea=${encodeURIComponent(`Small project to practise ${t.name}`)}` },
    { title: 'Review and decide', body: 'After two weeks decide: keep learning, or park it. Bookmark it on the radar to come back later.', to: '/radar' },
  ]
}
