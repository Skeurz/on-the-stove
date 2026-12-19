This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.js`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Shop downloads

The shop is available at `/shop`. Its free PDF listings are defined in
`app/shop/products.js`, with the finished files in `public/downloads/`:

- Christmas Party Bites
- Christmas Sweets and Treats

Both are available as direct downloads. A listing with a null `downloadUrl`
remains marked "Coming soon" until its PDF is supplied.

To publish a download:

1. Put the finished PDF in `public/downloads/` (create the folder if needed).
2. Update its title, description and cover label in `app/shop/products.js`.
3. Set its `downloadUrl` to the public path, such as
   `/downloads/kitchen-download-01.pdf`.

The listing then shows a free PDF download link using the browser's `download`
attribute, with no checkout or sign-up. Files in `public/downloads/` are public;
only add the PDFs intended for visitors. Commit the PDF and listing update
together so they deploy together.

## Google tag

The site uses Google tag `G-JZX1JYEXZY` through `app/components/GoogleTag.js`.
It loads once, after the visitor accepts analytics cookies in the existing
cookie banner. A declined or missing choice does not load the Google script.
The choice is remembered in `localStorage` and shared between open tabs.

This follows the current Google tag installation snippet (`gtm.js` and the
`gtag('js', ...)` initialization). Destinations and measurement settings,
including page views on browser history changes, are managed in Google’s tag
and Analytics interfaces. No additional manual page-view events are sent.

After deployment, use Google Tag Assistant or Analytics Realtime to verify
events arrive for consenting visitors; this requires access to the Google
property. Local checks do not confirm receipt in that property.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
