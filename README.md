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
