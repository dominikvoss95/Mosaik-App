import { Capacitor } from '@capacitor/core'
import { StatusBar, Style } from '@capacitor/status-bar'

export async function applyNativeChrome(resolved: 'light' | 'dark') {
  if (!Capacitor.isNativePlatform()) return
  try {
    await StatusBar.setOverlaysWebView({ overlay: true })
    await StatusBar.setStyle({ style: resolved === 'dark' ? Style.Dark : Style.Light })
    await StatusBar.setBackgroundColor({ color: resolved === 'dark' ? '#14110E' : '#F3EEE6' })
  } catch {
    // Im Browser gibt es keine native Statusleiste.
  }
}
