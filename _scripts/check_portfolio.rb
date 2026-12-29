# Run after Jekyll builds the site. On Windows, File.file? alone cannot catch
# a case mismatch between a URL and the path checked out on GitHub Pages.
require "cgi"
require "set"
require "uri"

site = ARGV.fetch(0, "_site")
files = IO.popen(%w[git ls-files -co --exclude-standard -z -- assets/img], &:read)
abort "Could not read the site's image paths from Git" unless $?.success?
images = files.force_encoding("UTF-8").split("\0").to_set

home = File.join(site, "index.html")
slugs = File.read(home, encoding: "UTF-8").scan(%r{href="[^"]*/portfolio/([^/"]+)/"}).flatten
pages = Dir.glob(File.join(site, "portfolio", "*", "index.html"))
generated = pages.map { |path| File.basename(File.dirname(path)) }
unless slugs.any? && slugs.sort == generated.sort
  abort "Each portfolio page must have one matching link on the homepage"
end

errors = []
[home, *pages].each do |page|
  html = File.read(page, encoding: "UTF-8")
  html.scan(%r{(?:src|href)="(?:[^"]*/)?(assets/img/[^"]+)"}).flatten.uniq.each do |url|
    path = URI::DEFAULT_PARSER.unescape(CGI.unescapeHTML(url))
    unless images.include?(path) && File.file?(File.join(site, path))
      errors << "#{page} references a missing or miscapitalized image: #{path}"
    end
  end
end

abort errors.join("\n") unless errors.empty?
puts "Checked #{pages.size} portfolio pages and their image paths."
