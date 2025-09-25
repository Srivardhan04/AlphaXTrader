import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { dataStream, mockAPI } from '../services/mockDataService';

const initialState = {
  prices: [],
  selectedPair: 'EUR/USD',
  priceHistory: [],
  trades: [],
  notifications: [],
  darkMode: false,
  loading: false,
  error: null,
  balance: 100000,
  canTrade: true,
  alertMessage: null,
  autoTrading: true,
  currentHoldings: 0,
  holdingsMinimized: true, // start minimized
};

const ActionTypes = {
  SET_PRICES: 'SET_PRICES',
  SET_SELECTED_PAIR: 'SET_SELECTED_PAIR',
  SET_PRICE_HISTORY: 'SET_PRICE_HISTORY',
  ADD_TRADE: 'ADD_TRADE',
  SET_TRADES: 'SET_TRADES',
  ADD_NOTIFICATION: 'ADD_NOTIFICATION',
  SET_NOTIFICATIONS: 'SET_NOTIFICATIONS',
  MARK_NOTIFICATION_READ: 'MARK_NOTIFICATION_READ',
  TOGGLE_DARK_MODE: 'TOGGLE_DARK_MODE',
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR',
  UPDATE_BALANCE: 'UPDATE_BALANCE',
  SET_CAN_TRADE: 'SET_CAN_TRADE',
  SET_ALERT: 'SET_ALERT',
  SET_AUTOTRADING: 'SET_AUTOTRADING',
  UPDATE_HOLDINGS: 'UPDATE_HOLDINGS',
  TOGGLE_HOLDINGS_MINIMIZE: 'TOGGLE_HOLDINGS_MINIMIZE',
};

function appReducer(state, action) {
  switch (action.type) {
    case ActionTypes.SET_PRICES: return { ...state, prices: action.payload };
    case ActionTypes.SET_SELECTED_PAIR: return { ...state, selectedPair: action.payload };
    case ActionTypes.SET_PRICE_HISTORY: return { ...state, priceHistory: action.payload };
    case ActionTypes.ADD_TRADE: return { ...state, trades: [action.payload, ...state.trades].slice(0, 100) };
    case ActionTypes.SET_TRADES: return { ...state, trades: action.payload };
    case ActionTypes.ADD_NOTIFICATION: return { ...state, notifications: [action.payload, ...state.notifications].slice(0, 50) };
    case ActionTypes.SET_NOTIFICATIONS: return { ...state, notifications: action.payload };
    case ActionTypes.MARK_NOTIFICATION_READ:
      return { ...state, notifications: state.notifications.map(n => n.id === action.payload ? { ...n, read: true } : n) };
    case ActionTypes.TOGGLE_DARK_MODE: return { ...state, darkMode: !state.darkMode };
    case ActionTypes.SET_LOADING: return { ...state, loading: action.payload };
    case ActionTypes.SET_ERROR: return { ...state, error: action.payload };
    case ActionTypes.UPDATE_BALANCE: return { ...state, balance: action.payload };
    case ActionTypes.SET_CAN_TRADE: return { ...state, canTrade: action.payload };
    case ActionTypes.SET_ALERT: return { ...state, alertMessage: action.payload };
    case ActionTypes.SET_AUTOTRADING: return { ...state, autoTrading: action.payload };
    case ActionTypes.UPDATE_HOLDINGS: return { ...state, currentHoldings: action.payload };
    case ActionTypes.TOGGLE_HOLDINGS_MINIMIZE: return { ...state, holdingsMinimized: !state.holdingsMinimized };
    default: return state;
  }
}

