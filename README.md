# koachlearn.com

The Koach Learn website, as one site:

- `/`: the Koach Learn website (`front/`, the site SanshTech built, kept as it is), with what `front/kl-courses.js` adds:
  - the real courses on every category page, in 10 languages, each with "Start this course" and "Study with Kyro";
  - a "Browse every course" band on the home and Catalog pages;
  - "Courses" and "Prices" in the menu.
- `/courses`: the full course list in 10 languages, with search and topics.
- `/courses/prices.html`: prices by country, and for organizations.

`/courses` comes from [koachlearn-catalog](https://github.com/tateron004-oss/koachlearn-catalog). Its course data is rebuilt from Koach Learn's own public course list each time this site is built.

## Preview on your computer

```
git clone https://github.com/tateron004-oss/koachlearn-catalog catalog
node catalog/build/build-data.js
node build/assemble.js front catalog/site dist
node build/serve.js        # http://localhost:4319
```

## Going live on koachlearn.com (once the domain's DNS is in our Cloudflare account)

1. In this repository, Settings → Pages: set the source to GitHub Actions, and the custom domain to `koachlearn.com`.
2. In Cloudflare DNS for koachlearn.com, point the website, and only the website, here. Keep every other record as it is (dashboard, email, server):
   - `koachlearn.com`: A records 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153 (DNS only);
   - `www`: CNAME `tateron004-oss.github.io` (DNS only).
3. Run "Build and publish koachlearn.com", then turn on its push and hourly triggers.
4. Turn on "Enforce HTTPS" in Settings → Pages once GitHub has issued the certificate.
