import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, CreditCard, Zap, Shield, Download, Upload, Star } from 'lucide-react';

const plans = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    period: 'forever',
    storage: 5,
    storageUnit: 'GB',
    features: [
      { name: '5 GB Storage', included: true },
      { name: 'Basic file sharing', included: true },
      { name: 'Mobile app access', included: true },
      { name: 'Email support', included: true },
      { name: 'Advanced security', included: false },
      { name: 'Priority support', included: false },
      { name: 'API access', included: false },
    ],
    current: true,
    color: 'from-stone-400 to-stone-500'
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 9.99,
    period: 'month',
    storage: 100,
    storageUnit: 'GB',
    popular: true,
    features: [
      { name: '100 GB Storage', included: true },
      { name: 'Advanced file sharing', included: true },
      { name: 'Mobile app access', included: true },
      { name: 'Priority email support', included: true },
      { name: 'Advanced security', included: true },
      { name: 'Priority support', included: true },
      { name: 'API access', included: false },
    ],
    current: false,
    color: 'from-cyan-500 to-blue-600'
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 29.99,
    period: 'month',
    storage: 1000,
    storageUnit: 'GB',
    features: [
      { name: '1 TB Storage', included: true },
      { name: 'Advanced file sharing', included: true },
      { name: 'Mobile app access', included: true },
      { name: '24/7 Phone support', included: true },
      { name: 'Advanced security', included: true },
      { name: 'Priority support', included: true },
      { name: 'Full API access', included: true },
    ],
    current: false,
    color: 'from-purple-500 to-purple-600'
  }
];

