# vectosens

## Contact form

The Vercel function at `api/contact.js` sends contact form messages through
[Resend](https://resend.com/). Configure these environment variables in the
Vercel project settings:

- `RESEND_API_KEY`: a Resend API key.
- `CONTACT_FROM_EMAIL`: a sender address on a domain verified with Resend.
- `CONTACT_TO_EMAIL`: the inbox that should receive messages.

Add the same variables to an uncommitted `.env.local` file for local testing.
Run the app with `vercel dev` so the Vercel API function is available; `npm run
dev` starts Vite only.
