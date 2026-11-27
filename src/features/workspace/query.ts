import { queryOptions } from '@tanstack/react-query';
import { getWorkspace } from './workspace.functions';
import { TEST_MODE } from '@/config/appConfig';
import { supabase } from '@/integrations/supabase/client';
import { readTestWorkspace } from './testStore';
export const workspaceQuery = queryOptions({
  queryKey: ['workspace'],
  queryFn: async () => {
    if (TEST_MODE) {
      const { data } = await supabase.auth.getSession();
      if (!data.session) return readTestWorkspace();
    }
    return getWorkspace();
  },
  staleTime: 30_000,
});
export type Workspace = Awaited<ReturnType<typeof getWorkspace>>;
