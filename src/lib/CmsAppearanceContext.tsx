import { createContext, useContext } from 'react';
import { DEFAULT_CMS_CONFIG } from '../constants/cmsDefaults';
import type { SiteCmsAppearance } from '../types/cms';

const CmsAppearanceContext = createContext<SiteCmsAppearance>(DEFAULT_CMS_CONFIG.appearance);

export const CmsAppearanceProvider = CmsAppearanceContext.Provider;

export function useCmsAppearance(): SiteCmsAppearance {
  return useContext(CmsAppearanceContext);
}
