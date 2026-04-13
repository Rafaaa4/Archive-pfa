import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { 
  CreditCard, 
  Smartphone, 
  Wallet, 
  Building2, 
  Check, 
  ArrowLeft, 
  Lock,
  Loader2,
  User,
  Mail,
  Calendar,
  DollarSign
} from 'lucide-react';
import { useDashboard } from '../../context/DashboardContext';

const plans = {
  pro: {
    id: 'pro',
    name: 'Pro',
    price: 9.99,
    storage: 100,
    storageUnit: 'GB',
    period: 'month'
  },
  enterprise: {
    id: 'enterprise',
    name: 'Enterprise',
    price: 29.99,
    storage: 1000,
    storageUnit: 'GB',
    period: 'month'
  }
};

const paymentMethods = [
  {
    id: 'stripe',
    name: 'Credit Card',
    icon: CreditCard,
    description: 'Visa, Mastercard, American Express',
    color: 'from-blue-500 to-blue-600'
  },
  {
    id: 'paypal',
    name: 'PayPal',
    icon: Wallet,
    description: 'Pay with your PayPal account',
    color: 'from-blue-700 to-blue-800'
  },
  {
    id: 'binance',
    name: 'Binance',
    icon: Building2,
    description: 'Pay with cryptocurrency',
    color: 'from-yellow-500 to-yellow-600'
  },
  {
    id: 'flouci',
    name: 'Flouci',
    icon: Smartphone,
    description: 'Tunisian mobile payment',
    color: 'from-purple-500 to-purple-600'
  }
];

