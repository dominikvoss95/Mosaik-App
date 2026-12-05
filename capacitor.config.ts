import type { CapacitorConfig } from '@capacitor/cli'

/**
 * Capacitor 8, passend zu einer bestehenden TestFlight-Pipeline.
 * Die Bundle-ID vor dem ersten Store-Eintrag festlegen und danach nicht mehr ändern.
 */
const config: CapacitorConfig = {
  appId: 'de.dominikvoss.lebensmosaik',
  appName: 'Lebensmosaik',
  webDir: 'dist',
  backgroundColor: '#F3EEE6',
  ios: {
    backgroundColor: '#F3EEE6',
    contentInset: 'never',
    scrollEnabled: true,
  },
  server: {
    androidScheme: 'https',
  },
}

export default config