export default function UpgradePlan() {
  const navigate = useNavigate();
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [selectedPlan, setSelectedPlan] = useState(null);

  const getPrice = (plan) => {
    if (plan.price === 0) return 0;
    if (billingCycle === 'yearly') {
      return (plan.price * 10).toFixed(2); // 2 months free
    }
    return plan.price.toFixed(2);
  };

  const handleSelectPlan = (plan) => {
    if (plan.id === 'free') return;
    setSelectedPlan(plan.id);
    navigate(`/dashboard/payment?plan=${plan.id}&billing=${billingCycle}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-50 via-amber-50/30 to-stone-100">
      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 
            className="text-4xl md:text-5xl font-black text-stone-900 mb-4"
            style={{ fontFamily: '"Space Grotesk", sans-serif' }}
          >
            Upgrade Your Storage
          </h1>
          <p className="text-xl text-stone-600 max-w-2xl mx-auto">
            Choose the perfect plan for your needs. Upgrade anytime as your storage requirements grow.
          </p>
        </div>

        {/* Billing Toggle */}
        <div className="flex justify-center mb-12">
          <div className="bg-white rounded-xl p-1 shadow-lg border border-stone-200">
            <button
              onClick={() => setBillingCycle('monthly')}
              className={`px-6 py-2 rounded-lg font-medium transition-all ${
                billingCycle === 'monthly' 
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg' 
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setBillingCycle('yearly')}
              className={`px-6 py-2 rounded-lg font-medium transition-all ${
                billingCycle === 'yearly' 
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg' 
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Yearly
              <span className="ml-2 text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                Save 17%
              </span>
            </button>
          </div>
        </div>

        {/* Plans Grid */}
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`relative bg-white rounded-3xl shadow-xl border-2 transition-all hover:shadow-2xl hover:-translate-y-2 ${
                selectedPlan === plan.id 
                  ? 'border-cyan-500 shadow-cyan-500/20' 
                  : 'border-transparent'
              }`}
            >
              {/* Popular Badge */}
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <span className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-4 py-1 rounded-full text-sm font-semibold shadow-lg">
                    Most Popular
                  </span>
                </div>
              )}

              {/* Current Plan Badge */}
              {plan.current && (
                <div className="absolute -top-4 right-4">
                  <span className="bg-stone-400 text-white px-3 py-1 rounded-full text-xs font-semibold">
                    Current
                  </span>
                </div>
              )}

              <div className="p-8">
                {/* Plan Header */}
                <div className="text-center mb-6">
                  <div className={`w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-r ${plan.color} flex items-center justify-center`}>
                    {plan.id === 'free' ? (
                      <Zap className="w-8 h-8 text-white" />
                    ) : plan.id === 'pro' ? (
                      <Star className="w-8 h-8 text-white" />
                    ) : (
                      <Shield className="w-8 h-8 text-white" />
                    )}
                  </div>
                  <h3 className="text-2xl font-bold text-stone-900 mb-2">{plan.name}</h3>
                  <div className="flex items-baseline justify-center gap-1">
                    <span className="text-4xl font-black text-stone-900">
                      ${getPrice(plan)}
                    </span>
                    {plan.price > 0 && (
                      <span className="text-stone-500">/{plan.period}</span>
                    )}
                  </div>
                  <p className="text-sm text-stone-500 mt-2">
                    {plan.storage} {plan.storageUnit} storage
                  </p>
                </div>

                {/* Features List */}
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <Check className={`w-5 h-5 flex-shrink-0 ${
                        feature.included ? 'text-green-500' : 'text-stone-300'
                      }`} />
                      <span className={`text-sm ${
                        feature.included ? 'text-stone-700' : 'text-stone-400'
                      }`}>
                        {feature.name}
                      </span>
                    </li>
                  ))}
                </ul>

                {/* Select Button */}
                <button
                  onClick={() => handleSelectPlan(plan)}
                  disabled={plan.current}
                  className={`w-full py-4 rounded-xl font-bold transition-all ${
                    plan.current
                      ? 'bg-stone-100 text-stone-400 cursor-not-allowed'
                      : `bg-gradient-to-r ${plan.color} text-white hover:shadow-lg hover:shadow-${plan.color.split('-')[1]}-500/50`
                  }`}
                >
                  {plan.current ? 'Current Plan' : 'Select Plan'}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Features Section */}
        <div className="mt-20">
          <h2 className="text-3xl font-bold text-center text-stone-900 mb-12">
            Why Upgrade?
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-6">
              <div className="w-16 h-16 mx-auto mb-4 bg-cyan-100 rounded-2xl flex items-center justify-center">
                <Download className="w-8 h-8 text-cyan-600" />
              </div>
              <h3 className="text-xl font-bold text-stone-900 mb-2">More Storage</h3>
              <p className="text-stone-600">
                Never worry about running out of space. Store all your files, photos, and videos securely.
              </p>
            </div>
            <div className="text-center p-6">
              <div className="w-16 h-16 mx-auto mb-4 bg-blue-100 rounded-2xl flex items-center justify-center">
                <Shield className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-stone-900 mb-2">Enhanced Security</h3>
              <p className="text-stone-600">
                Advanced encryption and security features to keep your data safe and private.
              </p>
            </div>
            <div className="text-center p-6">
              <div className="w-16 h-16 mx-auto mb-4 bg-purple-100 rounded-2xl flex items-center justify-center">
                <CreditCard className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-bold text-stone-900 mb-2">Priority Support</h3>
              <p className="text-stone-600">
                Get faster response times and dedicated support when you need it most.
              </p>
            </div>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="mt-20 max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-stone-900 mb-12">
            Frequently Asked Questions
          </h2>
          <div className="space-y-4">
            <div className="bg-white rounded-xl p-6 border border-stone-200">
              <h3 className="font-semibold text-stone-900 mb-2">Can I change my plan anytime?</h3>
              <p className="text-stone-600">
                Yes! You can upgrade or downgrade your plan at any time. Changes will be reflected in your next billing cycle.
              </p>
            </div>
            <div className="bg-white rounded-xl p-6 border border-stone-200">
              <h3 className="font-semibold text-stone-900 mb-2">What payment methods do you accept?</h3>
              <p className="text-stone-600">
                We accept all major credit cards, PayPal, Binance, and Flouci for Tunisian users.
              </p>
            </div>
            <div className="bg-white rounded-xl p-6 border border-stone-200">
              <h3 className="font-semibold text-stone-900 mb-2">Is my data secure?</h3>
              <p className="text-stone-600">
                Absolutely. All files are encrypted at rest and in transit using industry-standard encryption protocols.
              </p>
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
