import { useMemo, useState, useCallback } from 'react';
import { User, Trash2, AlertTriangle } from 'lucide-react';
import { useAuth, usePortfolio } from '../context';
import { ProfileEditor, AccountStats } from '../components/profile';
import { useStockData } from '../hooks';
import { Button, Card, Modal } from '../components/common';
import type { UserProfile, StockQuote } from '../types';

const ProfilePage = () => {
  const { user, updateProfile, logout } = useAuth();
  const { holdings, clearAllHoldings } = usePortfolio();
  const [showClearDataModal, setShowClearDataModal] = useState(false);
  const [clearOption, setClearOption] = useState<'portfolio' | 'all' | null>(null);

  // Get symbols for fetching quotes
  const symbols = useMemo(() => holdings.map((h) => h.symbol), [holdings]);
  const { quotes: quotesMap } = useStockData({ symbols, pollEnabled: false });

  // Convert Map to Record for AccountStats component
  const quotes: Record<string, StockQuote> = useMemo(() => {
    const result: Record<string, StockQuote> = {};
    quotesMap.forEach((quote, symbol) => {
      result[symbol] = quote;
    });
    return result;
  }, [quotesMap]);

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <p className="text-gray-600">Please log in to view your profile.</p>
      </div>
    );
  }

  const displayName = user.displayName || user.username || 'User';
  const title = user.professionalTitle || 'Stock Trader';

  const handleSave = (updates: Partial<UserProfile>) => {
    updateProfile(updates);
  };

  const handleClearData = useCallback(() => {
    if (clearOption === 'portfolio') {
      clearAllHoldings();
    } else if (clearOption === 'all') {
      clearAllHoldings();
      logout();
    }
    setShowClearDataModal(false);
    setClearOption(null);
  }, [clearOption, clearAllHoldings, logout]);

  const openClearModal = useCallback((option: 'portfolio' | 'all') => {
    setClearOption(option);
    setShowClearDataModal(true);
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <div className="w-20 h-20 rounded-full overflow-hidden bg-primary-100 flex items-center justify-center border-2 border-primary-200">
          {user.profilePicture ? (
            <img
              src={user.profilePicture}
              alt={displayName}
              className="w-full h-full object-cover"
            />
          ) : (
            <User className="w-10 h-10 text-primary-600" />
          )}
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{displayName}</h1>
          <p className="text-gray-600">{title}</p>
          <p className="text-sm text-gray-500">@{user.username}</p>
        </div>
      </div>

      {/* Profile Content */}
      <div className="space-y-8">
        {/* Account Stats */}
        <AccountStats user={user} holdings={holdings} quotes={quotes} />

        {/* Profile Editor */}
        <ProfileEditor user={user} onSave={handleSave} />

        {/* Data Management */}
        <Card className="max-w-2xl">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Data Management</h2>
          <p className="text-gray-600 text-sm mb-6">
            Manage your stored data. All data is stored locally in your browser.
          </p>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <h3 className="font-medium text-gray-900">Clear Portfolio</h3>
                <p className="text-sm text-gray-500">
                  Remove all stock holdings and purchase history
                </p>
              </div>
              <Button
                variant="secondary"
                onClick={() => openClearModal('portfolio')}
                disabled={holdings.length === 0}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Clear
              </Button>
            </div>

            <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg border border-red-100">
              <div>
                <h3 className="font-medium text-gray-900">Clear All Data</h3>
                <p className="text-sm text-gray-500">
                  Remove all data including profile and log out
                </p>
              </div>
              <Button
                variant="danger"
                onClick={() => openClearModal('all')}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Clear All
              </Button>
            </div>
          </div>
        </Card>
      </div>

      {/* Clear Data Confirmation Modal */}
      <Modal
        isOpen={showClearDataModal}
        onClose={() => {
          setShowClearDataModal(false);
          setClearOption(null);
        }}
        title={clearOption === 'all' ? 'Clear All Data?' : 'Clear Portfolio?'}
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-4 bg-yellow-50 rounded-lg">
            <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-yellow-800 font-medium">
                This action cannot be undone
              </p>
              <p className="text-sm text-yellow-700 mt-1">
                {clearOption === 'all'
                  ? 'This will permanently delete all your portfolio data, profile settings, and log you out of the application.'
                  : 'This will permanently delete all your stock holdings and purchase history.'}
              </p>
            </div>
          </div>

          <div className="flex gap-3 justify-end">
            <Button
              variant="secondary"
              onClick={() => {
                setShowClearDataModal(false);
                setClearOption(null);
              }}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleClearData}
            >
              {clearOption === 'all' ? 'Clear All & Log Out' : 'Clear Portfolio'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ProfilePage;
