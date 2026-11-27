import { redirect } from 'next/navigation';
import { getAdminSession } from '@lib/admin-auth';
import { FilterSettingsAdminClient } from './filter-settings-client';

export const metadata = {
  title: 'Catalog Filter Settings | ReiKai Arcade Admin',
  description: 'Manage storefront catalog filter sidebar options, price ranges, and facets',
};

export default async function AdminFilterSettingsPage() {
  const session = await getAdminSession();
  if (!session?.user) redirect('/admin/sign-in');

  return <FilterSettingsAdminClient />;
}
