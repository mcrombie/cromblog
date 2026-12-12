import { archivistArt } from "@/content/archivist-art";
import { gameArt } from "@/content/game-art";

export type BlogSlug =
  | "archivist-vi-refactoring-and-refinement"
  | "site-security-ii"
  | "azhora-iv"
  | "archivist-v-updating-the-corpus"
  | "site-security-i"
  | "cradle-of-the-empire-ii-the-paperback"
  | "azhora-iii"
  | "trying-linux-again"
  | "azhora-ii"
  | "doodle-lab-ii"
  | "azhora-game"
  | "archivist-iv-demo"
  | "doodle-lab"
  | "clio"
  | "crombot-one"
  | "cromonsters"
  | "simulating-civilizations-iv"
  | "an-auspicious-august"
  | "archivist-iii-lowering-latency"
  | "evaluator-also-has-to-be-evaluated"
  | "archivist-elegant-context-window"
  | "primeproofing-beyond-vibe-coding"
  | "building-an-llm-from-scratch"
  | "revisiting-roots-of-civilization"
  | "ai-april"
  | "make-believe-may"
  | "simulating-civilizations-ii"
  | "interactive-phoneme-chart"
  | "simulating-civilizations-iii"
  | "cradle-of-the-empire";

export type BlogSeriesSlug = "site-security" | "azhora" | "rebuilding-old-apps" | "simulating-civilizations";

export type BlogSeries = {
  slug: BlogSeriesSlug;
  title: string;
};

export type BlogPostImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
  unoptimized?: boolean;
  objectPosition?: string;
  objectFit?: "cover" | "contain";
};

export type BlogPostBase = {
  slug: BlogSlug;
  title: string;
  subtitle?: string;
  href: string;
  updateDates?: string[];
  readTime: string;
  summary: string;
  series?: BlogSeriesSlug;
  image?: BlogPostImage;
};

export type PublishedBlogPost = BlogPostBase & {
  status?: "published";
  date: string;
};

export type DraftBlogPost = BlogPostBase & {
  status: "draft";
};

export type BlogPost = PublishedBlogPost | DraftBlogPost;

export const blogSeriesOrder: BlogSeriesSlug[] = [
  "site-security",
  "azhora",
  "rebuilding-old-apps",
  "simulating-civilizations"
];

export const blogSeries: Record<BlogSeriesSlug, BlogSeries> = {
  "site-security": {
    slug: "site-security",
    title: "Site Security"
  },
  azhora: {
    slug: "azhora",
    title: "Azhora"
  },
  "rebuilding-old-apps": {
    slug: "rebuilding-old-apps",
    title: "Rebuilding Old Apps"
  },
  "simulating-civilizations": {
    slug: "simulating-civilizations",
    title: "Simulating Civilizations"
  }
};

export const blogOrder: BlogSlug[] = [
  "archivist-vi-refactoring-and-refinement",
  "site-security-ii",
  "azhora-iv",
  "archivist-v-updating-the-corpus",
  "site-security-i",
  "cradle-of-the-empire-ii-the-paperback",
  "azhora-iii",
  "trying-linux-again",
  "azhora-ii",
  "doodle-lab-ii",
  "azhora-game",
  "archivist-iv-demo",
  "doodle-lab",
  "crombot-one",
  "clio",
  "cromonsters",
  "simulating-civilizations-iv",
  "an-auspicious-august",
  "archivist-iii-lowering-latency",
  "evaluator-also-has-to-be-evaluated",
  "archivist-elegant-context-window",
  "primeproofing-beyond-vibe-coding",
  "building-an-llm-from-scratch",
  "cradle-of-the-empire",
  "simulating-civilizations-iii",
  "interactive-phoneme-chart",
  "simulating-civilizations-ii",
  "make-believe-may",
  "revisiting-roots-of-civilization",
  "ai-april"
];

