# Hosted college demonstration

The supplied render.yaml targets a single free Render web service. Use this configuration only for fictional examples. Local npm run demo still uses its own separate data and supports registration.

1. Push the contents of this folder to the root of an empty private GitHub repository. Check that render.yaml and package.json are at the root. Never commit .env, .demo-data or credentials.
2. Create a free Atlas cluster or use a dedicated database on an existing compatible cluster. Create a database user with readWrite only on scrapgo_college. Copy the driver connection URI and insert /scrapgo_college before the query string. URL-encode the password. Use the service outbound addresses in Atlas network access. If these addresses appear only after creating the service, configure them then retry the deployment.
3. Create a Render Blueprint from that repository. Check the plan is Free before applying. Supply MONGODB_URI and a private DEMO_PASSWORD of 12–72 ASCII characters with no surrounding spaces in Render's secret fields. Keep the password for the presenter only. The initial sample accounts share this password, including admin. Changing the environment variable later does not rotate existing account hashes.
4. The Blueprint sets COLLEGE_DEMO=true for the server. Startup seeds missing records on the dedicated database. The default origin comes from RENDER_EXTERNAL_URL. If using a custom domain, set APP_ORIGIN to its full HTTPS origin with no trailing slash. Check trusted proxy configuration before sharing widely.
5. Verify /health returns ready true, open /rates, check registration is blocked and sign in with separate browser profiles. Follow Demo.md. Never enter real names, phone numbers, photos or payments. Free hosting can take time to wake, so open the site before the presentation. Keep the local demo as backup.

This template is for demonstration only. The hosted demo blocks new registrations. To show registration separately, use the local version. The deployment has been simulated locally with a dedicated database. Actual cloud connectivity requires verification.
