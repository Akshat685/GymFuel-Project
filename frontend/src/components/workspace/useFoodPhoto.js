import { useEffect, useState } from 'react';
import api from '../../lib/api';

// The API requires a bearer token. Keep the object URL local to this view.
export function useFoodPhoto(kind, record) {
  const [loaded, setLoaded] = useState(null);
  const endpoint = kind === 'meals' ? 'diets' : 'nutrition';
  const url =
    record?.imageVersion && '/api/' + endpoint + '/' + record._id + '/image?v=' + record.imageVersion;
  useEffect(() => {
    if (!url) return;
    const controller = new AbortController();
    let src;
    api
      .get(url, { responseType: 'blob', signal: controller.signal })
      .then(({ data }) => {
        if (controller.signal.aborted) return;
        if (data.type !== 'image/webp') throw new Error('Unexpected photo format');
        src = URL.createObjectURL(data);
        setLoaded({ url, src });
      })
      .catch(() => {
        if (!controller.signal.aborted) setLoaded({ url, failed: true });
      });
    return () => {
      controller.abort();
      if (src) URL.revokeObjectURL(src);
    };
  }, [url]);
  return url && url === loaded?.url ? loaded : {};
}
