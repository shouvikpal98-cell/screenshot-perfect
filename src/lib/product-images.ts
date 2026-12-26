/**
 * Temporary ingredient imagery, kept apart from product data.
 *
 * A product's own photographs (uploaded in the admin area) always win. Until then the
 * product falls back to the picture mapped to its slug here, then to a neutral
 * placeholder drawn by <SmartImage>. Replacing a picture never touches a layout.
 */
import bajra from "@/assets/bajra.webp";
import chanaDal from "@/assets/chana-dal.webp";
import chanaWhole from "@/assets/chana-whole.webp";
import coconutOil from "@/assets/coconut-oil.webp";
import flours from "@/assets/flours.webp";
import groundnutOil from "@/assets/groundnut-oil.webp";
import indrayaniRice from "@/assets/indrayani-rice.webp";
import jaggeryBlock from "@/assets/jaggery-block.webp";
import jaggeryCubes from "@/assets/jaggery-cubes.webp";
import jaggeryPowder from "@/assets/jaggery-powder.webp";
import jaggerySyrup from "@/assets/jaggery-syrup.webp";
import jowar from "@/assets/jowar.webp";
import khapliWheat from "@/assets/khapli-wheat.webp";
import mungDal from "@/assets/mung-dal.webp";
import mungWhole from "@/assets/mung-whole.webp";
import redTur from "@/assets/red-tur.webp";
import safflowerOil from "@/assets/safflower-oil.webp";
import sunflowerOil from "@/assets/sunflower-oil.webp";
import turDal from "@/assets/tur-dal.webp";

const temporaryProductImages: Record<string, string> = {
  "residue-free-gavran-mung-dal": mungDal,
  "residue-free-gavran-tur-dal": turDal,
  "residue-free-gavran-chana-dal": chanaDal,
  "residue-free-gavran-mung": mungWhole,
  "residue-free-gavran-red-tur": redTur,
  "residue-free-chana-harbara": chanaWhole,
  "cold-pressed-coconut-oil": coconutOil,
  "cold-pressed-safflower-oil": safflowerOil,
  "cold-pressed-sunflower-oil": sunflowerOil,
  "cold-pressed-groundnut-oil": groundnutOil,
  "residue-free-gavran-bajra": bajra,
  "residue-free-jamkhed-jowar": jowar,
  "residue-free-unpolished-indrayani-rice": indrayaniRice,
  "residue-free-khapli-emmer-wheat": khapliWheat,
  "natural-jaggery-syrup": jaggerySyrup,
  "natural-jaggery-powder": jaggeryPowder,
  "natural-jaggery-cubes": jaggeryCubes,
  "natural-jaggery-block": jaggeryBlock,
};

const temporaryCategoryImages: Record<string, string> = {
  pulses: turDal,
  "whole-legumes": mungWhole,
  "grains-millets": jowar,
  "cold-pressed-oils": groundnutOil,
  "natural-jaggery": jaggeryBlock,
  "flours-staples": flours,
};

type HasImages = { slug: string; images: string[] };

/** All pictures for a product; empty when nothing is available (the UI then shows a placeholder). */
export function productImages(product: HasImages): string[] {
  if (product.images.length > 0) return product.images;
  const fallback = temporaryProductImages[product.slug];
  return fallback ? [fallback] : [];
}

export function productImage(product: HasImages): string {
  return productImages(product)[0] ?? "";
}

export function categoryImage(category: { slug: string; imageUrl: string | null }): string {
  return category.imageUrl || temporaryCategoryImages[category.slug] || "";
}
