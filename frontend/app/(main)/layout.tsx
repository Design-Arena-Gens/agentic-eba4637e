import { MainLayout } from '../../components/layout/MainLayout';

export default function MainSectionLayout({ children }: { children: React.ReactNode }) {
  return <MainLayout>{children}</MainLayout>;
}
