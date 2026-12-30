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

The site's address is https://kijijini.africa, and `www.kijijini.africa` redirects to it. `vercel.json` keeps search engines away from the `vercel.app` addresses so Google does not list the site twice.

When you add a page, give it its own title and description, add it to `sitemap.xml`, and copy one of the `Link` rules in `vercel.json`. When you add a gallery album, list its photos in `sitemap.xml`.

## Photos

After adding gallery photos, run `python3 tools/shrink-gallery.py` to make the small copies the page shows. Browsers keep images for a week, so when you replace a photo, give the new file a new name.

## Preview on your computer

Run `npx serve` in this folder.
