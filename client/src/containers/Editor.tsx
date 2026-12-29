import { Fragment, useEffect, useContext, useState, type JSX } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { SnippetForm } from '../components/Snippets/SnippetForm';
import { Layout, PageHeader } from '../components/UI';
import { SnippetsContext } from '../store';

export const Editor = (): JSX.Element => {
  const { setSnippet: setCurrentSnippet } = useContext(SnippetsContext);
  const [inEdit, setInEdit] = useState(false);

  // Get previous location
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from;

  // Get id
  const { id } = useParams<'id'>();

  // Set snippet
  useEffect(() => {
    if (id) {
      setCurrentSnippet(+id);
      setInEdit(true);
    }
  }, []);

  return (
    <Layout>
      {inEdit ? (
        <Fragment>
          <PageHeader<{ from: string }>
            title='Edit snippet'
            prevDest={from}
            prevState={{ from: '/snippets' }}
          />
          <SnippetForm inEdit />
        </Fragment>
      ) : (
        <SnippetForm />
      )}
    </Layout>
  );
};