export default function Payment() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useDashboard();
  
  // Lazy initialization from URL params
  const [selectedPlan] = useState(() => {
    const planId = searchParams.get('plan');
    return (planId && plans[planId]) ? plans[planId] : null;
  });
  
  const [billingCycle] = useState(() => {
    return searchParams.get('billing') === 'yearly' ? 'yearly' : 'monthly';
  });
  
  const [selectedMethod, setSelectedMethod] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  // Form states
  const [cardForm, setCardForm] = useState({
    cardNumber: '',
    cardHolder: '',
    expiryDate: '',
    cvv: ''
  });
  const [paypalForm, setPaypalForm] = useState({
    paypalEmail: ''
  });
  const [binanceForm, setBinanceForm] = useState({
    walletEmail: '',
    cryptoType: 'USDT'
  });
  const [flouciForm, setFlouciForm] = useState({
    phoneNumber: '',
    operator: 'ooredoo'
  });
  const [binanceStep, setBinanceStep] = useState('form'); // 'form' or 'qr'

  // Remove the useEffect that was setting state from URL params

  const getPrice = () => {
    if (!selectedPlan) return 0;
    if (billingCycle === 'yearly') {
      return (selectedPlan.price * 10).toFixed(2);
    }
    return selectedPlan.price.toFixed(2);
  };

  const handlePayment = async () => {
    if (!selectedMethod || !selectedPlan) return;

    setIsProcessing(true);

    // Simulate payment processing
    await new Promise(resolve => setTimeout(resolve, 2000));

    setIsProcessing(false);
    setPaymentSuccess(true);
  };

  const handleSelectMethod = (methodId) => {
    setSelectedMethod(methodId);
  };

  const formatCardNumber = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    return parts.length ? parts.join(' ') : value;
  };

  const formatExpiryDate = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4);
    }
    return v;
  };

  if (paymentSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-stone-50 via-amber-50/30 to-stone-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full text-center">
          <div className="w-20 h-20 mx-auto mb-6 bg-green-100 rounded-full flex items-center justify-center">
            <Check className="w-10 h-10 text-green-500" />
          </div>
          <h2 className="text-2xl font-bold text-stone-900 mb-2">
            Payment Successful!
          </h2>
          <p className="text-stone-600 mb-6">
            Thank you for upgrading to {selectedPlan?.name}. Your account has been updated with {selectedPlan?.storage} {selectedPlan?.storageUnit} of storage.
          </p>
          <button
            onClick={() => navigate('/dashboard')}
            className="w-full py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl font-bold hover:shadow-lg transition-all"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-50 via-amber-50/30 to-stone-100">
      <div className="max-w-4xl mx-auto px-4 py-12">
        {/* Back Button */}
        <button
          onClick={() => navigate('/dashboard/upgrade')}
          className="flex items-center gap-2 text-stone-600 hover:text-stone-900 mb-8 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to plans</span>
        </button>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Order Summary */}
          <div>
            <h1 
              className="text-3xl font-black text-stone-900 mb-8"
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            >
              Complete Your Order
            </h1>

            {/* Selected Plan */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-stone-200 mb-6">
              <h3 className="text-lg font-semibold text-stone-900 mb-4">Order Summary</h3>
              
              {selectedPlan ? (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-semibold text-stone-900">{selectedPlan.name} Plan</p>
                      <p className="text-sm text-stone-500">
                        {selectedPlan.storage} {selectedPlan.storageUnit} cloud storage
                      </p>
                    </div>
                    <p className="font-bold text-stone-900">
                      ${getPrice()}/{billingCycle === 'yearly' ? 'year' : 'month'}
                    </p>
                  </div>
                  
                  <div className="border-t border-stone-200 pt-4">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-stone-900">Total</span>
                      <span className="text-2xl font-black text-stone-900">
                        ${getPrice()}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-stone-500">
                  Please select a plan from the <a href="/dashboard/upgrade" className="text-cyan-600">upgrade page</a>
                </p>
              )}
            </div>

            {/* User Info */}
            {user && (
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-stone-200">
                <h3 className="text-lg font-semibold text-stone-900 mb-4">Account</h3>
                <div className="space-y-2">
                  <p className="text-stone-700">
                    <span className="font-medium">Name:</span> {user.name}
                  </p>
                  <p className="text-stone-700">
                    <span className="font-medium">Email:</span> {user.email}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Payment Methods */}
          <div>
            <h2 className="text-xl font-bold text-stone-900 mb-6">Select Payment Method</h2>
            
            <div className="space-y-4 mb-8">
              {paymentMethods.map((method) => (
                <button
                  key={method.id}
                  onClick={() => handleSelectMethod(method.id)}
                  className={`w-full bg-white rounded-xl p-4 border-2 transition-all ${
                    selectedMethod === method.id
                      ? 'border-cyan-500 shadow-lg'
                      : 'border-stone-200 hover:border-stone-300'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-r ${method.color} flex items-center justify-center`}>
                      <method.icon className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1 text-left">
                      <p className="font-semibold text-stone-900">{method.name}</p>
                      <p className="text-sm text-stone-500">{method.description}</p>
                    </div>
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      selectedMethod === method.id
                        ? 'border-cyan-500 bg-cyan-500'
                        : 'border-stone-300'
                    }`}>
                      {selectedMethod === method.id && (
                        <Check className="w-4 h-4 text-white" />
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>

            {/* Payment Forms */}
            {selectedMethod === 'stripe' && (
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-stone-200 mb-6">
                <h3 className="text-lg font-semibold text-stone-900 mb-4 flex items-center gap-2">
                  <CreditCard className="w-5 h-5" />
                  Card Details
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-1">Card Number</label>
                    <div className="relative">
                      <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
                      <input
                        type="text"
                        placeholder="1234 5678 9012 3456"
                        value={cardForm.cardNumber}
                        onChange={(e) => setCardForm({...cardForm, cardNumber: formatCardNumber(e.target.value)})}
                        maxLength="19"
                        className="w-full pl-12 pr-4 py-3 border border-stone-200 rounded-xl focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-1">Card Holder Name</label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
                      <input
                        type="text"
                        placeholder="John Doe"
                        value={cardForm.cardHolder}
                        onChange={(e) => setCardForm({...cardForm, cardHolder: e.target.value})}
                        className="w-full pl-12 pr-4 py-3 border border-stone-200 rounded-xl focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-stone-700 mb-1">Expiry Date</label>
                      <div className="relative">
                        <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
                        <input
                          type="text"
                          placeholder="MM/YY"
                          value={cardForm.expiryDate}
                          onChange={(e) => setCardForm({...cardForm, expiryDate: formatExpiryDate(e.target.value)})}
                          maxLength="5"
                          className="w-full pl-12 pr-4 py-3 border border-stone-200 rounded-xl focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-stone-700 mb-1">CVV</label>
                      <div className="relative">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
                        <input
                          type="text"
                          placeholder="123"
                          value={cardForm.cvv}
                          onChange={(e) => setCardForm({...cardForm, cvv: e.target.value.replace(/\D/g, '').slice(0, 4)})}
                          maxLength="4"
                          className="w-full pl-12 pr-4 py-3 border border-stone-200 rounded-xl focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {selectedMethod === 'paypal' && (
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-stone-200 mb-6">
                <h3 className="text-lg font-semibold text-stone-900 mb-4 flex items-center gap-2">
                  <Wallet className="w-5 h-5" />
                  PayPal Account
                </h3>
                
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1">PayPal Email</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
                    <input
                      type="email"
                      placeholder="your@email.com"
                      value={paypalForm.paypalEmail}
                      onChange={(e) => setPaypalForm({...paypalForm, paypalEmail: e.target.value})}
                      className="w-full pl-12 pr-4 py-3 border border-stone-200 rounded-xl focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
                    />
                  </div>
                </div>
              </div>
            )}

            {selectedMethod === 'binance' && (
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-stone-200 mb-6">
                <h3 className="text-lg font-semibold text-stone-900 mb-4 flex items-center gap-2">
                  <Building2 className="w-5 h-5" />
                  Binance Payment
                </h3>
                
                {binanceStep === 'form' ? (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-stone-700 mb-1">Cryptocurrency</label>
                      <select
                        value={binanceForm.cryptoType}
                        onChange={(e) => setBinanceForm({...binanceForm, cryptoType: e.target.value})}
                        className="w-full px-4 py-3 border border-stone-200 rounded-xl focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
                      >
                        <option value="USDT">USDT</option>
                        <option value="BTC">Bitcoin (BTC)</option>
                        <option value="ETH">Ethereum (ETH)</option>
                        <option value="BNB">Binance Coin (BNB)</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-stone-700 mb-1">Wallet Email</label>
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
                        <input
                          type="email"
                          placeholder="your@email.com"
                          value={binanceForm.walletEmail}
                          onChange={(e) => setBinanceForm({...binanceForm, walletEmail: e.target.value})}
                          className="w-full pl-12 pr-4 py-3 border border-stone-200 rounded-xl focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
                        />
                      </div>
                    </div>
                    
                    <button
                      onClick={() => setBinanceStep('qr')}
                      className="w-full py-3 bg-yellow-500 text-white rounded-xl font-bold hover:bg-yellow-600 transition-all flex items-center justify-center gap-2"
                    >
                      <Building2 className="w-5 h-5" />
                      Show QR Code for App Payment
                    </button>
                  </div>
                ) : (
                  <div className="text-center">
                    <p className="text-sm text-stone-600 mb-4">
                      Scan this QR code with your Binance app to complete the payment
                    </p>
                    <div className="bg-white border-2 border-dashed border-yellow-400 rounded-xl p-4 inline-block">
                      {/* QR Code placeholder - in production, generate actual QR */}
                      <div className="w-48 h-48 bg-yellow-50 rounded-lg flex items-center justify-center">
                        <div className="text-center">
                          <Building2 className="w-16 h-16 text-yellow-500 mx-auto mb-2" />
                          <p className="text-xs text-stone-500">QR Code</p>
                          <p className="text-xs text-yellow-600 mt-1">
                            {binanceForm.cryptoType} Payment
                          </p>
                          <p className="text-lg font-bold text-stone-900 mt-2">
                            ${getPrice()}
                          </p>
                        </div>
                      </div>
                    </div>
                    <p className="text-xs text-stone-500 mt-4">
                      Open Binance app → Scan QR → Complete transfer
                    </p>
                    <button
                      onClick={() => setBinanceStep('form')}
                      className="mt-4 text-sm text-cyan-600 hover:text-cyan-700"
                    >
                      ← Back to form
                    </button>
                  </div>
                )}
              </div>
            )}

            {selectedMethod === 'flouci' && (
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-stone-200 mb-6">
                <h3 className="text-lg font-semibold text-stone-900 mb-4 flex items-center gap-2">
                  <Smartphone className="w-5 h-5" />
                  Flouci Mobile Payment
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-1">Mobile Operator</label>
                    <select
                      value={flouciForm.operator}
                      onChange={(e) => setFlouciForm({...flouciForm, operator: e.target.value})}
                      className="w-full px-4 py-3 border border-stone-200 rounded-xl focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
                    >
                      <option value="ooredoo">Ooredoo</option>
                      <option value="orange">Orange</option>
                      <option value="telecom">Telecom</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-1">Phone Number</label>
                    <div className="relative">
                      <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
                      <input
                        type="tel"
                        placeholder="+216 XX XXX XXX"
                        value={flouciForm.phoneNumber}
                        onChange={(e) => setFlouciForm({...flouciForm, phoneNumber: e.target.value.replace(/\D/g, '').slice(0, 8)})}
                        maxLength={8}
                        className="w-full pl-12 pr-4 py-3 border border-stone-200 rounded-xl focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
                      />
                    </div>
                    <p className="text-xs text-stone-500 mt-1">Enter 8 digits (without country code)</p>
                  </div>
                </div>
              </div>
            )}

            {/* Pay Button */}
            <button
              onClick={handlePayment}
              disabled={!selectedMethod || !selectedPlan || isProcessing}
              className="w-full py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl font-bold hover:shadow-lg hover:shadow-cyan-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Lock className="w-5 h-5" />
                  Pay ${getPrice()}
                </>
              )}
            </button>

            {/* Security Note */}
            <div className="mt-4 flex items-center justify-center gap-2 text-sm text-stone-500">
              <Lock className="w-4 h-4" />
              <span>Secure payment powered by industry-standard encryption</span>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700;800;900&display=swap');
      `}</style>
    </div>
  );
}