const AppContext = createContext();

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  useEffect(() => {
    try {
      dispatch({ type: ActionTypes.SET_LOADING, payload: true });
      dispatch({ type: ActionTypes.SET_PRICES, payload: mockAPI.getPrices() });
      dispatch({ type: ActionTypes.SET_TRADES, payload: mockAPI.getTradeHistory() });
      dispatch({ type: ActionTypes.SET_NOTIFICATIONS, payload: mockAPI.getNotifications() });
      dispatch({ type: ActionTypes.SET_PRICE_HISTORY, payload: mockAPI.getPriceHistory(state.selectedPair) });
    } catch (err) {
      dispatch({ type: ActionTypes.SET_ERROR, payload: err.message });
    } finally {
      dispatch({ type: ActionTypes.SET_LOADING, payload: false });
    }
  }, []);

  useEffect(() => {
    const unsubscribe = dataStream.subscribe('getPrices', prices => {
      dispatch({ type: ActionTypes.SET_PRICES, payload: prices });
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    dispatch({ type: ActionTypes.SET_PRICE_HISTORY, payload: mockAPI.getPriceHistory(state.selectedPair) });
  }, [state.selectedPair]);

  useEffect(() => {
    if (state.darkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [state.darkMode]);

  const actions = {
    setSelectedPair: pair => dispatch({ type: ActionTypes.SET_SELECTED_PAIR, payload: pair }),
    executeTrade: async (pair, actionType, quantity, isAuto = false) => {
      if (!state.canTrade && actionType === 'BUY') {
        dispatch({ type: ActionTypes.SET_ALERT, payload: 'BUY stopped! Cannot proceed further.' });
        return;
      }

      try {
        dispatch({ type: ActionTypes.SET_LOADING, payload: true });

        const priceObj = state.prices.find(p => p.symbol === pair);
        if (!priceObj) throw new Error('Pair not found');

        const executedPrice = actionType === 'BUY' ? priceObj.ask : priceObj.bid;
        const marketFluctuation = (Math.random() - 0.5) * executedPrice * 0.01;
        const marketPriceAfterTrade = executedPrice + marketFluctuation;

        let newBalance;
        let newHoldings = state.currentHoldings;

        if (actionType === 'BUY') {
          const cost = quantity * executedPrice;
          const pnl = quantity * (marketPriceAfterTrade - executedPrice);
          newBalance = state.balance - cost + pnl;

          if (newBalance < 10000) {
            dispatch({ type: ActionTypes.SET_ALERT, payload: 'BUY stopped! Cannot proceed further.' });
            dispatch({ type: ActionTypes.SET_CAN_TRADE, payload: false });
            return;
          }

          newHoldings += quantity;
        } else {
          const revenue = quantity * executedPrice;
          const pnl = quantity * (executedPrice - marketPriceAfterTrade);
          newBalance = state.balance + revenue + pnl;

          if (newHoldings >= quantity) newHoldings -= quantity;
          else newHoldings = 0;

          if (!state.canTrade) dispatch({ type: ActionTypes.SET_CAN_TRADE, payload: true });
        }

        dispatch({ type: ActionTypes.UPDATE_BALANCE, payload: newBalance });
        dispatch({ type: ActionTypes.UPDATE_HOLDINGS, payload: newHoldings });

        const trade = await mockAPI.executeTrade(pair, actionType, quantity);
        dispatch({ type: ActionTypes.ADD_TRADE, payload: trade });

        const notification = {
          id: Date.now(),
          type: 'trade_executed',
          message: `${isAuto ? 'Auto-' : ''}Trade executed: ${actionType} ${quantity.toLocaleString()} ${pair} at ${trade.price}. Balance: $${newBalance.toLocaleString()} Holdings: ${newHoldings.toLocaleString()}`,
          timestamp: new Date(),
          read: false,
        };
        dispatch({ type: ActionTypes.ADD_NOTIFICATION, payload: notification });

        return trade;
      } catch (err) {
        dispatch({ type: ActionTypes.SET_ERROR, payload: err.message });
        dispatch({ type: ActionTypes.SET_ALERT, payload: `Error: ${err.message}` });
        throw err;
      } finally {
        dispatch({ type: ActionTypes.SET_LOADING, payload: false });
      }
    },
    markNotificationRead: id => dispatch({ type: ActionTypes.MARK_NOTIFICATION_READ, payload: id }),
    toggleDarkMode: () => dispatch({ type: ActionTypes.TOGGLE_DARK_MODE }),
    clearError: () => dispatch({ type: ActionTypes.SET_ERROR, payload: null }),
    closeAlert: () => dispatch({ type: ActionTypes.SET_ALERT, payload: null }),
    setAutoTrading: value => dispatch({ type: ActionTypes.SET_AUTOTRADING, payload: value }),
    toggleHoldingsMinimize: () => dispatch({ type: ActionTypes.TOGGLE_HOLDINGS_MINIMIZE }),
  };

  useEffect(() => {
    if (!state.autoTrading) return;

    const interval = setInterval(() => {
      const quantity = 10000;
      const pair = state.selectedPair;
      let actionType;

      if (state.balance < 10000) actionType = 'SELL';
      else actionType = Math.random() > 0.5 ? 'BUY' : 'SELL';

      actions.executeTrade(pair, actionType, quantity, true);
    }, 5000);

    return () => clearInterval(interval);
  }, [state.autoTrading, state.balance, state.selectedPair, state.prices]);

  const handleBuy = () => actions.executeTrade(state.selectedPair, 'BUY', 10000);
  const handleSell = () => {
    const sellAmount = Math.min(state.currentHoldings, 10000);
    if (sellAmount > 0) actions.executeTrade(state.selectedPair, 'SELL', sellAmount);
  };

  const holdings = state.currentHoldings;
  const buyText = `BUY 10,000 ${state.selectedPair}`;
  const sellText = holdings === 0 ? `SELL 0 ${state.selectedPair}` : `SELL ${Math.min(holdings, 10000).toLocaleString()} ${state.selectedPair}`;
  const canSell = holdings > 0;

  return (
    <AppContext.Provider value={{ ...state, ...actions, handleBuy, handleSell, buyText, sellText, canSell }}>
      {children}

      {/* Floating Toggle Button */}
      <div className="fixed right-4 bottom-4 z-50 flex flex-col items-center">
        { !state.holdingsMinimized && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 min-w-[280px] p-4 mb-2 flex flex-col gap-2">
            <p className="text-center font-bold text-gray-800 dark:text-white">{state.currentHoldings.toLocaleString()} {state.selectedPair}</p>
            <button onClick={handleBuy} className="w-full py-2 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700">↗ {buyText}</button>
            <button onClick={handleSell} disabled={!canSell} className="w-full py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700">↘ {sellText}</button>
          </div>
        )}

        {/* Always visible + / - button */}
        <button
          onClick={actions.toggleHoldingsMinimize}
          className="w-12 h-12 bg-yellow-500 text-white font-bold text-xl rounded-full shadow-lg hover:bg-yellow-600"
        >
          {state.holdingsMinimized ? '+' : '-'}
        </button>
      </div>

      {state.alertMessage && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-red-600 text-white p-6 rounded-lg shadow-lg max-w-sm text-center">
            <p className="font-bold">{state.alertMessage}</p>
            <button onClick={actions.closeAlert} className="mt-4 px-4 py-2 bg-white text-red-600 rounded hover:bg-gray-100">Close</button>
          </div>
        </div>
      )}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}
