# Bennett Connect

A university-only home for the people, conversations and opportunities that make campus life better. Built for the Bennett University AI Builderthon.

## Run locally

Requires Node.js 22 or newer. There are no npm dependencies and no installation is required.

```sh
npm start
```

Open the URL printed by the server. To try the standalone demo, run `npm run build` and open the generated `BennettConnect_Demo.html`. Sign-in and live features need the server. On Windows, if port 3000 is occupied:

```powershell
$env:PORT='4173'
npm start
```

The interactive demo works immediately. It uses explicitly labelled fictional profiles, sample posts, sample listings and browser-local storage. Demo chats and connection requests do not reach other people.


## Student and teacher login

Use a confirmed `@bennett.edu.in` email. Teachers need an address on the `private.faculty_accounts` allowlist. A database administrator must add the address before the teacher signs in. The selected tab does not grant a role.

```sql
insert into private.faculty_accounts(email) values ('approved-faculty-address@bennett.edu.in')
on conflict do nothing;
```

Choose Student demo or Teacher demo to explore the two dashboards without an account. The demo uses sample class schedules and local browser storage. The dashboard uses the supplied Times Now campus image with an embedded Bennett University campus photograph for offline use and the university logo is from its Brandfetch profile.

## Chat setup

Run `supabase/campus-workspace.sql` after the base schema and catalogue. It creates the faculty allowlist, private groups, unread states, call signaling and the private attachment bucket.

- Opening Add people in a direct chat creates another private group with its original participant. The conversation history remains private.
- Teachers manage official class and lab schedules and invitations. Group participants can manage their group's schedule and add other campus members.
- Attachments are limited to 3 MB per file. Downloads require chat membership.
- Desktop alerts require an open page and browser permission.
- Direct voice and video calls use WebRTC. Run the app on HTTPS or localhost. Configure `TURN_URL`, `TURN_USERNAME` and `TURN_PASSWORD` for relayed calls across restrictive networks. Demo calls show the controls.

## Included features

- Campus feed: publish posts, appreciate, comment, and filter projects or team requests.
- Student and alumni network: search skills and people, send connection requests, and carry an editable first introduction into a private message.
- Conversations: class, lab, community and private chats. Verified accounts store data in Supabase; active chats refresh every 10 seconds.
- Communities: discover and join spaces, with membership-restricted message access.
- Opportunities: filter by year, branch and deadline, see why each result fits, bookmark listings, and open the organiser's application page. The curated catalogue includes a LearningPanda hackathon, a Google Student Researcher internship and a Cin7 early-career role, reviewed on 28 November 2026. The offline demo also includes labelled examples.
- Profiles: update name, branch, year/alumni status, skills and bio; recommendations update immediately.
- Authentication: university-domain signup, email confirmation, sign-in, refresh and sign-out.
- Responsive layout, labelled inputs, keyboard dialogs, search shortcut, reduced-motion support and empty states.

## Supabase

The supplied project URL and **publishable** key are safe frontend identifiers; no service-role key is used. Backend data is protected by Postgres row-level security, not by hiding the API key. A live project and its schema have been provisioned for this implementation.

To use a different project, run `supabase/schema.sql` on an empty Supabase database and follow it with `supabase/catalog.sql` and `supabase/campus-workspace.sql`, followed by `supabase/reminders.sql`, then copy `.env.example` to `.env` and change `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`. Never put a service-role key into browser code. For an existing installation, re-run `supabase/catalog.sql` to refresh the catalogue and run `supabase/campus-workspace.sql` to enable the new workspace features. All authentication tokens remain in HttpOnly, SameSite cookies; use HTTPS in production and set `NODE_ENV=production`.

Configure Supabase **Authentication → URL Configuration** with your deployment URL and permitted confirmation redirects. Keep email confirmation enabled. University membership is checked against `auth.users.email` and `email_confirmed_at`; editable user metadata is never used for authorisation. The default domain is `@bennett.edu.in`. Alumni need a verified university address in this version; a staff-approved alumni invitation route is a future extension.

