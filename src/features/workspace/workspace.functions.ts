import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { profileSchema, periodSchema, filingSchema } from './schema';
import { requiredForms } from '@/features/tax/engine';
import { TEST_MODE } from '@/config/appConfig';
export const getWorkspace = createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 const [profile, subscriptions, filings] = await Promise.all([
  context.supabase.from('profiles').select('*').eq('id',context.userId).single(),
  context.supabase.from('subscriptions').select('*').eq('user_id',context.userId).order('paid_at',{ascending:false}).limit(100),
  context.supabase.from('filings').select('*').eq('user_id',context.userId).order('updated_at',{ascending:false}).limit(200),
 ]);
 if(profile.error) throw new Error(profile.error.message);
 if(subscriptions.error) throw new Error(subscriptions.error.message);
 if(filings.error) throw new Error(filings.error.message);
 return {profile:profile.data,subscriptions:subscriptions.data,filings:filings.data};
});
export const saveProfile = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(profileSchema).handler(async({data,context})=>{
 const result=await context.supabase.from('profiles').upsert({...data,id:context.userId});
 if(result.error) throw new Error(result.error.message); return {ok:true};
});
export const unlockQuarter = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(periodSchema).handler(async({data,context})=>{
 // TODO: Replace mock checkout RPC with verified PayMongo, GCash or Maya payment confirmation.
 const result=await context.supabase.rpc('mock_unlock',{p_quarter:data.quarter,p_year:data.year});
 if(result.error) throw new Error(result.error.message); return {ok:true};
});
export const saveFiling = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(filingSchema).handler(async({data,context})=>{
 const profile=await context.supabase.from('profiles').select('*').eq('id',context.userId).single();
 if(!TEST_MODE){
  if(profile.error || !profile.data) throw new Error('Complete your business profile first.');
  if(!requiredForms(profile.data).includes(data.form)) throw new Error('This form is not supported for your business profile.');
  if(data.quarter===4 && data.form!=='2551Q' && data.status!=='Draft') throw new Error('Quarter 4 requires an annual income tax return.');
  if(data.form==='1701Q' && data.status!=='Draft') throw new Error('The official 1701Q template has not been supplied.');
 } else {
  await context.supabase.rpc('mock_unlock',{p_quarter:data.quarter,p_year:data.year});
 }
 const result=await context.supabase.from('filings').upsert({...data,user_id:context.userId,updated_at:new Date().toISOString(),filed_at:data.status==='Filed'?new Date().toISOString():null},{onConflict:'user_id,form,quarter,year'}).select('*').single();
 if(result.error) throw new Error(result.error.message); return result.data;
});
