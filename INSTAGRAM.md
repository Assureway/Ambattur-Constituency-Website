# Showing @tndipr posts in "Official latest announcements"

Every 30 minutes a small job on Supabase asks Meta for the newest public posts of
[@tndipr](https://www.instagram.com/tndipr/), copies the photo, caption, date and link, and the website shows them.
You do not need access to the @tndipr account. You read it through your own Instagram account.

Never put the access token, app secret or `CRON_SECRET` in the website code, in `VITE_...` variables, or in a chat or email.

## Part 1: Meta (do this first, then test)

1. Switch an Instagram account you own to **Business** or **Creator** (Instagram app, Settings, account type).
2. Create a Facebook Page, or use one you manage, and link that Instagram account to it.
3. At <https://developers.facebook.com/apps> create an app of type **Business** and add Instagram with **Facebook Login**.
4. Open <https://developers.facebook.com/tools/explorer>, choose your app, and generate a **User token** with:
   `instagram_basic`, `instagram_manage_insights`, `pages_read_engagement`, `pages_show_list`
   (add `ads_read` if you manage the Page through Business Manager).
5. In the Explorer, run `me/accounts?fields=name,instagram_business_account`.
   The number under `instagram_business_account` is your `IG_USER_ID`.
6. Test it from the project folder:

       read -s META_ACCESS_TOKEN && export META_ACCESS_TOKEN     # paste the token, press Enter
       IG_USER_ID=your-number node scripts/test-instagram.mjs

   "It works" and a list of posts means you can go on. "Meta refused" shows the reason; stop there and sort it out first.

### A token that lasts
The Explorer token stops working within hours. For the live site use one of these:
- **System user token** (Meta Business settings, Users, System users): can be set to never expire. Best for this job.
- **Long-lived user token**: lasts about 60 days, then somebody must replace it. Quickest to get: Tools, Access Token Debugger,
  paste the Explorer token, Debug, then Extend Access Token.

If the token stops working, the website keeps showing the last saved posts, but no new ones arrive.

## Part 2: Supabase

1. Create a project (Mumbai region) and run `supabase/schema.sql` in the SQL editor, if not done already.
2. Make up a long random password for the job: `openssl rand -hex 32`. This is `CRON_SECRET`.
3. Put the function online (`YOUR-REF` is the project reference in the dashboard address):

       npx supabase login
       npx supabase functions deploy sync-instagram --remote=YOUR-REF --use-api

4. In the dashboard, under Edge Functions, Secrets, add `IG_USER_ID`, `META_ACCESS_TOKEN`, `CRON_SECRET`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` and `CLOUDINARY_SECRET_KEY` (the photos are kept in Cloudinary).
5. Open `supabase/instagram.sql`, replace the two values marked CHANGE in the SQL editor (not in the saved file), and run it.
6. Posts appear within 30 minutes. If not, look at Edge Functions, sync-instagram, Logs.

## Part 3: the website

Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env` (on Render: in the dashboard) and rebuild.
Until posts arrive, the sample announcements stay on show.

## How a caption becomes a card
- First line: title. The lines after it: description. Lines of @names and #tags are left out.
- Captions stay in the language they were written in; the language switch does not translate them.
- Videos without a cover photo show the state emblem and link to Instagram.
- Posts from the last 7 days are kept. Older ones are deleted with their photos at every run (every 30 minutes); in a quiet week the newest 6 stay.
  To change this, edit `DAYS` and `LEAST` in `supabase/functions/sync-instagram/index.ts` and put the function online again.
- A recent post deleted on Instagram is also removed here.
