import { ScrollViewStyleReset, useServerDocumentContext } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

import { messages } from '@/i18n';
import { COVER_CLASS, coverScript } from '@/features/profile/firstPaint';

const TITLE = messages.ko.meta.title;
const DESCRIPTION =
  '생년월일을 입력하면 멘탈력·인복·돈복·연애력·일잘러력·인싸력을 육각형 그래프로 보여드려요. 전체 생일 53만 건 기준 상위 몇 %인지 확인해 보세요.';

/** 카톡·인스타 등은 미리보기 이미지 주소를 전체 경로로만 읽는다. 도메인을 바꾸면 이 값도 바꾼다 */
const SITE = process.env.EXPO_PUBLIC_SITE_URL || 'https://saju-app-rust.vercel.app';
const OG_IMAGE = `${SITE}/og.png`;

const css = `
.${COVER_CLASS} #root{visibility:hidden}
@media (prefers-reduced-motion:reduce){*:not([role=progressbar] *){animation:none!important}}
`;

/**
 * 웹 정적 HTML의 틀. 브라우저가 아니라 빌드 때만 실행된다.
 * headNodes·bodyNodes(스타일시트와 스크립트)를 빠뜨리면 빌드는 성공하는데 앱이 실행되지 않는다.
 */
export default function Html({ children }: PropsWithChildren) {
  const { htmlAttributes, headNodes, bodyAttributes, bodyNodes } = useServerDocumentContext();
  return (
    <html {...htmlAttributes} lang="ko">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        <title>{TITLE}</title>
        <meta name="description" content={DESCRIPTION} />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESCRIPTION} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="사주 육각형" />
        <meta property="og:locale" content="ko_KR" />
        <meta property="og:image" content={OG_IMAGE} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content="먹물 정령과 사주 육각형 그래프" />
        <meta name="twitter:card" content="summary_large_image" />
        <ScrollViewStyleReset />
        {headNodes}
        <style dangerouslySetInnerHTML={{ __html: css }} />
        <script dangerouslySetInnerHTML={{ __html: coverScript }} />
      </head>
      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}
