# Kijijini Africa website

A plain HTML, CSS and JavaScript site. There is nothing to install or build: Vercel serves these files as they are.

| To change | Edit |
| --- | --- |
| Homepage | `index.html` |
| Gallery albums | `js/albums.js`, with photos in `images/gallery/<album>/` |
| Fund page | `fund.html` |
| Colours, fonts, layout | `css/site.css` |
| Slides timer, tabs, forms | `js/site.js` |

Every change merged into `main` goes live automatically.

## How the forms work

The contact form and the fund page open the visitor's own email app with a message to info@kijijini.africa filled in. The site does not take payments or store anything.

## Still to add

- Online payments, Paybill number and bank details (`fund.html`)
- WhatsApp number (contact section of `index.html`)
- Pilot budget, partner and training dates (pilot and partner sections of `index.html`)
- Date and place of the first meetup (`js/albums.js`)

## Search engines

`vercel.json` keeps search engines away from the temporary `vercel.app` address. The rule stops applying by itself once the site is on kijijini.africa.

## Preview on your computer

Run `npx serve` in this folder.
