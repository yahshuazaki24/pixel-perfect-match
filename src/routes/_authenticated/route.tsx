import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';
import { supabase } from '@/integrations/supabase/client';
import { TEST_MODE } from '@/config/appConfig';
// Cloud-compatible client-only gate: the browser owns the session, handlers validate it separately.
export const Route=createFileRoute('/_authenticated')({ssr:false,beforeLoad:async()=>{if(TEST_MODE)return;const {data,error}=await supabase.auth.getUser();if(error||!data.user)throw redirect({to:'/auth'});},component:Outlet});
