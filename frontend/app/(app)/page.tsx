import { headers } from 'next/headers';
import ChatbotWrapper from '@/components/ChatbotWrapper';
import { getAppConfig } from '@/lib/utils';

export default async function Page() {
  const hdrs = await headers();
  const appConfig = await getAppConfig(hdrs);

  return <ChatbotWrapper appConfig={appConfig} />;
}
