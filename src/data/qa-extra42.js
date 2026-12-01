export const QA_EXTRA42 = {
  'spring-src': [
    { q: 'Spring 的 Aware、InitializingBean、DisposableBean 分别做什么？', tag: '必考', a: 'Aware 注入容器能力（BeanNameAware/BeanFactoryAware/ApplicationContextAware）；InitializingBean 在属性填充后回调 afterPropertiesSet；DisposableBean 在容器关闭时 destroy。', follow: [{ q: '和 @PostConstruct 顺序？', a: '@PostConstruct 先于 afterPropertiesSet。' }, { q: 'BPP 在哪？', a: '初始化前后各一次。' }] },
    { q: 'ApplicationListener、ImportSelector、FactoryBean 用在哪？', tag: '高频', a: 'ApplicationListener 监听应用事件；ImportSelector 动态返回要导入的配置类（自动配置核心）；FactoryBean 用工厂方法创建复杂 Bean（如 SqlSessionFactoryBean）。', follow: [{ q: 'FactoryBean 和 BeanFactory？', a: '前者造 Bean，后者是容器。' }, { q: 'ImportBeanDefinitionRegistrar？', a: '直接注册 BeanDefinition。' }] },
  ],
  boot: [
    { q: 'MyBatis 的执行链路是什么？', tag: '必考', a: 'MapperProxy（JDK 动态代理）→ SqlSession → Executor（一级/二级缓存）→ StatementHandler（创建并预编译 Statement、执行 SQL）→ ParameterHandler（设参）→ JDBC → ResultSetHandler + TypeHandler（映射结果）。', follow: [{ q: '插件拦哪？', a: 'Executor/StatementHandler/ParameterHandler/ResultSetHandler 四个扩展点。' }, { q: '一级缓存在哪？', a: 'SqlSession 级，默认开。' }] },
    { q: 'MyBatis 插件原理？', tag: '高频', a: 'Interceptor + @Intercepts 声明要拦截的方法，Plugin 用 JDK 动态代理包装四大组件，形成责任链；分页插件就是改写 SQL 加 limit。', follow: [{ q: '能拦哪些？', a: '四大组件的方法。' }, { q: '多个插件顺序？', a: '按配置顺序层层包装（InterceptorChain.pluginAll），后配置的包在最外层，所以执行时后配置的插件先进入。' }] },
  ],
  mvc: [
    { q: 'Tomcat 的组件结构？', tag: '必考', a: 'Connector（Acceptor/Poller/Worker）负责网络；Container 分 Engine→Host→Context→Wrapper 逐层路由到 Servlet；Valve/Pipeline 责任链；Lifecycle 统一启停。', follow: [{ q: 'Context 是什么？', a: '一个 Web 应用。' }, { q: 'Valve 和 Filter？', a: 'Valve 在容器层，Filter 在应用层。' }] },
  ],
  'net-io': [
    { q: 'Netty 的核心组件有哪些？', tag: '必考', a: 'Bootstrap/ServerBootstrap 启动；EventLoopGroup 线程组；Channel 连接；ChannelPipeline + ChannelHandler 处理链；ByteBuf 缓冲区；Codec 编解码；ChannelFuture 异步结果。', follow: [{ q: 'ByteBuf 优势？', a: '读写索引分离、池化、零拷贝。' }, { q: 'EventLoop 线程模型？', a: '一个线程管多个 Channel。' }] },
  ],
};
