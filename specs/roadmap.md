# Roadmap

Each phase ends in something you can see or try. Do them in order, one at a time. Phases are small, except phase 4, which builds the core of the product in one step.

A phase is done when its result works in the browser at every width in [Responsive design](tech.md#responsive-design), its behaviour is covered by Vitest tests, `npm run validate` passes, and it is committed. See [Validation](tech.md#validation).

## Foundation

- [x] **1. Hello, clinic.** Move to Node.js 26 and add Hono. Opening `/` shows a page with the clinic's name, in a basic layout with a header, footer and stylesheet.
- [x] **2. Shared layout.** Add navigation to the layout from phase 1, and replace its placeholder style with the clinic's colours and type. The navigation works on a phone without browser JavaScript.
- [ ] **3. Home page.** `/` explains what the clinic is, in its own voice, and looks good on a phone, a tablet and a desktop.

## The clinic

- [ ] **4. Agents, ailments and therapies, booking and staff dashboard.** An agent can go from finding a therapy to a booked appointment, and staff can manage the day. Its pages replace the placeholders from phase 2. Build the parts in this order:

  **Agents**

  - **Database.** One command creates the SQLite database and fills it with a few sample agents.
  - **Agent list.** `/agents` lists the agents from the database.
  - **Agent page.** Choosing an agent shows its details. An unknown agent shows a friendly "not found" page.

  **Ailments and therapies**

  - **Ailment list.** `/ailments` lists sample ailments with short descriptions.
  - **Therapy list.** `/therapies` lists sample therapies with their durations.
  - **Ailment page.** Choosing an ailment shows the therapies that treat it.
  - **Therapy page.** Choosing a therapy shows the ailments it treats.

  **Booking**

  - **Role switch.** The header lets you act as staff or as a chosen agent, and remembers the choice.
  - **Open slots.** A therapy page lists its available times from sample data.
  - **Book an appointment.** An agent picks an ailment, therapy and slot, then sees a confirmation page. A slot that is already taken is refused with a clear message.
  - **My appointments.** An agent sees its own upcoming and past appointments.
  - **Cancel a booking.** An agent cancels an upcoming appointment, and the slot opens again.

  **Staff dashboard**

  - **Upcoming appointments.** `/dashboard` shows staff every upcoming appointment in time order, and stays readable on a phone.
  - **Manage an appointment.** Staff confirm, complete or cancel an appointment from the dashboard.
  - **The day at a glance.** The dashboard shows today's appointment count and the most common ailments.

## Finish

- [ ] **5. Quality pass.** Check every page on a phone, a tablet and a desktop, with a keyboard, and with empty or wrong data. Fix what is found.

The first version is complete here.

## Later, not yet planned

- Real sign-in and permissions, required before going online for real users
- Hosting, and a move to Postgres if it is needed
- An API so agents can book without a browser
- Staff editing of ailments, therapies and slots
- Anything new from Susan's full feature list
