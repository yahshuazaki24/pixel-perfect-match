import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Shell } from '@/components/taxeasy/shell';
import { Button } from '@/components/ui/button';
import { pageHead } from '@/lib/metadata';
import { toast } from 'sonner';
import { TEST_MODE } from '@/config/appConfig';
export const Route=createFileRoute('/reset-password')({head:()=>pageHead('Reset password','Securely set a new password for your TaxEasy PH account.'),component:Page});
function Page(){const [recovery,setRecovery]=useState(false);const [password,setPassword]=useState('');const [busy,setBusy]=useState(false);const navigate=useNavigate();useEffect(()=>{setRecovery(new URLSearchParams(window.location.hash.slice(1)).get('type')==='recovery'||new URLSearchParams(window.location.search).get('type')==='recovery')},[]);
 async function submit(e:React.FormEvent){e.preventDefault();if(TEST_MODE){toast.success('Test password reset simulated; no account password changed.');await navigate({to:'/dashboard'});return}setBusy(true);const {error}=await supabase.auth.updateUser({password});setBusy(false);if(error)toast.error(error.message);else{toast.success('Your password has been updated.');await navigate({to:'/dashboard'})}}
 return <Shell title="Reset password"><div className="auth-layout"><h1>Set a new password.</h1>{(TEST_MODE||recovery)?<form onSubmit={submit} noValidate={TEST_MODE}><label className="form-field">New password<input type="password" autoComplete="new-password" required={!TEST_MODE} minLength={TEST_MODE?undefined:8} value={password} onChange={e=>setPassword(e.target.value)}/></label><Button disabled={!TEST_MODE&&busy}>{busy?'Updating…':'Update password'}</Button></form>:<><p className="mt-4 text-sm text-muted-foreground">Open the recovery link from your email to reset your password. If it expired, request another link.</p><Button className="mt-6" onClick={()=>navigate({to:'/auth'})}>Back to sign in</Button></>}</div></Shell>;
}
