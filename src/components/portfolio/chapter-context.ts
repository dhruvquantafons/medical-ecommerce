import { createContext, useContext } from 'react';

/** True inside a film chapter, where sections drop their own band, backdrop and curved edge. */
export const ChapterContext = createContext(false);
export const useInChapter = () => useContext(ChapterContext);
