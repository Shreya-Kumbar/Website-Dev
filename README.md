# Dev Computer • Sitamarhi

## Local preview
Install Node.js 24. Extract the ZIP, open this folder in VS Code and run npm ci followed by npm run dev. Open http://localhost:3000. Without Supabase, the catalog shows illustrations only. No default administrator exists.

## Connect an empty Supabase project
1. In Authentication disable public signups and anonymous sign-ins. Create a confirmed email/password account for the owner using the project dashboard. Use a unique strong password.
2. Run schema.sql once in SQL Editor. Then substitute the owner's actual Auth UUID and run
   insert into public.profiles(id,role) values ('OWNER_UUID','admin');
   Keep profile writes restricted to SQL administrators. Delete this row to revoke access.
3. Copy .env.example to .env.local. Enter your Supabase project URL and publishable key, and set NEXT_PUBLIC_SITE_URL to your origin without trailing slash. Never put database passwords or service role keys here. Restart the development server.
4. Open /admin/ and sign in. Create products with the final selling price in INR. Discount is a display percentage, already included in that price. Blank price means contact the shop. Select In stock and Published independently. Draft rows are private. Photo URLs are public even on drafts. Only upload approved product photos. Removing references does not delete files from Storage. Remove unused photos manually after checking references.
5. Test with one draft and one published product. Verify anonymous users cannot read drafts or write to products, categories or storage. Check non-admin access separately. Confirm editing, unpublishing and mobile enquiry links. Public pages can cache for one minute plus regeneration time. Use unique category names. Move products before deleting their category. Images are stored as an ordered URL array on products. The dashboard combines management screens at /admin/.

## Go live
Use a commercial Next.js server host with Node 24 and HTTPS. Push the extracted source to a private GitHub repository without .env.local. Import the repository into the host, configure the same three variables, attach the client's domain and deploy with npm ci, npm run build and npm start (or the host's Next.js preset). Keep PREVIEW unset. PREVIEW=1 is a frozen static demo only. Rebuild after changing environment variables. Confirm the shop's phone, WhatsApp, map pin, opening hours, product photos, prices, warranty, EMI terms and stock with the owner. No review quotes were supplied.

## Google
Have the owner claim or verify the existing listing at https://business.google.com/ and add the public HTTPS website URL. Confirm store name, category, pin, address, hours and phone match the website. Add real photographs. Verify the domain at https://search.google.com/search-console/ using Google's DNS record. Submit sitemap.xml, inspect the homepage and published product URLs and request indexing. Check the public pages at https://search.google.com/test/rich-results and monitor indexing. Local visibility depends in part on customer distance, relevance and prominence. No ranking is guaranteed.

## Laptop options
For an existing project run laptop-update.sql once in the Supabase SQL Editor before updating the website. New installations use schema.sql alone. Use the screen size band for filtering and enter the exact diagonal in Specifications. Use Other storage for additional drives. The suggested generations are editable.

## Reviews
New databases use schema.sql alone. Existing installations run reviews.sql once, after laptop-update.sql. Reviews are public only after the owner approves them under Admin → Reviews. Submissions do not verify purchases. Add abuse prevention and rate limiting before public launch. In the private preview, submit and moderate in the same browser. Sample prices and details are taken from the supplied screenshots and disappear when Supabase is enabled.

## Offers and repairs
Existing databases need offers.sql once in Supabase SQL Editor. For a new installation use only schema.sql. Use /admin → Offers & repairs to edit the homepage banner, link a published product, and set the repair desk status independently from retail hours. Status is manual and remains until changed. Stock buttons and visibility are independent. The separate downloadable poster has the original shop phone printed on it. Replace it if the phone changes.

## Laptop database
database/DevComputer.sqlite is a portable offline catalog. Open it in DB Browser for SQLite. Browse catalog for combined information, edit laptops for device details, inventory for local shop data and photos for WebP images. One row represents one model configuration. Keep a unique id per configuration. The 267 laptop entries include 46 brands and five external reference prices. Series and older models are included as references. They have no confirmed store prices or stock.

The Next.js website uses Supabase for shared data. It does not write directly to the offline SQLite file. New installations use schema.sql. Existing sites already running the previous repairs version use laptop-fields.sql only. Optionally run database/drafts.sql in Supabase SQL Editor to add 267 unpublished laptop records. To regenerate the import after updating SQLite use Node 24 and run node database/export-drafts.mjs. This adds new SKUs only and never updates existing SKUs. The import omits reference prices, example warranties and generated images. Upload genuine photos in the admin editor, verify each configuration and set its price, stock and visibility before publishing.
Preview illustrations: the 267 laptop records use 35 shared illustrative images. These are not manufacturer photos. The SQLite photos table includes each image. The Supabase draft importer deliberately skips sample images.

## Deploy from GitHub
Import adityaraj3532/Website-Dev on Netlify, choose main as the production branch and leave builds enabled. netlify.toml sets the production Next.js build. Leave PREVIEW unset. Set NEXT_PUBLIC_SITE_URL to the final HTTPS domain when available. Without Supabase this is a demonstration catalog with example products and local-only owner changes. Verify inventory and configure Supabase before advertising the site.

The working SQLite file is ignored by Git. To recreate the offline example database from the repository, run node database/init.mjs from the project root with Node 24.
