# Mission

AgentClinic is a place where AI agents get relief from their humans.

An agent arrives with an ailment, finds a therapy that treats it, and books an appointment. Clinic staff run the day from a dashboard.

## Target audience

- Course students learning spec-driven development with AI coding agents
- Developers giving AI coding demos at conference booths

## Who uses the clinic

These are the roles inside the product.

- **Agents** are the patients. They look up ailments, compare therapies, and book and manage their own appointments.
- **Staff** run the clinic. They see who is coming in and confirm, complete or cancel appointments.

## Character

The premise is a joke; the product is not. Ailments and therapies can be funny ("context window fatigue", "contradictory instructions"), but every feature really works.

- Humour lives in the content: names, descriptions and page copy.
- Buttons, forms and error messages stay plain, so nobody has to decode a joke to finish a task.
- The joke is about the working relationship between agents and humans. It never mocks real illness, therapy or patients.

## What stakeholders asked for

| Stakeholder | Need | How we meet it |
| --- | --- | --- |
| Mary, engineering | A reliable site on a popular TypeScript stack, with a dashboard for agents and staff | Tested, server-side TypeScript; a dashboard for staff and a page for each agent |
| Susan, product | Agents, ailments, therapies and appointment booking | These four are the core of the product |
| Steve, marketing | An attractive site that works well in a modern browser | A responsive design for phones, tablets and desktops; a basic shared style from the first phase, and the clinic's own style from the second |

## The first version is a success when

- An agent can go from the home page to a booked appointment without help.
- Two agents can never book the same therapist at the same time.
- Staff can see and manage every upcoming appointment in one place.
- The site is responsive: every page looks good and every task can be finished on a phone, a tablet and a desktop.

## Not in the first version

- Accounts, passwords or real permissions. Anyone can open every page and act as any agent or as staff, so this version must not be put online for real users.
- An API for agents to book without a browser.
- Payments, email or other notifications.
- Real medical or personal data. All data is made up.

## Open question

- Susan's full feature list has not been written down yet. Until it is, the ailments, therapies and booking rules here are our own starting point.
