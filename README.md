# HYBRID AI — Multi-provider Chatbot

## Deploy
1. Upload these files to the root of a GitHub repository:
   - `index.html`
   - `api/chat.js`
   - `vercel.json`
2. Import the repository into Vercel and deploy. No provider API key is required as a Vercel environment variable because keys are encrypted in the browser vault and sent to the proxy only for each request.
3. Open the deployed HTTPS URL. Open **API Manager**, create a strong vault password, and add one or more provider keys and model IDs.
4. Add more keys with priority numbers. Lower number = tried first. If a provider fails, the app tries the next configured key.

## Notes
- The vault uses browser Web Crypto AES-GCM encryption with a PBKDF2-derived key. Losing the vault password means the encrypted keys cannot be recovered. Export the encrypted backup and keep the password safe.
- The encrypted vault is stored in this browser's localStorage. It does not sync between devices. Chats are stored locally in this browser too.
- API keys are decrypted in the browser only when unlocked and transmitted over HTTPS to your own Vercel endpoint and then to the selected AI provider. Anyone with access to an unlocked device/browser profile may use the keys.
- Use OpenAI-compatible model IDs supplied by each provider. For custom endpoints, use a trusted HTTPS URL.
- Voice input depends on browser SpeechRecognition support. No image/file upload UI is included in this starter build.
- Provider usage is billed or limited by the provider. This app does not provide free API credits.
