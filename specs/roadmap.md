# Roadmap

Each phase is one very small piece of work that ends in something you can see or try. Do them in order, one at a time.

A phase is done when its result works in the browser, its tests pass, the typecheck and build pass, and it is committed.

## Foundation

- [x] **1. Hello, clinic.** Move to Node.js 26 and add Hono. Opening `/` shows a page with the clinic's name, in a basic layout with a header, footer and stylesheet.
- [ ] **2. Shared layout.** Add navigation to the layout from phase 1, and replace its placeholder style with the clinic's colours and type.
- [ ] **3. Home page.** `/` explains what the clinic is, in its own voice, and looks good on a phone and a desktop.

## Agents

- [ ] **4. Database.** One command creates the SQLite database and fills it with a few sample agents.
- [ ] **5. Agent list.** `/agents` lists the agents from the database.
- [ ] **6. Agent page.** Choosing an agent shows its details. An unknown agent shows a friendly "not found" page.

## Ailments and therapies

- [ ] **7. Ailment list.** `/ailments` lists sample ailments with short descriptions.
- [ ] **8. Therapy list.** `/therapies` lists sample therapies with their durations.
- [ ] **9. Ailment page.** Choosing an ailment shows the therapies that treat it.
- [ ] **10. Therapy page.** Choosing a therapy shows the ailments it treats.

## Booking

- [ ] **11. Role switch.** The header lets you act as staff or as a chosen agent, and remembers the choice.
- [ ] **12. Open slots.** A therapy page lists its available times from sample data.
- [ ] **13. Book an appointment.** An agent picks an ailment, therapy and slot, then sees a confirmation page. A slot that is already taken is refused with a clear message.
- [ ] **14. My appointments.** An agent sees its own upcoming and past appointments.
- [ ] **15. Cancel a booking.** An agent cancels an upcoming appointment, and the slot opens again.

## Staff dashboard

- [ ] **16. Upcoming appointments.** `/dashboard` shows staff every upcoming appointment in time order.
- [ ] **17. Manage an appointment.** Staff confirm, complete or cancel an appointment from the dashboard.
- [ ] **18. The day at a glance.** The dashboard shows today's appointment count and the most common ailments.

## Finish

- [ ] **19. Quality pass.** Check every page on a phone and a desktop, with a keyboard, and with empty or wrong data. Fix what is found.

The first version is complete here.

## Later, not yet planned

- Real sign-in and permissions, required before going online for real users
- Hosting, and a move to Postgres if it is needed
- An API so agents can book without a browser
- Staff editing of ailments, therapies and slots
- Anything new from Susan's full feature list
