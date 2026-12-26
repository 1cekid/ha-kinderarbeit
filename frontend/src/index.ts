import { DeviceTestCard } from "./device-test-card";
import { registerCard } from "./ha";

registerCard(
  {
    type: "kinderarbeit-device-test-card",
    name: "Kinderarbeit Gerätetest",
    description: "Prüft Sound, Vorlesen und Foto auf diesem Gerät.",
  },
  DeviceTestCard,
);
