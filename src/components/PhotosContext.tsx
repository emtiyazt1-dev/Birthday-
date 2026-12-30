import { createContext, useContext, type ReactNode } from 'react';
import type { PhotosMap } from '../lib/photos';

const PhotosContext = createContext<PhotosMap>({});

export function PhotosProvider({ value, children }: { value: PhotosMap; children: ReactNode }) {
  return <PhotosContext.Provider value={value}>{children}</PhotosContext.Provider>;
}

export function usePhotos(): PhotosMap {
  return useContext(PhotosContext);
}
