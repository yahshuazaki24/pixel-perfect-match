import { Link, useLocation, useNavigate } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState, type ReactNode } from 'react';
import { LayoutDashboard, Files, Building2, CircleHelp, BookOpen, ChevronDown, LogOut, ShieldCheck, Check, ArrowUpRight } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { TEST_MODE } from '@/config/appConfig';
const nav = [{to:'/dashboard',label:'Dashboard',icon:LayoutDashboard},{to:'/filings',label:'My Filings',icon:Files},{to:'/profile',label:'Business Profile',icon:Building2},{to:'/guide',label:'Filing Guide',icon:BookOpen}] as const;
export function Brand() {return <div className="sidebar-brand"><span className="brand-mark"><Check size={25} strokeWidth={3}/></span><span className="brand-name">TaxEasy<span>PH</span></span></div>;}
export function Shell({children,title='Overview'}:{children:ReactNode;title?:string}) {
 const location=useLocation(); const navigate=useNavigate(); const queryClient=useQueryClient(); const [email,setEmail]=useState<string|null>(null);
 useEffect(()=>{let alive=true; void supabase.auth.getUser().then(({data})=>{if(alive)setEmail(data.user?.email??null)});return()=>{alive=false}},[location.pathname]);
 const active=(to:string)=>location.pathname===to||(to==='/dashboard'&&location.pathname==='/');
 async function signOut(){await queryClient.cancelQueries();queryClient.clear();await supabase.auth.signOut();await navigate({to:'/auth',replace:true});}
 return <div className="app-shell">
 <aside className="sidebar"><Link to="/" aria-label="TaxEasy PH home"><Brand/></Link><p className="nav-label">YOUR WORKSPACE</p><nav>{nav.map(item=><Link className={`nav-item ${active(item.to)?'active':''}`} to={item.to} key={item.to}><item.icon size={18}/>{item.label}</Link>)}</nav>
 <div className="mt-10 px-3"><div className="flex items-center gap-2 text-xs font-semibold text-primary"><ShieldCheck size={16}/> A little peace of mind.</div><p className="mt-2 text-xs leading-6 text-muted-foreground">Your numbers stay private.<br/>Your business stays yours.</p></div>
 <div className="sidebar-bottom"><Link to="/guide" className="nav-item"><CircleHelp size={18}/>Help & resources<ArrowUpRight className="ml-auto" size={14}/></Link><div className="mt-4 flex items-center gap-3 px-3"><div className="grid size-8 place-items-center rounded-full bg-secondary text-xs font-bold text-primary">{email?email.slice(0,2).toUpperCase():'TE'}</div><div className="min-w-0"><p className="truncate text-xs font-semibold">{email??'Your business starts here'}</p><p className="mt-1 text-[10px] text-muted-foreground">{email?'Business account':'Made for Filipino negosyantes'}</p></div></div></div></aside>
 <div className="app-body">{TEST_MODE&&<div className="border-b border-border bg-warning-surface px-4 py-1.5 text-center text-xs font-semibold text-warning">TEST MODE: requirements bypassed.</div>}<header className="topbar"><div className="desktop-only flex items-center gap-2 text-xs text-muted-foreground">Your workspace <span className="mx-1">/</span><span className="font-semibold text-foreground">{title}</span></div><div className="mobile-brand"><Link to="/" className="font-display text-xl font-extrabold text-primary">TaxEasy PH</Link></div><div className="flex items-center gap-4"><span className="desktop-only flex items-center gap-1.5 text-[11px] text-muted-foreground"><span className="size-1.5 rounded-full bg-success"/> Made for small businesses</span>{email?<Button variant="ghost" size="sm" onClick={signOut} title="Sign out"><LogOut/>Sign out</Button>:<Button variant="outline" size="sm" asChild><Link to="/auth">Sign in <ChevronDown/></Link></Button>}</div></header>
 <main className="workspace-content">{children}<footer className="footer"><span>© {new Date().getFullYear()} TaxEasy PH. Made for the Filipino entrepreneur.</span><span className="flex items-center gap-1.5"><ShieldCheck size={12}/> Private, secure & always in your control</span></footer></main></div>
 <nav className="mobile-nav">{nav.map(item=><Link key={item.to} className={active(item.to)?'active':''} to={item.to}><item.icon size={19}/>{item.label}</Link>)}</nav></div>;
}
