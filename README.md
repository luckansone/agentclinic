# AgentClinic

## Input from stakeholders

- Mary in engineering wants a reliable site with a popular stack based on TypeScript, giving agents and staff a dashboard for easy access.
- Susan in product has a set of features about agents and their ailments, therapies, and booking appointments.
- Steve in marketing wants an attractive site that works well with a modern browser.

## Run it

You need Node.js 26. With `nvm`, run `nvm install` in this folder first.

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. The first start creates `data/agentclinic.db` with sample data. Staff add and edit agents, ailments and therapies from the dashboard.

To start again from the sample data, run `npm run reset`. It replaces everything in the database, without asking, and also works while the server is running.

`npm run validate` runs the typecheck, the tests and the build. `npm run accessibility` scans every page in Chrome; set `CHROME_PATH` if Chrome is not in its usual place. The project's plans and decisions are in [specs](specs/).
