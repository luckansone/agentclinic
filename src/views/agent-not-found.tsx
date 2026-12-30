import { Layout } from "./layout.js";

export function AgentNotFound() {
  return (
    <Layout title="Agent not found">
      <h1>Agent not found</h1>
      <p>
        No agent here goes by that number. <a href="/agents">See all agents</a>
      </p>
    </Layout>
  );
}