export const blogPosts = {
  "archivist-vi-refactoring-and-refinement": {
    slug: "archivist-vi-refactoring-and-refinement",
    title: "Archivist VI: Refactoring and Refinement",
    href: "/cromblog/archivist-vi-refactoring-and-refinement",
    status: "published",
    date: "December 12, 2026",
    readTime: "3 min read",
    summary:
      "Making Archivist’s code easier to understand, teaching it the book’s structure, and refining its reliability while keeping its scope manageable.",
    image: {
      src: "/cromblog/archivist-vi-refactoring-and-refinement/thumbnail-v1.webp",
      alt: "Pencil-and-ink illustration of a large history manuscript connected by a green ribbon to six organized, tabbed volumes, with a contents outline and brass magnifying glass on a wooden desk.",
      width: 1672,
      height: 941,
      unoptimized: true
    }
  },
  "site-security-ii": {
    slug: "site-security-ii",
    title: "Securing CromBlog II: Upgrading Next.js",
    href: "/cromblog/site-security-ii",
    status: "published",
    date: "November 5, 2026",
    readTime: "3 min read",
    series: "site-security",
    summary:
      "Upgrading CromBlog from Next.js 13 to Next.js 16, testing the migration, and deploying the updated website with no known production dependency vulnerabilities.",
    image: {
      src: "/cromblog/site-security-ii/thumbnail-v1.webp",
      alt: "Pencil-and-ink illustration of a laptop displaying a green shield, brass padlock, upward arrow, and the number 16, with a completed checklist and screwdriver on a fern-framed wooden desk.",
      width: 1672,
      height: 941,
      unoptimized: true
    }
  },
  "azhora-iv": {
    slug: "azhora-iv",
    title: "Azhora IV: From Development to Deployment",
    href: "/cromblog/azhora-iv",
    status: "published",
    date: "November 4, 2026",
    readTime: "3 min read",
    series: "azhora",
    summary:
      "Simplifying Azhora’s launcher, preparing its public release, and making the game a more presentable part of my software development portfolio before moving on.",
    image: {
      src: "/cromblog/azhora-iv/ambron.jpg",
      alt: "In-game view of Ambron’s palace, stone towers, city walls, and harbor in Azhora.",
      width: 1920,
      height: 1080,
      unoptimized: true
    }
  },
  "archivist-v-updating-the-corpus": {
    slug: "archivist-v-updating-the-corpus",
    title: "Archivist V: Updating the Corpus",
    href: "/cromblog/archivist-v-updating-the-corpus",
    status: "published",
    date: "November 3, 2026",
    readTime: "3 min read",
    summary:
      "Bringing Archivist into step with the published first edition: extracting the PDF, rebuilding the search corpus, and verifying its page references.",
    image: {
      src: "/cromblog/archivist-v-updating-the-corpus/thumbnail-v1.webp",
      alt: "Pencil-and-ink illustration of an open history book, matching landscape index cards, and a brass magnifying glass on a lamplit library desk.",
      width: 1672,
      height: 941,
      unoptimized: true
    }
  },
  "site-security-i": {
    slug: "site-security-i",
    title: "Securing CromBlog: A Day of Cybersecurity with Codex",
    href: "/cromblog/site-security-i",
    status: "published",
    date: "November 2, 2026",
    readTime: "5 min read",
    series: "site-security",
    summary:
      "A one-day security review of CromBlog with Codex: narrowing an API proxy, improving Git exclusions for sensitive files, and testing the changes.",
    image: {
      src: "/cromblog/site-security-i/thumbnail-v1.webp",
      alt: "Pencil-and-ink illustration of a laptop displaying a shield, with a checklist, magnifying glass, and hourglass on a wooden desk framed by ferns.",
      width: 1672,
      height: 941,
      unoptimized: true
    }
  },
  "cradle-of-the-empire-ii-the-paperback": {
    slug: "cradle-of-the-empire-ii-the-paperback",
    title: "Cradle of the Empire II: The Paperback",
    href: "/cromblog/cradle-of-the-empire-ii-the-paperback",
    status: "published",
    date: "October 30, 2026",
    readTime: "8 min read",
    summary:
      "In many ways, making the physical book has been an entirely different undertaking from writing it.",
    image: {
      src: "/cromblog/cradle-of-the-empire-ii-the-paperback/wraparound-cover.webp",
      alt: "Full wraparound paperback cover of Cradle of the Empire: A Big History of Virginia, showing the back cover, spine, and front cover.",
      width: 2400,
      height: 1606,
      unoptimized: true
    }
  },
  "azhora-iii": {
    slug: "azhora-iii",
    title: "Azhora III: The Lizeem War",
    href: "/cromblog/azhora-iii",
    status: "published",
    date: "October 23, 2026",
    readTime: "4 min read + demo",
    series: "azhora",
    summary:
      "Focusing Azhora on the Lizeem War as a first coherent campaign and proof of concept, and reflecting on a month of working with coding agents.",
    image: {
      src: "/cromblog/azhora-iii/teresod-ogre-refuge.webp",
      alt: "In-game capture of brown-robed Teresod confronting an ogre in Azhora’s misty Spirit and Time Realm.",
      width: 1920,
      height: 1080,
      unoptimized: true
    }
  },
  "trying-linux-again": {
    slug: "trying-linux-again",
    title: "Omarchy: Giving Linux Another Try",
    href: "/cromblog/trying-linux-again",
    status: "published",
    date: "October 13, 2026",
    readTime: "4 min read",
    summary:
      "A $100 refurbished laptop, an installation more tedious than anticipated, and twenty minutes a day: giving Linux another chance with Omarchy.",
    image: {
      src: "/cromblog/trying-linux-again/thumbnail-v1.webp",
      alt: "Retro-style illustration of a laptop with two tiled windows on a writing desk, with a USB stick beside it.",
      width: 1672,
      height: 941,
      unoptimized: true
    }
  },
  "azhora-ii": {
    slug: "azhora-ii",
    title: "Azhora II: Time, Space, and Demos",
    href: "/cromblog/azhora-ii",
    status: "published",
    date: "October 7, 2026",
    readTime: "5 min read + five videos",
    series: "azhora",
    summary:
      "Five demo videos of Azhora, then back to basics: time and space complexity, a reorganized codebase, and a five-region sandbox before taking on the whole continent.",
    // Rendered from the game by the offline recorder: Minora with the mountains behind it.
    image: {
      src: "/cromblog/azhora-ii/minora.jpg",
      alt: "The white-walled city of Minora and its Guild tower in Azhora, with mountains rising behind it.",
      width: 1920,
      height: 1080
    }
  },
  "doodle-lab-ii": {
    slug: "doodle-lab-ii",
    title: "Doodle Lab II: The Doodles Strike Back",
    subtitle: "How My Own Drawings Took Down My Website",
    href: "/cromblog/doodle-lab-ii",
    status: "published",
    date: "October 5, 2026",
    readTime: "4 min read",
    summary:
      "How a gallery of notebook drawings ran through my image-optimization allowance, what two AIs helped me figure out, and the fix that brought the site back.",
    image: {
      src: "/cromblog/doodle-lab-ii/innocent-culprit.webp",
      alt: "A pleased-looking notebook dog beside a toppled computer monitor, with loose doodle drawings spilling from its screen.",
      width: 1536,
      height: 1024,
      unoptimized: true
    }
  },
  "azhora-game": {
    slug: "azhora-game",
    title: "Azhora: Building a 3D Adventure Game",
    href: "/cromblog/azhora-game",
    status: "published",
    date: "September 28, 2026",
    updateDates: ["September 28, 2026"],
    readTime: "4 min read + gameplay and full prompt",
    series: "azhora",
    summary:
      "Speaking Azhora into existence: voice-to-text game development with Codex and Claude, an old world of lore, and a 10,000-word prompt.",
    // In-game capture: azhora-game/tests/artifacts/developer-dragon-lotharn-wide.jpg.
    image: {
      src: "/cromblog/azhora-game/developer-dragon-east-lotharn.jpg",
      alt: "The player riding a green dragon between the forested cliffs of the East Lotharn Mountains in Azhora.",
      width: 1920,
      height: 1040
    }
  },
  "archivist-iv-demo": {
    slug: "archivist-iv-demo",
    title: "Archivist IV: The Demo",
    href: "/cromblog/archivist-iv-demo",
    date: "September 16, 2026",
    readTime: "1 min read · plus a 2-minute demo",
    summary:
      "Finally showing off what Archivist can do and how fast, after a round of interface tweaks to make the screen less busy and more intuitive.",
    image: {
      src: "/cromblog/archivist-iv-demo/archivist-demo-poster.jpg",
      alt: "Archivist's opening screen: an engraved oak beside the Cradle of the Empire title, a question box, and four starter questions.",
      width: 1920,
      height: 1080
    }
  },
  "doodle-lab": {
    slug: "doodle-lab",
    title: "Doodle Lab: Fusing Five Years of Doodling into a Web Art Gallery",
    href: "/cromblog/doodle-lab",
    status: "published",
    date: "September 15, 2026",
    readTime: "3 min read",
    summary:
      "What I thought would be a quick and fun project break grew into one of my most interesting and original programming projects so far: turning years of notebook doodles into my own little art world.",
    image: {
      src: "/cromblog/doodle-lab/from-a-line-a-world.png",
      alt: "Notebook drawings unfold into a richly illustrated world of floating forests and curious characters.",
      width: 1672,
      height: 941
    }
  },
  "clio": {
    slug: "clio",
    title: "Clio: Playing History",
    href: "/cromblog/clio",
    date: "September 9, 2026",
    readTime: "2 min read · plus the original prompt and demo",
    summary:
      "After Cromonsters, another game-making experiment: Clio, a strategy prototype about guiding a small band of people through history, inspired by Civilization, Humankind and Total War.",
    image: gameArt.clio
  },
  "crombot-one": {
    slug: "crombot-one",
    title: "Crombot One: From a Starter Kit to My First Robot",
    href: "/cromblog/crombot-one",
    date: "September 10, 2026",
    readTime: "2 min read · plus demos",
    summary:
      "How a drone sighting led me to build Crombot One, what my first Arduino rover has taught me, and the experiments I want to try next.",
    image: {
      src: "/cromblog/crombot-one/thumbnail-shell-drawing-v1.png",
      alt: "Graphite pencil drawing of Crombot One in his box shell, with an LED matrix, paired ultrasonic sensors, and two wheels",
      width: 1672,
      height: 941
    }
  },
  "cromonsters": {
    slug: "cromonsters",
    title: "Cromonsters!",
    href: "/cromblog/cromonsters",
    date: "September 7, 2026",
    readTime: "3 min read · plus prompts and videos",
    summary:
      "It occurred to me while hiking how relatively simple the original Game Boy Pokémon game was and that it would probably be trivially easy to rebuild the mechanics with modern AI agent programming.",
    image: gameArt.cromonsters
  },
  "simulating-civilizations-iv": {
    slug: "simulating-civilizations-iv",
    title: "Simulating Civilizations IV",
    href: "/cromblog/simulating-civilizations-iv",
    date: "September 2, 2026",
    readTime: "4 min read",
    series: "simulating-civilizations",
    summary:
      "A live Clashvergence demo, a more grounded narrative generator, and an evaluation that established determinism while exposing the cost of auditing large simulated worlds.",
    image: {
      src: "/cromblog/simulating-civilizations-iv/clashvergence-turn25-gameplay.webp",
      alt: "Clashvergence at turn 25, with five factions across a hex map beside simulation controls and a generated history",
      width: 1600,
      height: 800,
      unoptimized: true,
      objectFit: "contain"
    }
  },
  "an-auspicious-august": {
    slug: "an-auspicious-august",
    title: "An Auspicious August",
    href: "/cromblog/an-auspicious-august",
    date: "September 1, 2026",
    readTime: "4 min read",
    summary:
      "Following August’s auspices from Roman bird signs to birdwatching, Crombot 1.0, Signal September, and a late-blooming sunflower.",
    image: {
      src: "/cromblog/auspicious-august-and-a-signal-september/sunflower-bloom-only-poster.png",
      alt: "Hand-tinted nineteenth-century botanical engraving of a fully open sunflower",
      width: 1024,
      height: 1024,
      objectPosition: "50% 36%"
    }
  },
  "archivist-iii-lowering-latency": {
    slug: "archivist-iii-lowering-latency",
    title: "Archivist III: Lowering Latency",
    href: "/cromblog/archivist-iii-lowering-latency",
    date: "August 15, 2026",
    readTime: "6 min read",
    summary:
      "Archivist's first evaluation left it with a 54.4-second median latency. Moving the evidence bookkeeping out of the model and into application code — and routing social questions away from retrieval entirely — brought casual replies to a 3.59-second median and grounded answers to 19.3 seconds.",
    image: archivistArt.latency
  },
  "evaluator-also-has-to-be-evaluated": {
    slug: "evaluator-also-has-to-be-evaluated",
    title: "Archivist II: Evaluating the RAG...and the Evaluator",
    href: "/cromblog/evaluator-also-has-to-be-evaluated",
    date: "August 14, 2026",
    readTime: "7 min read",
    summary:
      "Archivist's first frozen evaluation ran against a held-out gold set of 37 questions. Retrieval almost always found something relevant but rarely found everything an answer needed — and the decomposition instrument meant to score those answers returned invalid results for 27 of 37 of them.",
    image: archivistArt.evaluation
  },
  "archivist-elegant-context-window": {
    slug: "archivist-elegant-context-window",
    title: "Archivist: Crafting an Elegant Context Window",
    href: "/cromblog/archivist-elegant-context-window",
    date: "July 30, 2026",
    readTime: "6 min read",
    summary:
      "Archivist answers questions about Cradle of the Empire from the book itself, citing passages back to the typeset edition. Building it meant deciding what belongs in a context window — and then testing that decision against a mode that simply hands the model the whole manuscript.",
    image: archivistArt.context
  },
  "primeproofing-beyond-vibe-coding": {
    slug: "primeproofing-beyond-vibe-coding",
    title: "Primeproofing: Beyond Vibe Coding",
    href: "/cromblog/primeproofing-beyond-vibe-coding",
    date: "July 22, 2026",
    readTime: "6 min read",
    summary:
      "Moving beyond vibe coding through primeproofing: combining context engineering with output validation, then testing the process with mygrep and the Clio civilization simulation.",
    image: {
      src: "/cromblog/primeproofing-beyond-vibe-coding/primeproofing-michael-no-vest.webp",
      alt: "Engraving-style illustration of Michael Crombie in a grid flannel, drawing a glowing blue map by candlelight",
      width: 1200,
      height: 671,
      unoptimized: true,
      objectPosition: "35% 50%"
    }
  },
  "building-an-llm-from-scratch": {
    slug: "building-an-llm-from-scratch",
    title: "Building an LLM from Scratch",
    href: "/cromblog/building-an-llm-from-scratch",
    date: "July 9, 2026",
    readTime: "5 min read",
    summary:
      "Working through Sebastian Raschka's book turned LLMs from something magical into something mechanical: tokenizers, tensor shapes, training loops, fine-tuning, evaluation, and a codebase that became a map.",
    image: {
      src: "/cromblog/building-an-llm-from-scratch/llm-from-scratch.jpg",
      alt: "Wood engraving of hands stitching glowing thread between a mechanical brain and an anatomical brain",
      width: 1600,
      height: 896
    }
  },
  "cradle-of-the-empire": {
    slug: "cradle-of-the-empire",
    title: "Cradle of the Empire: The Ebook",
    href: "/cromblog/cradle-of-the-empire",
    date: "July 4, 2026",
    readTime: "2 min read",
    summary:
      "After four years of work, the history book I have wanted to write since childhood is complete, and the ebook edition is ready to order. Print and hardcover editions are on the way.",
    image: {
      src: "/cromblog/cradle-of-the-empire/cover.jpg",
      alt: "Cover art for Cradle of the Empire: A Big History of Virginia, showing a great oak on a riverbank with tall ships passing on the water beyond",
      width: 1792,
      height: 2688
    }
  },
  "simulating-civilizations-iii": {
    slug: "simulating-civilizations-iii",
    title: "Simulating Civilizations III",
    href: "/cromblog/simulating-civilizations-iii",
    date: "June 30, 2026",
    readTime: "12 min read",
    series: "simulating-civilizations",
    summary:
      "Integrating Clashvergence and World Builder on the Azhora map, with Koppen climate and map-linked lore. Two example runs — one single-civilization, one staged eight-civilization arrival — show a reworked narrative generator that positions a Boueni-descended chronicler inside the world.",
    image: {
      src: "/cromblog/simulating-civilizations-iii/azhora-450-turn.png",
      alt: "World Builder simulation view showing Azhora at turn 450",
      width: 1920,
      height: 1080
    }
  },
  "interactive-phoneme-chart": {
    slug: "interactive-phoneme-chart",
    title: "Rebuilding an Interactive Phoneme Chart",
    href: "/cromblog/interactive-phoneme-chart",
    date: "June 4, 2026",
    readTime: "3 min read",
    series: "rebuilding-old-apps",
    summary:
      "Revisiting an early IPA chart: cleaning up the data model, adding seven real languages with historical context, and introducing five constructed languages from the Azhora worldbuilding project.",
    image: {
      src: "/cromblog/interactive-phoneme-chart/upgraded-phoneme-chart.png",
      alt: "The upgraded Interactive Phoneme Chart showing the IPA Atlas view with language sidebar",
      width: 1400,
      height: 860
    }
  },
  "simulating-civilizations-ii": {
    slug: "simulating-civilizations-ii",
    title: "Simulating Civilizations II",
    href: "/cromblog/simulating-civilizations-ii",
    date: "May 29, 2026",
    readTime: "4 min read",
    series: "simulating-civilizations",
    summary:
      "Building a hex-map World Builder app compatible with Clashvergence — giving each simulated history a more believable stage.",
    image: {
      src: "/cromblog/simulating-civilizations-ii/hex-simulation.gif",
      alt: "Animated hex map showing a Clashvergence simulation running on a World Builder map",
      width: 998,
      height: 612,
      unoptimized: true
    }
  },
  "make-believe-may": {
    slug: "make-believe-may",
    title: "Make-Believe May",
    href: "/cromblog/make-believe-may",
    date: "May 15, 2026",
    readTime: "5 min read",
    summary:
      "Pivoting from AI coding experiments to fiction writing and fantasy worldbuilding—and asking whether code and language models can help turn specific fictional premises into structured, believable worlds.",
    image: {
      src: "/cromblog/simulating-civilizations-ii/azhora-map.png",
      alt: "The Azhora continent map used for worldbuilding",
      width: 1916,
      height: 1050
    }
  },
  "revisiting-roots-of-civilization": {
    slug: "revisiting-roots-of-civilization",
    title: "Simulating Civilizations",
    href: "/cromblog/revisiting-roots-of-civilization",
    date: "April 29, 2026",
    updateDates: ["April 30th, 2026"],
    readTime: "3 min read",
    series: "simulating-civilizations",
    summary:
      "Returning to an old civilization-simulation idea with a new AI-assisted system for factions, territories, political economy, and generated histories.",
    image: {
      src: "/cromblog/revisiting-roots/polity-fertile-crescent.gif",
      alt: "Animated Root of Civilization simulation showing settlements forming along rivers",
      width: 900,
      height: 620,
      unoptimized: true
    }
  },
  "ai-april": {
    slug: "ai-april",
    title: "Rebuilding a Chess App in the Age of AI",
    href: "/cromblog/ai-april",
    date: "April 27, 2026",
    readTime: "2 min read",
    series: "rebuilding-old-apps",
    summary:
      "Revisiting an old chess app as an exercise in AI-assisted development, and asking what it means when a machine can do in seconds what uses to take days.",
    image: {
      src: "/chess-gameplay.gif",
      alt: "Animated chess gameplay on the rebuilt React chess board",
      width: 480,
      height: 480,
      unoptimized: true
    }
  }
} satisfies Record<BlogSlug, BlogPost>;

export function isPublishedPost(post: BlogPost): post is PublishedBlogPost {
  return post.status !== "draft";
}

export function isDraftPost(post: BlogPost): post is DraftBlogPost {
  return post.status === "draft";
}

export const publishedBlogOrder: BlogSlug[] = blogOrder.filter((slug) =>
  isPublishedPost(blogPosts[slug])
);

export const draftBlogOrder: BlogSlug[] = blogOrder.filter((slug) =>
  isDraftPost(blogPosts[slug])
);
