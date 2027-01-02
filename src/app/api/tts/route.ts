import { NextRequest, NextResponse } from 'next/server';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

const VOICE_MAP = {
  female: 'zh-CN-XiaoxiaoNeural',
  male: 'zh-CN-YunxiNeural',
} as const;

const CACHE_HEADERS = {
  'Content-Type': 'audio/mpeg',
  'Cache-Control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400',
};

async function synthesizeEdgeNeural(
  text: string,
  voiceName: string,
  slow: boolean
): Promise<Buffer> {
  const tts = new MsEdgeTTS();
  let timeoutId: ReturnType<typeof setTimeout> | undefined;

  try {
    const synthesis = async () => {
      await tts.setMetadata(voiceName, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
      const { audioStream } = tts.toStream(text, {
        rate: slow ? '-32%' : '0%',
      });
      const chunks: Buffer[] = [];
      await new Promise<void>((resolve, reject) => {
        audioStream.on('data', (chunk: Buffer) => chunks.push(chunk));
        audioStream.on('end', () => resolve());
        audioStream.on('error', (err: Error) => reject(err));
      });
      return Buffer.concat(chunks);
    };

    const timeout = new Promise<never>((_, reject) => {
      timeoutId = setTimeout(() => reject(new Error('Edge TTS timeout')), 4500);
    });

    const buffer = await Promise.race([synthesis(), timeout]);
    if (!buffer || buffer.byteLength < 200) {
      throw new Error('Edge TTS returned empty buffer');
    }
    return buffer;
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
    try {
      tts.close();
    } catch {
      // ignore close errors
    }
  }
}

async function synthesizeGoogleFallback(text: string, slow: boolean): Promise<ArrayBuffer> {
  const speed = slow ? '0.3' : '1';
  const upstreamUrl = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=zh-CN&ttsspeed=${speed}&q=${encodeURIComponent(text)}`;
  const upstream = await fetch(upstreamUrl, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
      Accept: 'audio/mpeg,audio/*;q=0.9,*/*;q=0.8',
    },
    cache: 'force-cache',
  });
  if (!upstream.ok) throw new Error('Google TTS failed');
  const buf = await upstream.arrayBuffer();
  if (!buf || buf.byteLength < 200) throw new Error('Google TTS empty buffer');
  return buf;
}

export async function GET(request: NextRequest) {
  const text = request.nextUrl.searchParams.get('text')?.trim() ?? '';
  const slow = request.nextUrl.searchParams.get('slow') === '1';
  const voiceParam = request.nextUrl.searchParams.get('voice') === 'male' ? 'male' : 'female';
  const voiceName = VOICE_MAP[voiceParam];

  if (!text || text.length > 200) {
    return NextResponse.json(
      { error: 'Missing or invalid text parameter (1-200 chars)' },
      { status: 400 }
    );
  }

  try {
    const neuralBuffer = await synthesizeEdgeNeural(text, voiceName, slow);
    return new NextResponse(new Uint8Array(neuralBuffer), {
      status: 200,
      headers: {
        ...CACHE_HEADERS,
        'X-TTS-Engine': 'edge-neural',
        'X-TTS-Voice': voiceName,
      },
    });
  } catch {
    try {
      const fallbackBuffer = await synthesizeGoogleFallback(text, slow);
      return new NextResponse(fallbackBuffer, {
        status: 200,
        headers: {
          ...CACHE_HEADERS,
          'X-TTS-Engine': 'google-fallback',
        },
      });
    } catch {
      return NextResponse.json(
        { error: 'Failed to synthesize native Mandarin audio' },
        { status: 502 }
      );
    }
  }
}
