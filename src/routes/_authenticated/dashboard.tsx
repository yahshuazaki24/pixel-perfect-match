import { createFileRoute } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Dashboard } from '@/components/taxeasy/dashboard';
import { workspaceQuery } from '@/features/workspace/query';
import { pageHead } from '@/lib/metadata';
export const Route=createFileRoute('/_authenticated/dashboard')({head:()=>pageHead('Dashboard','Your registered business, required quarterly BIR forms and filing progress.'),loader:({context})=>context.queryClient.ensureQueryData(workspaceQuery),component:Page});
function Page(){const {data}=useSuspenseQuery(workspaceQuery);return <Dashboard workspace={data}/>;}
