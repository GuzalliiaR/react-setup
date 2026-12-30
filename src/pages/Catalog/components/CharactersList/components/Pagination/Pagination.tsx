import { useSearchParams } from 'react-router';
import type { CharactersInfo } from '../../../../../../types/character';

type PaginationProps = { pageInfo: CharactersInfo };

export const Pagination = ({ pageInfo }: PaginationProps) => {
  const { count, pages, next, prev } = pageInfo;
  const [searchParams, setSearchParams] = useSearchParams();

  if (count === 0) return;

  const currentPageNum = Number(searchParams.get('page')) || 1;

  const handleChangePage = (step: number) => {
    const changedPage = currentPageNum + step;

    if (changedPage < 1 || changedPage > pages) return null;

    setSearchParams((prevParams) => {
      const newSearchParams = new URLSearchParams(prevParams);
      newSearchParams.set('page', String(changedPage));
      return newSearchParams;
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <nav aria-label="Pagination">
      <button type="button" disabled={prev === null} onClick={() => handleChangePage(-1)}>
        Back
      </button>
      <p>
        <span>{currentPageNum}</span> / <span>{pages}</span>
      </p>
      <button type="button" disabled={next === null} onClick={() => handleChangePage(1)}>
        Forward
      </button>
    </nav>
  );
};
