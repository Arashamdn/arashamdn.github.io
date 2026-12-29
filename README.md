# Arash Ahmadian’s portfolio

Jekyll builds [arashamdn.github.io](https://arashamdn.github.io/) from this repository. GitHub Actions publishes successful builds from `main`.

## Portfolio modes

The [landing page](index.html) links to [Simple](simple/index.md) and [Galaxy](galaxy/index.html). Both modes read the same project files and profile data. The original `/portfolio/<slug>/` addresses still work. Old homepage bookmarks such as `/#timeline` open the corresponding Simple section.

Galaxy uses the rendered project figures for its galleries. The order of the slugs in [the Galaxy sequence](_data/galaxy.yml) determines the order within each discipline. A new project appears first automatically. To place it elsewhere, add its slug in the desired position. Use `thumbnail` to share the Simple grid cover, `0` for the main image, `1` for the first additional image, or `header` for the site header. The gallery keeps its original images regardless of the cover.

The [Galaxy entry script](assets/js/galaxy.js) combines the files in [the Galaxy includes](_includes/galaxy/) when Jekyll builds the site. Its [stylesheet and background images](assets/galaxy/) are separate from the Simple theme.

## Adding a project

1. Copy [Roostar Café](_portfolio/21_roostar.md) into a new Markdown file in `_portfolio/`. Pick a unique lowercase `slug` for the public address `/portfolio/<slug>/`. Keep that slug stable if the title changes.
2. Set the title, year, disciplines, credits and project details. Use a quoted year or range, such as `"2024"` or `"2022–2024"`. The grid sorts by starting year. Set `disciplines: [Architecture, Urban Design]` to list the same project in both filters. The other available labels are Interiors, Research and Fabrication.
3. Store originals in `assets/img/portfolio/` and a square WebP cover in `assets/img/previews/`. Update `image`, its pixel dimensions, `alt` and `caption.thumbnail`. Use forward slashes and match Git’s capitalization exactly.
4. Write the description in Markdown. For each additional photo or drawing, copy a `project-image.html` include. Its `src` links to the original. An optional `preview` points to a lighter copy for the page.

The shared page layout is in `_layouts/project.html`. The profile text and timeline live in `_data/sitetext.yml`. The email address and Galaxy phone number come from `_config.yml`.

## Checking changes

With Ruby and Bundler installed, run `bundle install` once. Run `bundle exec jekyll serve` to preview changes at [localhost](http://127.0.0.1:4000/).

Run `bundle exec jekyll build` and then `ruby _scripts/check_portfolio.rb` to check both modes, project links, gallery counts and image filenames. In GitHub Desktop, include the new Markdown file, original images and previews in the same commit.
