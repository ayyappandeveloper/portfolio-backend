const express = require("express");
const router = express.Router();

// In-memory project data — replace with a DB query as your project grows
const projects = [
  {
    id: 1,
    title: "Udemy Clone Webpage",
    description:
      "Built a responsive Udemy clone using HTML and CSS, featuring modern UI design, course listings, and intuitive navigation. Focused on improving layout skills, responsiveness, and user experience.",
    tags: ["Html", "Css"],
    github:
      "https://github.com/ayyappandeveloper/Udemy-clone-webpage?tab=readme-ov-file",
    live: "https://ayyappandeveloper.github.io/Udemy-clone-webpage/",
    featured: true,
  },
  {
    id: 2,
    title: "Weather Reporting Webpage",
    description:
      "Developed a dynamic Movie App using React and Tailwind CSS with API integration to fetch real-time movie data. Users can browse, search, and view detailed information including ratings and release dates. Implemented a responsive, component-based UI with efficient data handling using asynchronous JavaScript.",
    tags: ["React", "Tailwind Css"],
    github: "https://github.com/ayyappandeveloper/Weather-report-application",
    live: "https://weather-report-webpage.vercel.app/",
    featured: true,
  },
  {
    id: 3,
    title: "Movie App",
    description:
      "Developed a dynamic Movie App using React and Tailwind CSS with API integration to fetch real-time movie data. Users can browse, search, and view detailed information including ratings and release dates. Implemented a responsive, component-based UI with efficient data handling using asynchronous JavaScript.",
    tags: [
      "React",
      "Tailwind CSS",
      "JavaScript",
      "API Integration",
      "Responsive Design",
    ],
    github: "https://github.com/ayyappandeveloper/movie_app",
    live: "https://movieapp-gold-ten.vercel.app/",
    featured: false,
  },
  {
    id: 4,
    title: "To do List webpage",
    description:
      "Built a To-Do List app using React and Tailwind CSS with features like add, edit, delete, and mark complete, focusing on state management and responsive UI.",
    tags: ["React", "Tailwind Css", "Javascript"],
    github: "https://github.com/johndoe/authkit",
    live: "https://to-do-list-webpage-beta.vercel.app/",
    featured: false,
  },
];

// GET /api/projects
router.get("/", (req, res) => {
  const { featured, tag } = req.query;

  let result = [...projects];

  if (featured === "true") {
    result = result.filter((p) => p.featured);
  }

  if (tag) {
    result = result.filter((p) =>
      p.tags.map((t) => t.toLowerCase()).includes(tag.toLowerCase()),
    );
  }

  res.json(result);
});

// GET /api/projects/:id
router.get("/:id", (req, res) => {
  const project = projects.find((p) => p.id === parseInt(req.params.id));
  if (!project) return res.status(404).json({ error: "Project not found" });
  res.json(project);
});

module.exports = router;
