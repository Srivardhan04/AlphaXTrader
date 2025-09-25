import React from 'react';
import Header from './Header';
import PricePanel from './PricePanel';
import ChartPanel from './ChartPanel';
import TradeBlotter from './TradeBlotter';
import NotificationsPanel from './NotificationsPanel';
import TradeExecution from './TradeExecution';

function Dashboard() {
  return (
    <div className="min-h-screen">
      {/* Header */}
      <Header />
      
      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-6">
            <PricePanel />
            <ChartPanel />
          </div>
          <div className="lg:col-span-4 space-y-6">
            <TradeExecution />            
            <TradeBlotter />            
            <NotificationsPanel />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
