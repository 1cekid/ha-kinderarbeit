import { ChildCard } from "./child-card";
import { ChildCardEditor } from "./child-card-editor";
import { Countdown } from "./countdown";
import { registerCard } from "./ha";
import { ParentCard } from "./parent-card";
import { ProofPhoto } from "./photo";

const german = navigator.language.startsWith("de");

if (!customElements.get("kinderarbeit-child-card-editor"))
  customElements.define("kinderarbeit-child-card-editor", ChildCardEditor);
if (!customElements.get("kinderarbeit-photo"))
  customElements.define("kinderarbeit-photo", ProofPhoto);
if (!customElements.get("kinderarbeit-countdown"))
  customElements.define("kinderarbeit-countdown", Countdown);

registerCard(
  {
    type: "kinderarbeit-child-card",
    name: "Kinderarbeit",
    description: german
      ? "Die Stempelkarte eines Kindes: Aufgaben, Schwarzes Brett und der Tag."
      : "A child's punch card: tasks, notice board and the day.",
    preview: true,
    documentationURL: "https://github.com/1cekid/ha-kinderarbeit",
  },
  ChildCard,
);

registerCard(
  {
    type: "kinderarbeit-parent-card",
    name: german ? "Kinderarbeit für Eltern" : "Kinderarbeit for parents",
    description: german
      ? "Freigaben, Kinder, Aufgaben, Vorlagen, Shop und Einstellungen."
      : "Approvals, children, tasks, templates, shop and settings.",
    preview: true,
    documentationURL: "https://github.com/1cekid/ha-kinderarbeit",
  },
  ParentCard,
);
