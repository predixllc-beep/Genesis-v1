"use client";

import { useState } from "react";

const CATEGORIES = ["Crypto", "Politics", "Sports", "AI", "Economy", "World"];

export default function MarketCategories() {
  const [active, setActive] = useState("Crypto");

  return (
    <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar pb-2">
      {CATEGORIES.map((category) => (
        <button
          key={category}
          onClick={() => setActive(category)}
          className={`px-5 py-2 rounded-full font-medium whitespace-nowrap transition-all ${
            active === category
              ? "bg-theme-primary text-white shadow-lg shadow-theme-primary/25"
              : "bg-bg-surface text-text-secondary hover:text-text-primary hover:bg-border-color"
          }`}
        >
          {category}
        </button>
      ))}
    </div>
  );
}