All ten user-facing tables have RLS. Private-room creation is atomic and idempotent. Group messages require membership; direct conversations are visible only to their two participants. Only trusted database administrators can curate opportunities and official spaces. Connection recipients can update only the status column. Names, skills, posts and messages are escaped before display.

The database contains campus spaces, reviewed opportunity links and labelled sample opportunities. Fictional demo profiles exist only in the demo. Class groups should be verified with their coordinators before a campus launch.

## AI integration and limits

The demo assistant uses a browser-local multinomial Naive Bayes model trained on 26 labelled example questions, including Hinglish examples. It distinguishes opportunity questions, introductions and campus groups. The predicted intent selects a response grounded in the campus catalogue or app navigation. When a question names a type of opportunity, the answer filters the catalogue to that type. Uncertain requests return examples of supported questions. The model and its training data are in `public/campus-model.js` and require no API key.

For optional generative rewrites, set `GEMINI_API_KEY` in `.env` or your hosting secret settings and optionally set `GEMINI_MODEL`. Gemini runs on the server and requires verified university sign-in. The local model is ready to demonstrate without Gemini. Eligibility checks, skill scores and the initial introduction draft use explicit rules.

Match scores measure profile fit. Skill tags affect the score, and year, branch and deadline determine the default filter. Organisers may ask for additional qualifications such as relevant experience, team size or minimum age. Reviewed listings link to the original provider. Sample listings open provider discovery pages. The catalogue is curated manually.

## Tests and deployment

For Vercel, deploy the project directory containing `vercel.json`. The frontend is served from `public/` and requests under `/api/` go to the Node.js function in `api/campus.js`. After deployment, set the production URL in Supabase Authentication URL Configuration so university email confirmations return to the website.

```sh
npm test
npm run check
```

The build produces `dist/server/index.js`, a self-contained Cloudflare Worker with the same backend routes and bundled frontend. `tests/api.test.mjs` exercises that actual bundle without requiring a browser or network. `tests/matching.test.mjs` covers eligibility, deadlines and introduction templates. `supabase/rls-smoke.sql` performs transactional database access tests and rolls back all fixtures.

Use Node hosting with `npm start`, or publish the Worker bundle through Sites/Cloudflare. For a public campus launch, set a canonical origin in authentication, enable provider-level abuse protection/email rate limits, replace sample opportunities with reviewed official listings, and add campus moderation/reporting and account management workflows. The in-memory per-IP limiter is a basic abuse guard, not distributed infrastructure.

## Competition materials

See `docs/SUBMISSION.md` for the problem, differentiators, originality declaration and a three-minute demonstration plan with two test cases. Team details and a video still need the team’s actual information and recording.

## Design and credits

Independent student project. Interface design and implementation created with ChatGPT/Codex. Supabase provides Auth and Postgres. Gemini is an optional generation provider. The [editable Figma design](https://www.figma.com/design/W6Qphc6fhprymv5ea1M1qT) uses DM Sans and Instrument Serif, which the website loads from Google Fonts with system fallbacks.

The available [Taste Skill](https://github.com/Leonxlnx/taste-skill) instructions informed the live product UI, typography and spacing. The npm installer could not resolve the package registry. The build and automated tests passed. Verified multi-account delivery needs two confirmed university accounts.



## Batch 59 demo

Choose Teacher demo, open Messages, select AI & ML Lab and choose **Assignment or viva**. Set the deadline in India time and publish. Return to login and enter Student demo in the same browser. The item appears in the dashboard Reminders column and in the group. Students can also add personal project deadlines, or select **I’m participating · Set reminder** in a hackathon listing. The organiser handles registration separately. Completion and wallpaper preferences stay on the current device. Live group reminders are refreshed while the dashboard or Messages is open. Apply `supabase/reminders.sql` to existing installations.

The demo includes Batch 59 Unofficial and a direct mentor conversation named Radhe Shyam (Batch 59 Mentor). Messages in these sample chats stay on the device. Each chat supports wallpaper presets and a personal photo. The labelled Theme option sits at the bottom of the menu.
