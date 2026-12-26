import { ChildCard } from "./child-card";
import { registerCard } from "./ha";

registerCard(
  {
    type: "kinderarbeit-child-card",
    name: "Kinderarbeit",
    description: navigator.language.startsWith("de")
      ? "Die Stempelkarte eines Kindes: Aufgaben, Schwarzes Brett und der Tag."
      : "A child's punch card: tasks, notice board and the day.",
    preview: true,
    documentationURL: "https://github.com/1cekid/ha-kinderarbeit",
  },
  ChildCard,
);
