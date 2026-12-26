import cleaning from "@/assets/cleaning.webp";
import farm from "@/assets/farm.webp";
import flours from "@/assets/flours.webp";
import harvest from "@/assets/harvest.webp";
import jaggeryBlock from "@/assets/jaggery-block.webp";
import jowar from "@/assets/jowar.webp";
import kitchen from "@/assets/kitchen.webp";
import processing from "@/assets/processing.webp";
import turDal from "@/assets/tur-dal.webp";

export const storyStages = [
  {
    title: "Farm Sourcing",
    text: "It begins in the field, with farmers who follow natural farming practices and care for the health of their soil. We build honest, direct sourcing relationships with them.",
    image: farm,
    alt: "Farmland with ripening millet crops in warm evening light",
  },
  {
    title: "Harvesting",
    text: "Grains and crops are harvested at the appropriate maturity, when they are ready, so their natural character is carried through to the kitchen.",
    image: harvest,
    alt: "Bundles of mature wheat and millet ears with a sickle",
  },
  {
    title: "Cleaning & Grading",
    text: "The harvest is cleaned and carefully selected. We keep processing to a minimum, so what reaches you stays close to how it left the farm.",
    image: cleaning,
    alt: "A woven winnowing tray of cleaned grains beside sorted pulses",
  },
  {
    title: "Traditional Processing",
    text: "Stone milling for flours, Lakdi Ghana wooden pressing for oils, and traditional jaggery preparation. Slower methods, chosen with care.",
    image: processing,
    alt: "A traditional wooden oil press with oil dripping into a steel vessel",
  },
  {
    title: "Kitchen Essentials",
    text: "Grains, pulses, oils and jaggery, packed in everyday sizes and ready for the meals your family cooks each day.",
    image: kitchen,
    alt: "A kitchen shelf with jars of dals and grains, a bottle of oil and a bowl of jaggery",
  },
];

export const processingShowcase = [
  {
    title: "Wholesome Grains & Millets",
    text: "Bajra, jowar, unpolished Indrayani rice and khapli wheat, cleaned and graded with minimal processing.",
    image: jowar,
    alt: "A bowl of jowar grains",
    category: "grains-millets",
  },
  {
    title: "Traditional Flours",
    text: "Flours from traditional stone milling. They will join the collection soon.",
    image: flours,
    alt: "A stone hand mill with freshly ground flour",
    category: "flours-staples",
  },
  {
    title: "Unrefined Jaggery",
    text: "Natural jaggery prepared the traditional way, offered as syrup, powder, cubes and blocks.",
    image: jaggeryBlock,
    alt: "A block of natural jaggery with sugarcane",
    category: "natural-jaggery",
  },
  {
    title: "Farm-Sourced Pulses",
    text: "Gavran mung, tur and chana, as split dals and as whole legumes, sourced from the farmers we work with.",
    image: turDal,
    alt: "A bowl of tur dal",
    category: "pulses",
  },
  {
    title: "Traditional Cold-Pressed Oils",
    text: "Coconut, safflower, sunflower and groundnut oils, extracted on the Lakdi Ghana, the traditional wooden press.",
    image: processing,
    alt: "A traditional wooden oil press",
    category: "cold-pressed-oils",
  },
];

export const vision =
  "To source authentic grains, millets, pulses, jaggery, and cold-pressed oils while preserving their natural flavor and nutritional character, and to support farming communities that prioritize soil health and responsible agriculture.";

export const mission =
  "To partner with farmers following natural farming practices and bring thoughtfully sourced food staples to family kitchens through honest sourcing, clean processing, traditional milling, and cold pressing.";
