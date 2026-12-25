# maorshabat15.github.io

The index page of the public Maor DataLabs projects: https://maorshabat15.github.io/

- `site/index.html` is the whole page, in English and Hebrew. The Google Search Console tag goes between the two marked comments in `<head>`. One tag verifies this address and every site under it.
- `site/robots.txt` counts for all sites under this address, so it lists the sitemap of each one. Add a line for every new site.

`npm test` checks the page. Every push to `main` tests and publishes `site/`.
