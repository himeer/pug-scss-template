# Pug & SCSS Template

A minimal Express.js template for building multi-page sites with Pug templates and SCSS styles.

Both Pug and SCSS are **compiled on the fly**: after editing any `.pug` or `.scss` file, just refresh the browser — there is no manual rebuild command, watch task, or build step.

Feel free to fork this repository and use it as a boilerplate for any new project.

## Requirements

- Node.js 20 or newer (the server uses `import.meta.dirname` and Express 5 wildcard routes)

## Getting started

```bash
npm install
npm start
```

Then open <http://localhost:3000>. The port can be changed with the `PORT` environment variable.

## How it works

- `index.js` starts an Express 5 server on the port from the `PORT` environment variable (3000 by default).
- A request to `/css/<name>.css` is compiled from `scss/<name>.scss` with the `sass` package **on every request**, so SCSS edits appear after a plain refresh.
- A request to `/<page>` renders `views/pages/<page>.pug` through Pug **on every request**, so Pug edits also appear after a plain refresh. Nested paths resolve automatically: `/about/team` renders `views/pages/about/team/index.pug`. View caching only kicks in when `NODE_ENV=production`.
- Absolute includes (`/layout/...`, `/widgets/...`) are resolved relative to `views/`.
- Every template gets a `currentPath` variable with the current URL path — handy for highlighting the active menu item.
- Files inside `static/` are served as-is (images, fonts, client scripts, etc.).

## Project structure

```
.
├── index.js                  # Express server with on-the-fly Pug + SCSS compilation
├── scss/
│   ├── partials/
│   │   └── _variables.scss   # SCSS partial imported by style.scss
│   └── style.scss            # Main stylesheet, served as /css/style.css
├── static/                   # Static assets, served from the root URL
└── views/
    ├── layout/
    │   └── default.pug       # Common page layout (head, header, footer, blocks)
    ├── pages/
    │   └── index.pug         # Home page, extends the layout
    └── widgets/
        └── example-card.pug  # Example of a reusable Pug mixin
```

## Adding a page

Create `views/pages/about.pug`:

```pug
extends /layout/default.pug

block title
  | About

block body-main
  main.main
    h1.main__title About us
```

The page is immediately available at <http://localhost:3000/about> — no route registration, no rebuild.

## Adding styles

Link a stylesheet from the layout and create the matching SCSS file:

| SCSS file            | URL in HTML                    |
|----------------------|--------------------------------|
| `scss/style.scss`    | `<link href="/css/style.css">` |
| `scss/form.scss`     | `<link href="/css/form.css">`  |

Shared values belong in `scss/partials/` and are pulled in with `@use "partials/variables" as *;`.

## Adding a mixin

Create `views/widgets/<name>.pug` with a mixin, `include` it from a page, and call it with attributes and block content:

```pug
mixin alert(text)
  .alert(class!=attributes.class)= text
```

```pug
include /widgets/alert.pug

+alert("Something happened").main__alert
```

## License

[MIT](LICENSE)
