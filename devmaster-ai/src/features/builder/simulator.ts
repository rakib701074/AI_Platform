// Scripted (NOT AI) role-play scenarios. Each choice has a fixed score and feedback written by DEVMASTER.
export interface Choice { text: string; score: 0 | 1 | 2; feedback: string }
export interface Turn { who: string; says: string; choices: Choice[] }
export interface Scenario { title: string; brief: string; turns: Turn[] }
export type Role = 'Client' | 'Project Manager' | 'Software Architect' | 'UI/UX Designer' | 'Developer' | 'QA Engineer' | 'Security Reviewer'

const c = (text: string, score: 0 | 1 | 2, feedback: string): Choice => ({ text, score, feedback })

export const SIM: Record<Role, Scenario[]> = {
  Client: [
    { title: 'Vague school app request', brief: 'A school principal wants "a simple app for everything".', turns: [
      { who: 'Client', says: 'We need a simple app for the whole school. How soon can you build it?', choices: [c('Two weeks, no problem!', 0, 'Promising a date before understanding scope is risky.'), c('Could you walk me through who will use it and the 3 most painful problems today?', 2, 'Great - discovery questions come first.'), c('Send me your budget and I will tell you what you get.', 1, 'Budget matters, but start with the problem.')] },
      { who: 'Client', says: 'Parents complain about fee receipts and teachers waste time on attendance.', choices: [c('Let us make fees and attendance Phase 1, and add exams later.', 2, 'Phased scope reduces risk and shows value early.'), c('We will build everything together in one go.', 0, 'Big-bang delivery hides risks.'), c('Can you send an Excel sheet?', 1, 'Useful, but propose a plan too.')] },
      { who: 'Client', says: 'Can you also add AI and a mobile app in the same price?', choices: [c('Sure, we will add all of it.', 0, 'Scope creep without re-estimating hurts both sides.'), c('Those are great ideas; I will price them as a separate phase so Phase 1 stays on time.', 2, 'Excellent boundary-setting with a positive tone.'), c('No, that is not possible.', 1, 'Honest but closes the conversation; offer options.')] },
    ] },
    { title: 'Unhappy client about a bug', brief: 'A live shop owner says billing shows wrong totals.', turns: [
      { who: 'Client', says: 'Your software is calculating GST wrong! I am losing money!', choices: [c('That is impossible, our code is tested.', 0, 'Defensive replies escalate conflict.'), c('I am sorry about the trouble. Can you share an example invoice so I can reproduce it today?', 2, 'Empathy + concrete next step.'), c('Please wait, I will check sometime.', 0, 'No timeline erodes trust.')] },
      { who: 'Client', says: 'Invoice 1042: item Rs 1000 with 18% GST shows total Rs 1,170.', choices: [c('I will check the rounding/tax rule, fix it and update you by 5 PM with a test added.', 2, 'Clear owner, deadline and prevention.'), c('It is your data entry mistake.', 0, 'Blaming the client without evidence.'), c('We will look into it later.', 1, 'Vague - commit to a time.')] },
    ] },
    { title: 'Change request mid-project', brief: 'Week 5 of 8: the client asks for a new module.', turns: [
      { who: 'Client', says: 'We just realised we need a loyalty-points system. Can you add it this week?', choices: [c('Yes, we will squeeze it in.', 0, 'Silent absorption breaks the plan and the budget.'), c('Good idea. Let me estimate it: it needs about 2 weeks. We can add it after launch, or move another feature out to fit it now.', 2, 'Estimate, show the trade-off, let the client decide.'), c('No, scope is frozen.', 1, 'Firm but unhelpful; offer a change-request path.')] },
      { who: 'Client', says: 'Fine, but I do not want to pay extra.', choices: [c('Then we keep it in the Phase 2 list at the quoted price; the current scope stays unchanged.', 2, 'Keeps the contract clear without conflict.'), c('Okay, free this time.', 0, 'Sets a precedent that scope is free.'), c('Then I cannot continue the project.', 0, 'Threats damage trust; negotiate options instead.')] },
    ] },
    { title: 'Delivery and handover', brief: 'The system is ready; the client must accept it.', turns: [
      { who: 'Client', says: 'It looks good. So are we done? What do I get?', choices: [c('Yes, sending the link now.', 0, 'A handover needs acceptance checks, docs and training.'), c('Let us walk through the acceptance criteria from the SRS together, then I will hand over docs, access and a short training.', 2, 'Structured acceptance protects both sides.'), c('Pay the final invoice and I will send everything.', 1, 'Payment terms matter but should follow acceptance.')] },
      { who: 'Client', says: 'What happens if something breaks next month?', choices: [c('Call me anytime.', 1, 'Friendly but undefined.'), c('We have a support period with response times, and monitoring alerts me before you notice. Anything beyond it is a separate maintenance plan.', 2, 'Clear support terms and proactive monitoring.'), c('That is not my problem after delivery.', 0, 'Hurts the relationship and reputation.')] },
    ] },
  ],
  'Project Manager': [
    { title: 'Estimate under pressure', brief: 'Sales promised a date before estimating.', turns: [
      { who: 'Project Manager', says: 'The client was promised 6 weeks. Your breakdown says 10. Can you cut it to 6?', choices: [c('OK, I will just work faster.', 0, 'Hidden risk: quality or burnout.'), c('I can reach 6 weeks by moving two modules to Phase 2; the full scope needs 10. Which do you prefer?', 2, 'Offers scope options instead of fake speed.'), c('Impossible.', 1, 'True maybe, but bring alternatives.')] },
      { who: 'Project Manager', says: 'What is the biggest risk to the plan?', choices: [c('There are no risks.', 0, 'There are always risks; naming them is your job.'), c('Late client feedback and the payment integration. I suggest a feedback SLA and starting the integration in week 2.', 2, 'Specific risks with mitigations.'), c('The team is slow.', 0, 'Vague and blames people.')] },
    ] },
  ],
  'Software Architect': [
    { title: 'Microservices or monolith?', brief: 'A 3-person team with a 3-month deadline.', turns: [
      { who: 'Software Architect', says: 'The CTO wants microservices from day one. What do you recommend?', choices: [c('Microservices, they scale best.', 0, 'Ignores team size and deadline.'), c('A modular monolith with clear module boundaries and a queue. We can extract services later when scale proves it is needed.', 2, 'Right-sized, with an evolution path.'), c('One giant file is fine.', 0, 'A monolith still needs structure.')] },
      { who: 'Software Architect', says: 'How will you keep tenant data isolated?', choices: [c('The UI hides other tenants.', 0, 'Isolation must be enforced on the server.'), c('tenant_id on every table with a global query scope, resolved from the token, plus automated cross-tenant tests.', 2, 'Server-side isolation with tests.'), c('Separate servers for each tenant.', 1, 'Possible for regulated data but expensive by default.')] },
    ] },
  ],
  'UI/UX Designer': [
    { title: 'Cluttered dashboard feedback', brief: 'The client wants every report on the home page.', turns: [
      { who: 'UI/UX Designer', says: 'Please put all 12 reports on the dashboard so nobody has to click.', choices: [c('Sure, 12 charts it is.', 0, 'Overload hides what matters.'), c('Let us show the 3-4 numbers each role checks daily on the dashboard and keep the rest one click away in Reports. We can test it with two users.', 2, 'Prioritise by user goals, verify with users.'), c('The design is final.', 0, 'Dismissive; designs should be validated.')] },
      { who: 'UI/UX Designer', says: 'Many of our users are on small phones.', choices: [c('We will design mobile-first and test at 390px width with large tap targets.', 2, 'Responsive design from the start.'), c('We will shrink the desktop page.', 0, 'Shrinking breaks usability.'), c('They should use a computer.', 0, 'Ignores real users.')] },
    ] },
  ],
  Developer: [
    { title: 'Unclear requirement', brief: 'A story says "the system should be fast and user friendly".', turns: [
      { who: 'Developer', says: 'The story says "fast and user friendly". What do you do?', choices: [c('Guess and build it.', 0, 'Guessing creates rework.'), c('Ask for measurable criteria, e.g. page loads under 2s at 1,000 users, and write them as acceptance criteria.', 2, 'Turns vague words into testable criteria.'), c('Skip the story.', 0, 'Blocks the team.')] },
      { who: 'Developer', says: 'The deadline is tomorrow and there are no tests yet.', choices: [c('Ship without tests, fix later.', 0, 'Technical debt grows with interest.'), c('Write tests for the critical path and permissions now, list the rest as tracked tasks, and tell the PM the remaining risk.', 2, 'Pragmatic and transparent.'), c('Delete the failing tests.', 0, 'Hides problems.')] },
    ] },
  ],
  'QA Engineer': [
    { title: 'Bug triage', brief: 'Three bugs are found before launch.', turns: [
      { who: 'QA Engineer', says: 'Bugs: (A) typo on a settings page, (B) discounts can make totals negative, (C) the export button is misaligned. Which first?', choices: [c('A, it is the quickest.', 0, 'Fix by impact, not by ease.'), c('B first (money impact), then C, then A. Add a test for B so it cannot return.', 2, 'Severity-based with regression test.'), c('All equal.', 1, 'Triage means ranking.')] },
      { who: 'QA Engineer', says: 'How do you report B?', choices: [c('"Billing broken".', 0, 'Not reproducible.'), c('Title, steps to reproduce, expected vs actual result, environment and a screenshot.', 2, 'A reproducible report gets fixed faster.'), c('Message the developer on chat only.', 1, 'Track it in the issue list too.')] },
    ] },
  ],
  'Security Reviewer': [
    { title: 'Pre-launch security review', brief: 'You review the system a week before launch.', turns: [
      { who: 'Security Reviewer', says: 'You find an endpoint that returns another user\'s order when you change the ID in the URL.', choices: [c('Low priority, nobody will try it.', 0, 'This is a broken access control flaw, a top web risk.'), c('High severity: add an ownership/tenant check in the policy, add a regression test, and review similar endpoints.', 2, 'Fix the class of bug, not only one endpoint.'), c('Hide the ID in the UI.', 0, 'Obscurity is not authorization.')] },
      { who: 'Security Reviewer', says: 'The .env file with database passwords is committed to Git.', choices: [c('Delete it in the next commit.', 1, 'It stays in history.'), c('Rotate all credentials now, remove the file from history, add .env to .gitignore and use a secret manager.', 2, 'Treat committed secrets as leaked.'), c('Ignore, the repo is private.', 0, 'Private repos still leak.')] },
    ] },
  ],
}

export const ROLES = Object.keys(SIM) as Role[]
