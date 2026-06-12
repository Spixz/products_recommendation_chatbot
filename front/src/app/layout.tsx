import type { Metadata } from 'next';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v16-appRouter';
import { CopilotKit } from "@copilotkit/react-core/v2";
import "@copilotkit/react-core/v2/styles.css";
import './globals.css';

export const metadata: Metadata = {
  title: 'Articles admin',
  description: 'Administration des articles',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body>
        <AppRouterCacheProvider>
          <CopilotKit runtimeUrl="/api/copilotkit" agent="sales_agent" enableInspector={false}>
            {children}
          </CopilotKit>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
