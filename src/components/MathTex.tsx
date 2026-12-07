import React, { useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

export interface MathTexProps {
  math: string;
  displayMode?: boolean;
  style?: React.CSSProperties;
  className?: string;
}

export const MathTex: React.FC<MathTexProps> = React.memo(
  ({ math, displayMode = false, style, className }) => {
    const html = useMemo(
      () =>
        katex.renderToString(math, {
          displayMode,
          throwOnError: false,
          strict: false,
        }),
      [math, displayMode]
    );

    return (
      <span
        className={className}
        style={{
          display: displayMode ? 'block' : 'inline-block',
          lineHeight: 1.15,
          ...style,
        }}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }
);
