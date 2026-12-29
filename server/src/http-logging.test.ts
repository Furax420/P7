import { once } from "node:events";
import { afterEach, expect, it, vi } from "vitest";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

it("journalise les réponses HTTP 200 et 404 en JSON", async () => {
  vi.stubEnv("PORT", "0");
  const journal = vi.spyOn(console, "log").mockImplementation(() => {});
  const { server } = await import("./index");

  try {
    if (!server.listening) {
      await once(server, "listening");
    }

    const adresse = server.address();
    if (!adresse || typeof adresse === "string") {
      throw new Error("Impossible de trouver le port de test");
    }

    const cas = [
      { path: "/api/health", status: 200 },
      { path: "/api/elk-test-inexistant", status: 404 },
    ];

    for (const { path, status } of cas) {
      journal.mockClear();

      const reponse = await fetch(`http://localhost:${adresse.port}${path}`);
      await reponse.text();

      expect(reponse.status).toBe(status);
      expect(journal).toHaveBeenLastCalledWith(expect.any(String));

      const [ligne] = journal.mock.lastCall ?? [];
      expect(JSON.parse(String(ligne))).toMatchObject({
        service: "backend",
        method: "GET",
        path,
        status,
        duration_ms: expect.any(Number),
      });
    }
  } finally {
    const fermeture = once(server, "close");
    server.close();
    await fermeture;
  }
});
