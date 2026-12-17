export type Activity = {
  id: "tree" | "cookie" | "card" | "photo" | "nutcracker";
  name: string;
  navLabel: string;
  href: string;
  description: string;
  image: string;
  /** Tailwind bg class for the card's illustration plate. */
  plate: string;
};

export const activities: Activity[] = [
  {
    id: "tree",
    name: "Decorate Your Christmas Tree",
    navLabel: "Tree Studio",
    href: "/tree-studio",
    description: "Hang baubles, bells and lights, then crown it with a star.",
    image: "/images/card-tree.png",
    plate: "bg-mint",
  },
  {
    id: "cookie",
    name: "Gingerbread Cookie Studio",
    navLabel: "Cookie Studio",
    href: "/cookie-studio",
    description: "Pick a cookie, swirl on icing and add sweet candy faces.",
    image: "/images/card-cookie.png",
    plate: "bg-gold/45",
  },
  {
    id: "card",
    name: "Christmas Card Creator",
    navLabel: "Card Studio",
    href: "/card-studio",
    description: "Write a warm wish and dress it up with festive stickers.",
    image: "/images/card-card.png",
    plate: "bg-pink/55",
  },
  {
    id: "photo",
    name: "Christmas Photo Booth",
    navLabel: "Photo Booth",
    href: "/photo-booth",
    description: "Snap or upload a photo and add Santa hats and antlers.",
    image: "/images/card-photo.png",
    plate: "bg-ice",
  },
  {
    id: "nutcracker",
    name: "Decor your Nutcracker",
    navLabel: "Nutcracker",
    href: "/nutcracker-studio",
    description: "Dress a toy soldier part by part, then pin on medals and a drum.",
    image: "/images/card-nutcracker.png",
    plate: "bg-pink/40",
  },
];

export const navLinks = [
  { href: "/", label: "Home" },
  ...activities.map((a) => ({ href: a.href, label: a.navLabel })),
  { href: "/fun-corner", label: "Fun Corner" },
  { href: "/christmas-passport", label: "Passport" },
  { href: "/my-creations", label: "My Creations" },
];
