import { redirect } from 'next/navigation';

export default function InvestmentsPage() {
  // Redirect to homepage since the Mining Reactor experience is now integrated there
  redirect('/');
}
