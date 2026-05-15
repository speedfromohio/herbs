import ashwagandha from "@/assets/ashwagandha.jpg";
import tulsi from "@/assets/tulsi.jpg";
import aloevera from "@/assets/aloevera.jpg";
import neem from "@/assets/neem.jpg";
import moringa from "@/assets/moringa.jpg";
import brahmi from "@/assets/brahmi.jpg";
import giloy from "@/assets/giloy.jpg";

export type Product = {
  id: string;
  name: string;
  price: number;
  image: string;
  tagline: string;
};

export const products: Product[] = [
  { id: "ashwagandha", name: "Ashwagandha", price: 349, image: ashwagandha, tagline: "Stress relief & vitality" },
  { id: "tulsi", name: "Tulsi", price: 199, image: tulsi, tagline: "Holy basil immunity booster" },
  { id: "aloevera", name: "Aloe Vera", price: 249, image: aloevera, tagline: "Skin & digestion support" },
  { id: "neem", name: "Neem Powder", price: 179, image: neem, tagline: "Pure detox & skin care" },
  { id: "moringa", name: "Moringa", price: 299, image: moringa, tagline: "Superfood multivitamin" },
  { id: "brahmi", name: "Brahmi", price: 329, image: brahmi, tagline: "Memory & focus enhancer" },
  { id: "giloy", name: "Giloy", price: 269, image: giloy, tagline: "Natural immunity booster" },
];
