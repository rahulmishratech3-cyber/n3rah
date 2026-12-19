import { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { DEFAULT_SITE_CONFIG, SiteConfigRecord } from '../types';

export function usePublicSiteConfig(): {
  config: SiteConfigRecord;
  loading: boolean;
} {
  const [config, setConfig] = useState<SiteConfigRecord>(DEFAULT_SITE_CONFIG);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getDoc(doc(db, 'site_config', 'public'))
      .then((snap) => {
        if (!active) return;
        if (snap.exists()) {
          setConfig({
            ...DEFAULT_SITE_CONFIG,
            ...(snap.data() as Partial<SiteConfigRecord>),
          });
        }
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setConfig(DEFAULT_SITE_CONFIG);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return { config, loading };
}
