# Run after Jekyll builds the site. On Windows, File.file? alone cannot catch
# a case mismatch between a URL and the path checked out on GitHub Pages.
require "cgi"
require "json"
require "set"
require "uri"

site = ARGV.fetch(0, "_site")
files = IO.popen(%w[git ls-files -co --exclude-standard -z -- assets/img], &:read)
abort "Could not read the site's image paths from Git" unless $?.success?
images = files.force_encoding("UTF-8").split("\0").to_set

landing = File.join(site, "index.html")
home = File.join(site, "simple", "index.html")
galaxy = File.join(site, "galaxy", "index.html")
chooser = File.read(landing, encoding: "UTF-8")
%w[simple galaxy].each do |mode|
  abort "Missing link to #{mode} mode" unless chooser.include?(%(/#{mode}/"))
end
# A project may also be featured in the masthead. Count only grid cards here.
cards = File.read(home, encoding: "UTF-8").scan(/<a\b[^>]*class="portfolio-link"[^>]*>/)
slugs = cards.filter_map { |card| card[%r{href="[^"]*/portfolio/([^/"]+)/"}, 1] }
pages = Dir.glob(File.join(site, "portfolio", "*", "index.html"))
generated = pages.map { |path| File.basename(File.dirname(path)) }
unless slugs.any? && slugs.size == cards.size && slugs.sort == generated.sort
  abort "Each portfolio page must have one matching link in Simple mode"
end

# Check the data as delivered to Galaxy, including the HTML rendered by Jekyll.
payload = File.read(galaxy, encoding: "UTF-8")[%r{<script type="application/json" id="portfolio-data">(.*?)</script>}m, 1]
abort "Missing Galaxy project data" unless payload
data = JSON.parse(payload)
projects = data.fetch("projects")
unless projects.map { |p| p.fetch("slug") }.sort == generated.sort
  abort "Galaxy and Simple must include the same projects"
end
projects.each do |project|
  slug = project.fetch("slug")
  count = project.fetch("body").scan('<figure class="project-image">').size + 1
  page = File.join(site, "portfolio", slug, "index.html")
  html = File.read(page, encoding: "UTF-8")
  abort "Gallery mismatch for #{slug}" unless html.scan('<figure class="project-image">').size == count
  abort "Missing return link for #{slug}" unless html.include?("/simple/#project-#{slug}")
  cover = data.fetch("order").fetch(slug, 0)
  next if cover == "thumbnail" && !project.dig("caption", "thumbnail").to_s.empty?
  next if cover == "header" || (cover.is_a?(Integer) && cover.between?(0, count - 1))
  abort "Invalid Galaxy cover for #{slug}"
end

errors = []
[landing, home, galaxy, *pages].each do |page|
  html = File.read(page, encoding: "UTF-8")
  if page != landing && html.match?(%r{(?:src|href)="assets/})
    errors << "#{page} has a relative asset URL that would resolve inside a subdirectory"
  end
  html.scan(%r{(?:src|href)="(?:[^"]*/)?(assets/img/[^"]+)"}).flatten.uniq.each do |url|
    path = URI::DEFAULT_PARSER.unescape(CGI.unescapeHTML(url))
    unless images.include?(path) && File.file?(File.join(site, path))
      errors << "#{page} references a missing or miscapitalized image: #{path}"
    end
  end
end

abort errors.join("\n") unless errors.empty?
puts "Checked both modes, #{pages.size} project pages, galleries and image paths."
