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

Open `http://localhost:3000`. The first start creates `data/agentclinic.db` with sample data. To start again from the sample data, stop the server and delete the `data` folder.

`npm run validate` runs the typecheck, the tests and the build. The project's plans and decisions are in [specs](specs/).
