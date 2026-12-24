import { createApp } from './app.js';
import { config } from './config/env.js';
import { getFirestoreStatus } from './services/firestoreService.js';
import { isGeminiConfigured } from './services/geminiService.js';

const app = createApp();

app.listen(config.port, () => {
  const firestoreStatus = getFirestoreStatus();
  console.log(`ContractLens API listening on http://localhost:${config.port}`);
  console.log(`- Environment: ${config.nodeEnv}`);
  console.log(`- CORS allowed origins: ${config.corsOrigins.join(', ')}`);
  console.log(`- Gemini configured: ${isGeminiConfigured() ? `yes (${config.geminiModel})` : 'no (set GEMINI_API_KEY)'}`);
  console.log(
    `- Firestore configured: ${firestoreStatus.available ? 'yes' : `no (${firestoreStatus.reason})`}`
  );
});
