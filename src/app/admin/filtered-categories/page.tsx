import { redirect } from 'next/navigation';
import { getAdminSession } from '@lib/admin-auth';
import { FilteredCategoriesAdminClient } from './filtered-categories-client';

export const metadata = {
  title: 'Filtered Categories Manager | ReiKai Arcade Admin',
  description: 'Manage curated budget & category cards on the storefront homepage',
};

export default async function AdminFilteredCategoriesPage() {
  const session = await getAdminSession();
  if (!session?.user) redirect('/admin/sign-in');

  return <FilteredCategoriesAdminClient />;
}
