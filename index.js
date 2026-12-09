import express from "express";
import fs from "fs";
import path from "path";
import * as sass from "sass";

const app = express();
const root = import.meta.dirname;

app.set("view engine", "pug");
app.set("views", path.join(root, "views"));
app.locals.basedir = path.join(root, "views"); // Base dir for Pug absolute includes

app.use(express.static(path.join(root, "static")));

// Rejects URL paths containing special "." or ".." segments
function hasUnsafeSegments(relativePath) {
  return relativePath
    .split("/")
    .some((segment) => segment === "." || segment === "..");
}

// Compiles scss/<name>.scss to CSS on every request to /css/<name>.css
app.get("/css/*path.css", (req, res, next) => {
  const relativePath = req.params.path.join("/");

  if (hasUnsafeSegments(relativePath)) return next(); // Fall back to 404

  const scssPath = path.join(root, "scss", relativePath + ".scss");

  if (fs.existsSync(scssPath)) {
    try {
      const result = sass.compile(scssPath);
      res.type("text/css").send(result.css);
      return;
    } catch (err) {
      return next(err); // Passes Sass syntax errors to Express error handler
    }
  }

  next(); // Fall back to static files
});

function renderPageIfExists(res, page) {
  if (
    fs.existsSync(path.join(import.meta.dirname, "views/pages", page + ".pug"))
  ) {
    res.render(path.join("pages", page));
    return true;
  } else {
    return false;
  }
}

// Renders views/pages/<page>.pug (or views/pages/<page>/index.pug) for /<page> on every request
app.get("/{*path}", (req, res, next) => {
  const relativePath = req.params.path?.join("/") ?? "";

  if (hasUnsafeSegments(relativePath)) return next(); // Fall back to 404

  // Provide current url path (e.g. /article) to all Pug templates
  res.locals.currentPath = req.baseUrl + req.path;

  if (renderPageIfExists(res, relativePath)) return;
  if (renderPageIfExists(res, path.join(relativePath, "index"))) return;

  next(); // Fall back to static files
});

app.listen(process.env.PORT || 3000);
