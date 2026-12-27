import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const text = request.nextUrl.searchParams.get('text')?.trim() ?? '';
  const slow = request.nextUrl.searchParams.get('slow') === '1';

  if (!text || text.length > 200) {
    return NextResponse.json(
      { error: 'Missing or invalid text parameter (1-200 chars)' },
      { status: 400 }
    );
  }

  try {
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

    if (!upstream.ok) {
      return NextResponse.json(
        { error: 'Upstream TTS unavailable' },
        { status: 502 }
      );
    }

    const audioBuffer = await upstream.arrayBuffer();
    if (!audioBuffer || audioBuffer.byteLength < 200) {
      return NextResponse.json(
        { error: 'Upstream TTS returned empty audio' },
        { status: 502 }
      );
    }

    return new NextResponse(audioBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'audio/mpeg',
        'Cache-Control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400',
      },
    });
  } catch {
    return NextResponse.json(
      { error: 'Failed to synthesize native Mandarin audio' },
      { status: 502 }
    );
  }
}
