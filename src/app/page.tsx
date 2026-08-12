import { redirect } from 'next/navigation';

// This deployment is the Cognera admin panel only — the marketing site was
// removed. The root path exists solely to send visitors to the panel.
export default function Home() {
  redirect('/admin');
}
