/********************************************************************************
*  WEB322 – Assignment 05
* 
*  I declare that this assignment is my own work in accordance with Seneca's
*  Academic Integrity Policy:
* 
*  https://www.senecacollege.ca/about/policies/academic-integrity-policy.html
* 
*  Name: Shirish Lama   Student ID: 143293231   Date: ____________________
*
*  Published URL: ___________________________________________________________
*
********************************************************************************/

require("dotenv").config();
const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 8080;

// Views & static
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use("/public", express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));

// Data layer
const data = require("./modules/projects");

// Expose current path for navbar active state
app.use((req, res, next) => {
  res.locals.page = req.path;
  next();
});

/* ------------------------------ ROUTES ---------------------------------- */

// Home with Featured Projects (fixes `featured` undefined)
app.get("/", async (req, res) => {
  try {
    const projects = await data.getAllProjects();
    const featured = projects.sort(() => 0.5 - Math.random()).slice(0, 3);
    res.render("index", { title: "Home", featured, page: req.path });
  } catch (err) {
    console.error("Home route error:", err);
    res.render("index", { title: "Home", featured: [], page: req.path });
  }
});

// Projects list (+ optional sector filter via ?sector=Name)
app.get("/solutions/projects", async (req, res) => {
  try {
    const projects = req.query.sector
      ? await data.getProjectsBySector(req.query.sector)
      : await data.getAllProjects();

    res.render("projects", {
      title: "Projects",
      projects,
      query: req.query,
      page: req.path,
    });
  } catch (err) {
    console.error("Projects list error:", err);
    res.render("500", {
      message: `I'm sorry, but we have encountered the following error: ${err}`,
    });
  }
});

// Add Project (form)
app.get("/solutions/addProject", async (req, res) => {
  try {
    const sectors = await data.getAllSectors();
    res.render("addProject", { title: "Add Project", sectors, page: req.path });
  } catch (err) {
    console.error("Add form error:", err);
    res.render("500", {
      message: `I'm sorry, but we have encountered the following error: ${err}`,
    });
  }
});

// Add Project (submit)
app.post("/solutions/addProject", async (req, res) => {
  try {
    await data.addProject(req.body);
    res.redirect("/solutions/projects");
  } catch (err) {
    console.error("Add submit error:", err);
    res.render("500", {
      message: `I'm sorry, but we have encountered the following error: ${err}`,
    });
  }
});

// Edit Project (form)
app.get("/solutions/editProject/:id", async (req, res) => {
  try {
    const [project, sectors] = await Promise.all([
      data.getProjectById(parseInt(req.params.id, 10)),
      data.getAllSectors(),
    ]);
    res.render("editProject", {
      title: `Edit Project - ${project.title}`,
      project,
      sectors,
      page: "",
    });
  } catch (err) {
    console.error("Edit form error:", err);
    res.status(404).render("404", { message: err, page: "" });
  }
});

// Edit Project (submit)
app.post("/solutions/editProject", async (req, res) => {
  try {
    const { id, ...payload } = req.body;
    await data.editProject(parseInt(id, 10), payload);
    res.redirect("/solutions/projects");
  } catch (err) {
    console.error("Edit submit error:", err);
    res.render("500", {
      message: `I'm sorry, but we have encountered the following error: ${err}`,
    });
  }
});

// Delete Project
app.get("/solutions/deleteProject/:id", async (req, res) => {
  try {
    await data.deleteProject(parseInt(req.params.id, 10));
    res.redirect("/solutions/projects");
  } catch (err) {
    console.error("Delete error:", err);
    res.render("500", {
      message: `I'm sorry, but we have encountered the following error: ${err}`,
    });
  }
});

// Project Details page
app.get("/solutions/project/:id", async (req, res) => {
  try {
    const project = await data.getProjectById(parseInt(req.params.id, 10));
    res.render("project", { title: project.title, project, page: "" });
  } catch (err) {
    console.error("Detail error:", err);
    res.status(404).render("404", { message: "Project not found", page: "" });
  }
});

// About page
app.get("/about", (req, res) => {
  res.render("about", { title: "About", page: req.path });
});

// 404 last
app.use((req, res) => {
  res.status(404).render("404", { message: "Page Not Found", page: req.path });
});

/* --------------------------- START SERVER ------------------------------- */

data
  .initialize()
  .then(() => {
    app.listen(PORT, () =>
      console.log(`Server running on http://localhost:${PORT}`)
    );
  })
  .catch((err) => {
    console.error("Failed to initialize app:", err);
    process.exit(1);
  });
