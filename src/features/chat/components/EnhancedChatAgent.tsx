/**
 * Enhanced Chat Agent Component
 * Advanced "Chat with your data" interface with improved functionality
 */

import { useState, useRef, useEffect, useMemo, useCallback, memo } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  MessageCircle, 
  Send, 
  Bot, 
  User, 
  TrendingUp, 
  Package, 
  Store, 
  Euro,
  BarChart3,
  RefreshCw,
  Copy,
  CheckCircle
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Sale } from '../../../types';
import { formatTime, formatCurrency, formatNumber } from '../../../utils';

interface ChatMessage {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: string;
  category?: 'revenue' | 'products' | 'stores' | 'trends' | 'general';
  data?: any; // For structured data responses
  chartData?: any[];
  chartType?: string;
}

interface ChatAgentProps {
  sales: Sale[];
}

const ChartRenderer = memo(({ chartData, chartType, title }: { 
  chartData: any[], 
  chartType: string, 
  title: string 
}) => {
  const memoizedChartData = useMemo(() => chartData, [JSON.stringify(chartData)]);
  
  if (!memoizedChartData || memoizedChartData.length === 0) return null;

  const tooltipFormatter = useCallback((value: any, name: string) => [
    formatCurrency(Number(value)),
    'Revenue'
  ], []);

  // S-Kaupat brand colors - modern Finnish retail palette with S Group greens
  const colors = {
    primary: '#00A651',    // S Group green - primary brand color
    secondary: '#00843D',  // Darker green - professional depth
    accent: '#7CC242',     // Fresh lime green - vibrant accent
    gradient1: '#4CAF50',  // Light green for gradients
    gradient2: '#2E7D32'   // Forest green for gradients
  };

  return (
    <div className="mt-8 -mx-4 p-10 border rounded-2xl bg-card shadow-lg w-[calc(100%+2rem)]">
      <h4 className="font-bold mb-10 text-xl text-center text-foreground">
        {title}
      </h4>
      <div className="h-[400px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart 
            data={memoizedChartData} 
            margin={{ top: 10, right: 10, left: 10, bottom: 10 }}
            barGap={5}
            barCategoryGap="20%"
          >
            <defs>
              <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#00A651" stopOpacity={0.9} />
                <stop offset="100%" stopColor="#4CAF50" stopOpacity={0.8} />
              </linearGradient>
              <linearGradient id="colorOrders" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={colors.secondary} stopOpacity={0.9} />
                <stop offset="100%" stopColor={colors.gradient2} stopOpacity={0.7} />
              </linearGradient>
              <linearGradient id="colorUnits" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={colors.accent} stopOpacity={0.9} />
                <stop offset="100%" stopColor="#FFC850" stopOpacity={0.7} />
              </linearGradient>
            </defs>
            <CartesianGrid 
              strokeDasharray="5 5" 
              stroke="#d1d5db"
              opacity={0.5}
              vertical={false}
              horizontalPoints={[7000, 10500, 14000]}
            />
            <XAxis 
              dataKey="name" 
              angle={-35}
              textAnchor="end"
              height={80}
              fontSize={14}
              fontWeight={500}
              stroke="#6b7280"
              tickLine={false}
              interval={0}
              axisLine={{ stroke: '#e5e7eb', strokeWidth: 1 }}
            />
            <YAxis 
              fontSize={14}
              fontWeight={500}
              stroke="#6b7280"
              tickLine={false}
              axisLine={{ stroke: '#e5e7eb', strokeWidth: 1 }}
              domain={[0, 'auto']}
              label={{ value: 'Revenue (€)', angle: -90, position: 'insideLeft', style: { fontSize: 14, fontWeight: 600 } }}
            />
            <Tooltip 
              formatter={tooltipFormatter}
              contentStyle={{
                backgroundColor: 'white',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                padding: '14px 18px',
                fontSize: '14px'
              }}
              labelStyle={{
                fontWeight: 600,
                marginBottom: '8px',
                color: '#111827',
                fontSize: '15px'
              }}
              cursor={{ fill: 'rgba(0,0,0,0.05)' }}
              itemStyle={{
                color: '#00A651',
                fontWeight: 500,
                fontSize: '14px'
              }}
            />
            <Legend 
              wrapperStyle={{
                paddingTop: '30px',
                fontSize: '14px',
                fontWeight: 600
              }}
              iconType="square"
              iconSize={14}
            />
            <Bar 
              dataKey="revenue" 
              fill="url(#colorRevenue)"
              name="Revenue"
              radius={[8, 8, 0, 0]}
              maxBarSize={150}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
});

export function EnhancedChatAgent({ sales }: ChatAgentProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      type: 'assistant',
      content: 'Hello! I can help you analyze your live sales data. Ask me about trends, top products, revenue, store performance, or other insights.',
      timestamp: new Date().toISOString(),
      category: 'general'
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    // Scroll within the container only, preventing page jumping
    const container = messagesContainerRef.current;
    if (container) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: 'smooth'
      });
    }
  };

  useEffect(() => {
    // Only auto-scroll if user is near the bottom, to avoid interrupting reading
    const messagesContainer = messagesContainerRef.current;
    if (messagesContainer) {
      const { scrollTop, scrollHeight, clientHeight } = messagesContainer;
      const isNearBottom = scrollTop + clientHeight >= scrollHeight - 50;
      
      if (isNearBottom) {
        // Use setTimeout to ensure DOM has updated, then scroll smoothly within container
        setTimeout(() => {
          if (messagesContainer) {
            messagesContainer.scrollTo({
              top: messagesContainer.scrollHeight,
              behavior: 'smooth'
            });
          }
        }, 100);
      }
    }
  }, [messages, isLoading]);

  const callAzureAI = async (question: string): Promise<string> => {
    try {
      // Import rate limiter dynamically to avoid build issues
      const { aiRateLimiter } = await import('../../../utils/rateLimiter');
      
      return await aiRateLimiter.retryWithBackoff(async () => {
        console.log('🌐 Making API call to:', '/api/chat');
        console.log('📤 Request data:', { message: question, salesDataCount: sales.length });
        
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message: question,
            salesData: sales.slice(0, 50) // Send recent sales for context
          }),
        });

        console.log('📥 Response status:', response.status, response.statusText);

        if (!response.ok) {
          const errorText = await response.text();
          console.error('❌ HTTP error response:', errorText);
          throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
        }

        const data = await response.json();
        console.log('✅ API response received:', data);
        return `🤖 **AI-Powered Response**\n\n${data.response}\n\n*Powered by GPT-4o*`;
      });
    } catch (error: any) {
      console.error('❌ Azure AI request failed after retries:', error);
      
      if (error.message?.includes('429')) {
        return `🚦 **Rate Limit Exceeded**\n\nThe AI service is currently receiving too many requests. Please wait a few minutes before trying again.\n\n**What you can do:**\n- Wait 2-3 minutes before your next AI request\n- Try the quick insight buttons (these use local analysis)\n- Ask simpler questions that can be handled locally\n\n*The system will automatically retry failed requests with intelligent backoff.*`;
      }
      
      return `🔧 **AI Service Unavailable**\n\nError: ${error.message}\n\n**Troubleshooting:**\n- Frontend running on port 5173 ✓\n- Proxy server running on port 3001 ✓\n- Check browser console for CORS issues\n- Verify Azure AI Foundry credentials\n\n**Alternative:** Try the quick insight buttons below for local analysis.`;
    }
  };

  const shouldGenerateChart = useCallback((question: string): boolean => {
    const lowerQuestion = question.toLowerCase();
    const chartKeywords = [
      'chart', 'graph', 'visualize', 'show me', 'bar chart', 'diagram',
      'compare', 'comparison', 'performance', 'top', 'revenue by', 'sales by',
      'diagramm', 'grafik', 'balkendiagramm', 'vergleich'
    ];
    return chartKeywords.some(keyword => lowerQuestion.includes(keyword));
  }, []);

  const generateChartData = useCallback((question: string): any[] => {
    const lowerQuestion = question.toLowerCase();
    
    if (lowerQuestion.includes('store') || lowerQuestion.includes('filiale') || lowerQuestion.includes('standort')) {
      // Store performance chart
      const storeData = sales.reduce((acc, sale) => {
        if (!acc[sale.store]) {
          acc[sale.store] = { revenue: 0, orders: 0 };
        }
        acc[sale.store].revenue += sale.total;
        acc[sale.store].orders += 1;
        return acc;
      }, {} as Record<string, { revenue: number; orders: number }>);

      return Object.entries(storeData)
        .map(([store, data]) => ({
          name: store,
          revenue: data.revenue,
          orders: data.orders
        }))
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 8);
    }
    
    if (lowerQuestion.includes('product') || lowerQuestion.includes('produkt') || lowerQuestion.includes('artikel')) {
      // Product performance chart
      const productData = sales.reduce((acc, sale) => {
        if (!acc[sale.product]) {
          acc[sale.product] = { revenue: 0, units: 0 };
        }
        acc[sale.product].revenue += sale.total;
        acc[sale.product].units += sale.quantity;
        return acc;
      }, {} as Record<string, { revenue: number; units: number }>);

      return Object.entries(productData)
        .map(([product, data]) => ({
          name: product.length > 20 ? product.substring(0, 20) + '...' : product,
          revenue: data.revenue,
          units: data.units
        }))
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 8);
    }
    
    if (lowerQuestion.includes('category') || lowerQuestion.includes('kategorie') || lowerQuestion.includes('segment')) {
      // Category performance chart
      const categoryData = sales.reduce((acc, sale) => {
        if (!acc[sale.category]) {
          acc[sale.category] = { revenue: 0, units: 0 };
        }
        acc[sale.category].revenue += sale.total;
        acc[sale.category].units += sale.quantity;
        return acc;
      }, {} as Record<string, { revenue: number; units: number }>);

      return Object.entries(categoryData)
        .map(([category, data]) => ({
          name: category,
          revenue: data.revenue,
          units: data.units
        }))
        .sort((a, b) => b.revenue - a.revenue);
    }

    // Default: Top stores by revenue
    const storeData = sales.reduce((acc, sale) => {
      if (!acc[sale.store]) {
        acc[sale.store] = { revenue: 0, orders: 0 };
      }
      acc[sale.store].revenue += sale.total;
      acc[sale.store].orders += 1;
      return acc;
    }, {} as Record<string, { revenue: number; orders: number }>);

    return Object.entries(storeData)
      .map(([store, data]) => ({
        name: store,
        revenue: data.revenue,
        orders: data.orders
      }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 8);
  }, [sales]);

  const analyzeSalesDataLocally = (question: string): string => {
    const lowerQuestion = question.toLowerCase();
    
    // Calculate comprehensive metrics
    const totalRevenue = sales.reduce((sum, sale) => sum + sale.total, 0);
    const totalUnits = sales.reduce((sum, sale) => sum + sale.quantity, 0);
    const avgOrderValue = sales.length > 0 ? totalRevenue / sales.length : 0;
    
    // Product analysis
    const productSales = sales.reduce((acc, sale) => {
      if (!acc[sale.product]) {
        acc[sale.product] = { revenue: 0, units: 0, orders: 0 };
      }
      acc[sale.product].revenue += sale.total;
      acc[sale.product].units += sale.quantity;
      acc[sale.product].orders += 1;
      return acc;
    }, {} as Record<string, { revenue: number; units: number; orders: number }>);
    
    // Store analysis
    const storeSales = sales.reduce((acc, sale) => {
      if (!acc[sale.store]) {
        acc[sale.store] = { revenue: 0, units: 0, orders: 0, avgOrder: 0 };
      }
      acc[sale.store].revenue += sale.total;
      acc[sale.store].units += sale.quantity;
      acc[sale.store].orders += 1;
      acc[sale.store].avgOrder = acc[sale.store].revenue / acc[sale.store].orders;
      return acc;
    }, {} as Record<string, { revenue: number; units: number; orders: number; avgOrder: number }>);
    
    // Category analysis
    const categorySales = sales.reduce((acc, sale) => {
      if (!acc[sale.category]) {
        acc[sale.category] = { revenue: 0, units: 0, orders: 0 };
      }
      acc[sale.category].revenue += sale.total;
      acc[sale.category].units += sale.quantity;
      acc[sale.category].orders += 1;
      return acc;
    }, {} as Record<string, { revenue: number; units: number; orders: number }>);

    const topProducts = Object.entries(productSales)
      .sort(([,a], [,b]) => b.revenue - a.revenue)
      .slice(0, 5);
    
    const topStores = Object.entries(storeSales)
      .sort(([,a], [,b]) => b.revenue - a.revenue);

    const topCategories = Object.entries(categorySales)
      .sort(([,a], [,b]) => b.revenue - a.revenue);

    // Advanced pattern matching for questions
    if (lowerQuestion.includes('umsatz') || lowerQuestion.includes('revenue') || lowerQuestion.includes('verkauf') || lowerQuestion.includes('sales') || lowerQuestion.includes('money')) {
      const recentSales = sales.slice(0, 10);
      const recentRevenue = recentSales.reduce((sum, sale) => sum + sale.total, 0);
      
      return `Revenue Analysis\n\nTotal Revenue: ${formatCurrency(totalRevenue)}\nTotal Sales: ${formatNumber(sales.length)} transactions\nItems Sold: ${formatNumber(totalUnits)} units\nAverage Order: ${formatCurrency(avgOrderValue)}\n\nRecent Performance:\n• Last 10 sales: ${formatCurrency(recentRevenue)}\n• Recent average: ${formatCurrency(recentRevenue / (recentSales.length || 1))}\n`;
    }
    
    if (lowerQuestion.includes('top') || lowerQuestion.includes('best') || lowerQuestion.includes('erfolg') || lowerQuestion.includes('product')) {
      return `Top Performers\n\nBest Products by Revenue:\n${topProducts.map(([product, data], i) => 
        `${i + 1}. ${product}\n   ${formatCurrency(data.revenue)} • ${data.units} units • ${data.orders} orders`
      ).join('\n\n')}\n\nTop Stores:\n${topStores.slice(0, 3).map(([store, data], i) => 
        `${i + 1}. ${store}: ${formatCurrency(data.revenue)} (${data.orders} orders)`
      ).join('\n')}`;
    }
    
    if (lowerQuestion.includes('kategorie') || lowerQuestion.includes('category') || lowerQuestion.includes('segment')) {
      const categoryPercentages = topCategories.map(([category, data]) => ({
        category,
        ...data,
        percentage: (data.revenue / totalRevenue) * 100
      }));
      
      return `Category Performance\n\n${categoryPercentages.map(cat => 
        `${cat.category}\n   ${formatCurrency(cat.revenue)} (${cat.percentage.toFixed(1)}%)\n   ${cat.units} units • ${cat.orders} orders`
      ).join('\n\n')}\n\nMarket Leader: ${categoryPercentages[0]?.category || 'N/A'}`;
    }
    
    if (lowerQuestion.includes('trend') || lowerQuestion.includes('entwicklung') || lowerQuestion.includes('pattern')) {
      const recentSales = sales.slice(0, 10);
      const olderSales = sales.slice(10, 20);
      const recentAvg = recentSales.reduce((sum, sale) => sum + sale.total, 0) / (recentSales.length || 1);
      const olderAvg = olderSales.reduce((sum, sale) => sum + sale.total, 0) / (olderSales.length || 1);
      const trendDirection = recentAvg > olderAvg ? 'increasing' : 'decreasing';
      const changePercent = olderAvg > 0 ? Math.abs(((recentAvg - olderAvg) / olderAvg) * 100) : 0;
      
      // Hourly trend analysis
      const now = new Date();
      const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
      const recentHourSales = sales.filter(sale => new Date(sale.timestamp) >= oneHourAgo);
      
      return `Trend Analysis\n\nCurrent Trend: ${trendDirection === 'increasing' ? 'Upward' : 'Downward'}\n\nComparison:\n• Recent 10 orders: ${formatCurrency(recentAvg)} avg\n• Previous 10 orders: ${formatCurrency(olderAvg)} avg\n• Change: ${changePercent.toFixed(1)}% ${trendDirection}\n\nRecent Activity:\n• Last hour: ${recentHourSales.length} sales\n• Hourly rate: ${formatCurrency(recentHourSales.reduce((sum, sale) => sum + sale.total, 0))}\n\n${trendDirection === 'increasing' ? 'Sales momentum is building' : 'Room for growth opportunity'}`;
    }
    
    if (lowerQuestion.includes('filiale') || lowerQuestion.includes('store') || lowerQuestion.includes('standort') || lowerQuestion.includes('location')) {
      const storeComparison = Object.entries(storeSales).map(([store, data]) => ({
        store,
        ...data,
        efficiency: data.revenue / data.orders || 0
      })).sort((a, b) => b.revenue - a.revenue);
      
      return `Store Performance Analysis\n\n${storeComparison.map((store, i) => 
        `${i + 1}. ${store.store}\n   Revenue: ${formatCurrency(store.revenue)}\n   Orders: ${store.orders} • Units: ${store.units}\n   Avg Order: ${formatCurrency(store.avgOrder)}`
      ).join('\n\n')}\n\nBest Performer: ${storeComparison[0]?.store || 'N/A'}\nHighest Efficiency: ${storeComparison.sort((a, b) => b.efficiency - a.efficiency)[0]?.store || 'N/A'}`;
    }

    if (lowerQuestion.includes('summary') || lowerQuestion.includes('overview') || lowerQuestion.includes('dashboard')) {
      return `Executive Summary\n\nFinancial Performance:\n• Total Revenue: ${formatCurrency(totalRevenue)}\n• Transactions: ${formatNumber(sales.length)}\n• Average Order: ${formatCurrency(avgOrderValue)}\n\nTop Performers:\n• Best Product: ${topProducts[0]?.[0] || 'N/A'}\n• Leading Store: ${topStores[0]?.[0] || 'N/A'}\n• Top Category: ${topCategories[0]?.[0] || 'N/A'}\n\nMarket Insights:\n• ${topStores.length} active stores\n• ${Object.keys(productSales).length} unique products\n• ${Object.keys(categorySales).length} product categories\n`;
    }
    
    // This should only be reached for unrecognized standard queries
    return `I can help you analyze your sales data. Please use one of the suggested questions or ask me anything about your sales data using natural language.`;
  };

  const isStandardQuery = (question: string): boolean => {
    const normalizedQuestion = question.toLowerCase().trim();
    const exactQuestions = [
      "what's the revenue summary?",
      "show me top products",
      "how are stores performing?",
      "what are the trends?"
    ];
    
    // Only use local analysis for exact matches to suggested questions
    return exactQuestions.some(exactQ => normalizedQuestion === exactQ);
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: input,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    // Scroll to bottom after sending message
    setTimeout(() => scrollToBottom(), 50);

    let response: string;
    let chartData: any[] = [];
    let chartType = '';
    
    // Check if we should generate a chart
    const needsChart = shouldGenerateChart(input);
    if (needsChart) {
      chartData = generateChartData(input);
      chartType = 'bar';
      console.log('📊 Generated chart data:', chartData);
    }
    
    // For chart requests, use chart tool + AI summarization
    if (needsChart && chartData.length > 0) {
      console.log('📊 Using chart tool + AI summarization for:', input);
      
      // Create a prompt for AI to summarize the chart data
      const chartDataSummary = chartData.map(item => 
        `${item.name}: €${item.revenue.toLocaleString()} (${item.orders || item.units} ${item.orders ? 'orders' : 'units'})`
      ).join('\n');
      
      const chartPrompt = `The user asked: "${input}"\n\nI've generated a chart with the following data:\n${chartDataSummary}\n\nPlease provide a brief, insightful summary of this data, highlighting key findings and trends.`;
      
      response = await callAzureAI(chartPrompt);
      response += `\n\n📊 I've generated a chart to visualize this data above.`;
    }
    // Use local analysis for standard queries without charts
    else if (isStandardQuery(input)) {
      console.log('🔍 Using local analysis for standard query:', input);
      response = analyzeSalesDataLocally(input);
    } 
    // Use GPT-4o for everything else
    else {
      console.log('🤖 Using GPT-4o for custom query:', input);
      response = await callAzureAI(input);
    }
    
    const assistantMessage: ChatMessage = {
      id: (Date.now() + 1).toString(),
      type: 'assistant',
      content: response,
      timestamp: new Date().toISOString(),
      category: 'general',
      chartData: needsChart ? chartData : undefined,
      chartType: needsChart ? chartType : undefined
    };

    setMessages(prev => [...prev, assistantMessage]);
    setIsLoading(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const copyToClipboard = async (content: string, messageId: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedMessageId(messageId);
      setTimeout(() => setCopiedMessageId(null), 2000);
    } catch (err) {
      console.error('Failed to copy to clipboard:', err);
    }
  };

  const clearChat = () => {
    setMessages([messages[0]]); // Keep welcome message
  };

  const isMarkdownContent = (content: string): boolean => {
    // Check if content contains markdown indicators from GPT-4o
    return content.includes('**') || content.includes('###') || content.includes('##') || 
           content.includes('- ') || content.includes('* ') || content.includes('🤖');
  };

  const quickQuestions = [
    "What's the revenue summary?",
    "Show me top products", 
    "How are stores performing?",
    "Visualize product sales",
    "Create a bar chart of revenue by store"
  ];



  return (
    <Card className="h-full flex flex-col min-h-[700px] max-h-[700px]">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4 flex-shrink-0">
        <CardTitle className="flex items-center gap-2">
          <MessageCircle className="h-5 w-5 text-primary" />
          Chat with Your Data
        </CardTitle>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs">
            {formatNumber(sales.length)} Sales Available
          </Badge>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={clearChat}
            className="h-6 w-6 p-0"
          >
            <RefreshCw className="h-3 w-3" />
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className="flex-1 flex flex-col p-0 min-h-0">
        {/* Messages */}
        <div ref={messagesContainerRef} className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0">
          {messages.map((message) => (
            <div 
              key={message.id} 
              className={`flex gap-3 ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {message.type === 'assistant' && (
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                  <Bot className="h-4 w-4 text-primary-foreground" />
                </div>
              )}
              
              <div className={`max-w-full rounded-lg p-3 ${
                message.type === 'user' 
                  ? 'bg-primary text-primary-foreground' 
                  : 'bg-muted'
              }`}>
                {message.type === 'assistant' && isMarkdownContent(message.content) ? (
                  <div className="text-sm prose prose-sm max-w-none prose-headings:font-bold prose-headings:mt-3 prose-headings:mb-2 prose-p:my-2 prose-ul:my-2 prose-li:my-1 prose-strong:font-bold prose-code:bg-muted-foreground/10 prose-code:rounded prose-code:px-1">
                    <ReactMarkdown 
                      remarkPlugins={[remarkGfm]}
                      components={{
                        h1: ({...props}) => <h1 className="text-base font-bold mb-2 mt-3" {...props} />,
                        h2: ({...props}) => <h2 className="text-base font-bold mb-2 mt-3" {...props} />,
                        h3: ({...props}) => <h3 className="text-sm font-bold mb-1 mt-2" {...props} />,
                        strong: ({...props}) => <strong className="font-bold" {...props} />,
                        ul: ({...props}) => <ul className="list-disc list-outside ml-4 space-y-1" {...props} />,
                        ol: ({...props}) => <ol className="list-decimal list-outside ml-4 space-y-1" {...props} />,
                        li: ({...props}) => <li className="text-sm" {...props} />,
                        p: ({...props}) => <p className="text-sm mb-2" {...props} />,
                        code: ({...props}) => <code className="bg-muted-foreground/10 rounded px-1 py-0.5 text-xs" {...props} />,
                      }}
                    >
                      {message.content}
                    </ReactMarkdown>
                  </div>
                ) : (
                  <div className="text-sm whitespace-pre-line">
                    {message.content}
                  </div>
                )}
                
                {/* Render chart if available */}
                {message.chartData && message.chartType && (
                  <ChartRenderer 
                    chartData={message.chartData}
                    chartType={message.chartType}
                    title={message.content.toLowerCase().includes('store') ? 'Store Performance by Revenue' :
                           message.content.toLowerCase().includes('product') ? 'Product Performance by Revenue' :
                           message.content.toLowerCase().includes('category') ? 'Category Performance by Revenue' :
                           'Sales Performance by Revenue'}
                  />
                )}
                
                <div className="flex items-center justify-between mt-2">
                  <div className="text-xs opacity-70">
                    {formatTime(message.timestamp)}
                  </div>
                  {message.type === 'assistant' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(message.content, message.id)}
                      className="h-6 w-6 p-0 opacity-50 hover:opacity-100"
                    >
                      {copiedMessageId === message.id ? (
                        <CheckCircle className="h-3 w-3 text-green-500" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                    </Button>
                  )}
                </div>
              </div>
              
              {message.type === 'user' && (
                <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center flex-shrink-0">
                  <User className="h-4 w-4 text-accent-foreground" />
                </div>
              )}
            </div>
          ))}
          
          {isLoading && (
            <div className="flex gap-3 justify-start">
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                <Bot className="h-4 w-4 text-primary-foreground" />
              </div>
              <div className="bg-muted rounded-lg p-3">
                <div className="text-sm">Analyzing data...</div>
                <div className="flex gap-1 mt-2">
                  <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
                  <div className="w-2 h-2 bg-primary rounded-full animate-pulse delay-100"></div>
                  <div className="w-2 h-2 bg-primary rounded-full animate-pulse delay-200"></div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Questions */}
        {messages.length <= 5 && (
          <div className="p-4 border-t flex-shrink-0">
            <div className="text-sm text-muted-foreground mb-2">Quick insights:</div>
            <div className="flex flex-wrap gap-2 mb-1">
              {quickQuestions.map((question, index) => (
                <Button
                  key={index}
                  variant="outline"
                  size="sm"
                  onClick={() => setInput(question)}
                  className="text-xs"
                >
                  {question}
                </Button>
              ))}
            </div>
            <div className="text-xs text-muted-foreground bg-muted/50 rounded p-2">
              💡 <strong>Ask anything about your sales data!</strong><br/>
              GPT-4o can answer custom questions like: "Compare Helsinki vs Turku performance"
            </div>
          </div>
        )}

        {/* Input */}
        <div className="p-4 border-t flex-shrink-0">
          <div className="flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask about your sales data..."
              disabled={isLoading}
              className="flex-1"
            />
            <Button 
              onClick={handleSend} 
              disabled={!input.trim() || isLoading}
              size="sm"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
