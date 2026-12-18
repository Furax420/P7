import { describe, expect, it } from "vitest";
import { CreateContactSchema } from "./contactModel";

describe("Validation d’un nouveau contact", () => {
  const contactValide = {
    firstName: "Camille",
    lastName: "Martin",
    email: "camille@example.test",
  };

  it("accepte un contact valide", () => {
    const resultat = CreateContactSchema.safeParse(contactValide);

    expect(resultat.success).toBe(true);
  });

  it("refuse une adresse e-mail invalide", () => {
    const resultat = CreateContactSchema.safeParse({
      ...contactValide,
      email: "adresse-invalide",
    });

    expect(resultat.success).toBe(false);
  });
});
