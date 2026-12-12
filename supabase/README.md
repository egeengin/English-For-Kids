# Family progress sync

Use a dedicated Supabase project. Apply [the migration](migrations/202612120001_family_progress.sql), create the parent user in Authentication and disable open signup. Set VITE_FAMILY_SUPABASE_URL and VITE_FAMILY_SUPABASE_PUBLISHABLE_KEY in the release build environment using the project URL and publishable key. Run npm ci, npm test and npm run build.

On the existing GitHub Pages URL, open Parent in the original Mac browser profile. Download the device backup, sign in, and select **İlk kaydı bu cihazdan yükle**. On Windows, sign into the same account and select **Bulut kaydını bu cihaza al**. Verify the stars, last stop, and an existing book or quiz on both devices. A browser without an existing progress record cannot seed the project. Joining preserves a separate local copy before applying the cloud state.

Automatic sync checks every ten seconds and when the window regains focus or connectivity. Changes arriving from another device are applied on the Island or Parent screen. Separately completed activities are combined. If two devices change the same reward or answer and the total cannot be inferred safely, sync pauses and the Parent panel can download both copies. During a pause, the device keeps its local play history.

The existing application stores auxiliary history once per browser, even with multiple children. Sync supports a browser profile containing one student. Name, age, parent notes and API keys stay in the local record. Audio and transcripts are outside the sync payload.

The database migration grants authenticated access to the owner’s row only. Test the live setup with a second parent account and an anonymous browser before connecting the Mac.
