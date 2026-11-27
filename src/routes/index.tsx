import { createFileRoute } from '@tanstack/react-router';
import { Dashboard } from '@/components/taxeasy/dashboard';
import { pageHead } from '@/lib/metadata';
export const Route=createFileRoute('/')({head:()=>pageHead('Your taxes, simplified','File your own Philippine BIR quarterly taxes for ₱500. A simple workspace for micro-business owners.'),component:()=> <Dashboard/>});
