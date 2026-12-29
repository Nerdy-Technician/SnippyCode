import ReactMarkdown from 'react-markdown';
import type { JSX } from 'react';

interface Props {
  markdown: string;
}

export const SnippetDocs = (props: Props): JSX.Element => {
  return (
    <div>
      <ReactMarkdown>{props.markdown}</ReactMarkdown>
    </div>
  );
};
