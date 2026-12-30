# Kijijini Africa website

A plain HTML, CSS and JavaScript site. There is nothing to install or build: Vercel serves these files as they are.

| To change | Edit |
| --- | --- |
| Homepage | `index.html` |
| Programme pages | `hospitality-training.html`, `grants-for-farmers.html`, `agrotourism.html` |
| Gallery albums | `js/albums.js`, with photos in `images/gallery/<album>/` |
| Colours, fonts, layout | `css/site.css` |
| Slides timer, tabs, forms | `js/site.js` |

Every change merged into `main` goes live automatically.

## How the forms work

The contact form and email links ask the visitor how to send their message to info@kijijini.africa: Gmail, Outlook, their email app, or copying the text. The site does not take payments or store anything.

## Still to add

- WhatsApp number (contact section of `index.html`)
- Pilot partner and training dates (pilot section of `index.html`)
- Date and place of the first meetup (`js/albums.js`)

## Next phase: donations

Everything that asks for money is hidden until payments are set up. The fund page is kept in `next-phase/`, which Vercel does not publish, and `/fund` sends visitors to the homepage.

To bring donations back:

1. Move `next-phase/fund.html` back to the main folder and connect the payment provider.
2. Remove the `/fund` redirect from `vercel.json`.
3. Restore the Donate button, giving banner, fund buttons, funder tab and funding card by undoing the commit "Hide everything that asks for money".

## Search engines

`vercel.json` keeps search engines away from the temporary `vercel.app` address, so **the site cannot appear on Google until it is on kijijini.africa**. Once the domain points here, these start working by themselves:

- the "do not index" rule stops applying, and each page names its kijijini.africa address as the official one
- `/about` and `/contact` from the old site lead to the matching sections
- `robots.txt` and `sitemap.xml` already use kijijini.africa addresses

On the day of the switch:

1. In Vercel, make `kijijini.africa` the main domain and set `www.kijijini.africa` to redirect to it.
2. Change the `og:image` address in every page from `kijijini-africa.vercel.app` to `kijijini.africa`.
3. Add the domain in Google Search Console and submit `https://kijijini.africa/sitemap.xml`.

When you add a page, give it its own title and description, add it to `sitemap.xml`, and copy one of the `Link` rules in `vercel.json`. When you add a gallery album, list its photos in `sitemap.xml`.

## Preview on your computer

Run `npx serve` in this folder.
