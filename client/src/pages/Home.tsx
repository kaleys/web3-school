import { Link } from 'react-router-dom';

export const Home: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* 主页横幅 */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
        <div className="text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            学习 Web3，赚取{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
              EDU 代币
            </span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            首个去中心化学习平台，在这里您可以创建课程、学习新技能并赚取加密代币。加入区块链教育的未来。
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/marketplace"
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-lg font-semibold text-lg transition-colors"
            >
              浏览课程
            </Link>
            <Link
              to="/create-course"
              className="border-2 border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white px-8 py-4 rounded-lg font-semibold text-lg transition-colors"
            >
              创建课程
            </Link>
          </div>
        </div>
      </div>

      {/* 功能特性 */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* 特性 1 */}
          <div className="bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition-shadow">
            <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center mb-6">
              <span className="text-3xl">🎓</span>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-4">学习赚币</h3>
            <p className="text-gray-600">
              完成课程学习即可获得 EDU 代币奖励。学得越多，赚得越多。
            </p>
          </div>

          {/* 特性 2 */}
          <div className="bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition-shadow">
            <div className="w-16 h-16 bg-green-100 rounded-lg flex items-center justify-center mb-6">
              <span className="text-3xl">💡</span>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-4">创建课程</h3>
            <p className="text-gray-600">
              分享您的知识，创建课程，当学生报名时即可赚取 EDU 代币。
            </p>
          </div>

          {/* 特性 3 */}
          <div className="bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition-shadow">
            <div className="w-16 h-16 bg-purple-100 rounded-lg flex items-center justify-center mb-6">
              <span className="text-3xl">🔄</span>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-4">代币兑换</h3>
            <p className="text-gray-600">
              ETH 与 EDU 代币自由兑换。完全去中心化的代币经济系统。
            </p>
          </div>
        </div>
      </div>

      {/* 统计数据 */}
      <div className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">平台数据</h2>
            <p className="text-gray-600">加入全球数千名学习者和教育工作者</p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600 mb-2">2,500+</div>
              <div className="text-gray-600">学生</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600 mb-2">150+</div>
              <div className="text-gray-600">课程</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600 mb-2">50,000+</div>
              <div className="text-gray-600">已赚取代币</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-orange-600 mb-2">98%</div>
              <div className="text-gray-600">完成率</div>
            </div>
          </div>
        </div>
      </div>

      {/* 行动呼吁 */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 py-16">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-white mb-6">
            准备开始您的 Web3 学习之旅了吗？
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            连接您的钱包，开始在学习前沿技术的同时赚取代币。
          </p>
          <Link
            to="/marketplace"
            className="bg-white text-blue-600 px-8 py-4 rounded-lg font-semibold text-lg hover:bg-gray-100 transition-colors inline-block"
          >
            立即开始
          </Link>
        </div>
      </div>
    </div>
  );
};