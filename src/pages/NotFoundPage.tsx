import Navigation from '../components/Navigation';
import SeoHead from '../components/SeoHead';

export default function NotFoundPage() {
  return (
    <>
      <SeoHead
        title="页面不存在"
        description="您访问的页面不存在或已被移动、删除，请检查网址或返回首页。"
        noindex
      />
      <Navigation />
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4 pt-16">
        <div className="text-center">
          <h1 className="text-8xl font-bold text-gray-300 mb-4">404</h1>
          <p className="text-xl text-gray-600 mb-8">页面不存在</p>
          <p className="text-gray-400">您访问的页面可能已被移动或删除</p>
        </div>
      </div>
    </>
  );
}
