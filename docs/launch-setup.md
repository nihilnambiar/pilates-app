# Lead engine: launch setup

The code is in place. These steps need the studio's own accounts.

## 1. Address (P1-3, P1-4)

The address is set in `src/config/address.js` and must match the Google Business Profile exactly. It appears in Find us, the footer, the landing pages, the structured data and the booking messages. `INSTAGRAM_URL` and `GOOGLE_REVIEWS_URL` are in `src/config/site.js`.

After deploying, run the home page through Google's Rich Results Test.

## 2. Tag Manager, GA4 and Meta Pixel (P0-1, P0-2)

1. Done: container `GTM-PFTQ7P5H` is set in `src/config/site.js`. It loads only on vigourpilates.com, not on previews or localhost.
2. Add a **Google tag** with the GA4 Measurement ID, firing on Initialization.
3. Add one **GA4 event** tag with the event name `{{Event}}`, on a Custom Event trigger that matches this regex:
   `^(trial_form_submit|whatsapp_click|call_click|quiz_start|quiz_complete|pricing_plan_click|directions_click)$`
   Pass `plan_name` and `link_location` as event parameters, using Data Layer Variables.
4. Add the **Meta Pixel** base code on All Pages (`PageView`), and a second tag, `fbq('track', 'Lead')`, on the Custom Event `trial_form_submit`.
5. In GA4, mark `trial_form_submit`, `whatsapp_click` and `call_click` as key events.
6. Test in GTM Preview, GA4 Realtime and Meta Events Manager, then **publish the container**.

| Event | Fires when | Parameters |
|---|---|---|
| `trial_form_submit` | The booking is saved | `session_date`, `session_time` |
| `whatsapp_click` | Any WhatsApp link is tapped | `link_location` |
| `call_click` | The phone number is tapped | `link_location` |
| `quiz_start` | The first quiz answer is chosen | |
| `quiz_complete` | The quiz result is requested | `contact_given` |
| `pricing_plan_click` | "Get Started" is clicked | `plan_name` |
| `directions_click` | "Get Directions" is clicked | `link_location` |

Use UTM links in the Instagram bio, the Google Business Profile and ads, for example
`https://vigourpilates.com/?utm_source=instagram&utm_medium=social&utm_campaign=bio`.

## 3. WhatsApp messages (P0-4)

Needs a WhatsApp Business Platform (Cloud API) number in Meta Business. A number that is active in the ordinary WhatsApp app may need migrating first, so consider a separate number.

Submit these as **Utility** templates in English (`en`). The names and the order of the variables must match.

- `trial_confirmation`: Hi {{1}}, your trial session at Vigour Pilates is booked for {{2}} at {{3}}. Address: {{4}}. Please arrive 5 minutes early. Reply here if you need to change it.
- `trial_reminder`: Hi {{1}}, a reminder that your trial session at Vigour Pilates is on {{2}} at {{3}}. Address: {{4}}. Reply here if you can't make it.
- `studio_new_trial`: New trial booking from {{1}}, phone {{2}}, for {{3}} at {{4}}. Please check the admin panel.

Then set `WHATSAPP_ACCESS_TOKEN` (a permanent system-user token), `WHATSAPP_PHONE_NUMBER_ID`, `STUDIO_WHATSAPP_NUMBER` and `CRON_SECRET` in Vercel.

Reminders go out daily at about 6 PM IST for the next day's trials (`vercel.json`, `/api/trial-reminders`). Until WhatsApp is configured, the studio still gets an email for every booking, and guests who gave an email get theirs.

## 4. Trial deposit (P1-9)

Set `TRIAL_DEPOSIT_INR`, for example `200`. After booking, guests see an optional UPI or card payment, and the admin panel shows paid or unpaid. It uses the existing Razorpay keys.

## 5. After deploying

- Submit `https://vigourpilates.com/sitemap.xml` in Search Console, then request indexing for each new page.
- Make one test booking and check the messages, the admin panel and the GA4 event.

## Adding a landing page

Add an entry to `src/content/landingPages.js`. The route, sitemap entry, metadata and footer link follow from it.
