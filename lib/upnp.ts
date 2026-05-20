const TARGET = process.env.UPNP_TARGET_NAME || '';

interface UpnpState {
  device: string | null;
  current_url: string | null;
  status: 'stopped' | 'playing' | 'paused';
  volume: number;
}

const mockState: UpnpState = {
  device: TARGET || null,
  current_url: null,
  status: 'stopped',
  volume: 30,
};

export interface UpnpDevice {
  name: string;
  location: string;
}

export async function discover(): Promise<{ mock: boolean; devices: UpnpDevice[] }> {
  return {
    mock: true,
    devices: TARGET ? [{ name: TARGET, location: 'mock://upnp' }] : [],
  };
}

export async function cast(
  url: string,
  meta: Record<string, unknown> = {}
): Promise<{ mock: boolean; ok: boolean }> {
  console.log('[upnp] mock cast:', url, meta);
  mockState.current_url = url;
  mockState.status = 'playing';
  return { mock: true, ok: true };
}

export async function stop(): Promise<{ mock: boolean; ok: boolean }> {
  mockState.status = 'stopped';
  return { mock: true, ok: true };
}

export async function setVolume(v: number): Promise<{ mock: boolean; volume: number }> {
  mockState.volume = Math.max(0, Math.min(100, v));
  return { mock: true, volume: mockState.volume };
}

export function getState(): UpnpState {
  return { ...mockState };
}
