import { describe, expect, it } from "vitest";
import { translateText } from "@/client/localization";

describe("match localization", () => {
  it("keeps French as the source language", () => {
    expect(translateText("Votre proie", "fr")).toBe("Votre proie");
  });

  it("translates match controls into English and Spanish", () => {
    expect(translateText("Votre proie", "en")).toBe("Your prey");
    expect(translateText("Lancer une partie", "es")).toBe("Iniciar partida");
  });

  it("translates the interface into Arabic", () => {
    expect(translateText("Langue", "ar")).toBe("اللغة");
    expect(translateText("Reprendre", "ar")).toBe("استئناف");
  });

  it("translates desert species names in all supported languages", () => {
    expect(translateText("Fennec", "en")).toBe("Fennec");
    expect(translateText("Aigle royal", "en")).toBe("Golden eagle");
    expect(translateText("Gerboise", "es")).toBe("Jerbo");
    expect(translateText("Aigle royal", "ar")).toBe("العقاب الذهبي");
  });

  it("translates player role selection and opponent instructions", () => {
    expect(translateText("Votre camp", "en")).toBe("Your side");
    expect(translateText("Votre prédateur", "es")).toBe("Tu depredador");
    expect(translateText("Proie contrôlée par l'IA", "ar")).toBe("فريسة يتحكم بها الذكاء الاصطناعي");
    expect(translateText("Adversaire contrôlé par l'IA", "en")).toBe("AI-controlled opponent");
    expect(translateText("Traquez la proie et empêchez-la d'atteindre le refuge.", "en"))
      .toBe("Hunt the prey and stop it reaching the refuge.");
  });

  it("translates the AI detection warning", () => {
    expect(translateText(", vous êtes repéré", "en")).toBe(", spotted");
    expect(translateText(", vous êtes repéré", "es")).toBe(", te han visto");
    expect(translateText(", vous êtes repéré", "ar")).toBe("، تم رصدك");
  });

  it("translates directional instinct and scent cues", () => {
    expect(translateText("Instinct : danger", "en")).toBe("Instinct: danger");
    expect(translateText("Flair : odeur nette", "es")).toBe("Olfato: rastro claro");
    expect(translateText("Flair : odeur faible, direction incertaine", "ar"))
      .toBe("الشم: رائحة ضعيفة والاتجاه غير مؤكد");
    expect(translateText(", tout près", "en")).toBe(", very close");
  });

  it("translates match result statistics", () => {
    expect(translateText("Durée : ", "en")).toBe("Duration: ");
    expect(translateText("Faim du prédateur : ", "es")).toBe("Hambre del depredador: ");
    expect(translateText("Distance minimale : ", "ar")).toBe("أقصر مسافة: ");
  });

  it("translates composed match messages without changing species names", () => {
    expect(translateText("Gazelle a rejoint le refuge.", "en")).toBe("Gazelle reached the refuge.");
  });
});
