import { useEffect, useState } from 'react';
import api from '../../api/client';

export default function AdminBilling() {
  const [userBilling, setUserBilling] = useState([]);
  const [revenue, setRevenue] = useState({});
  const [stripeInfo, setStripeInfo] = useState([]);

  useEffect(() => {
    const fetch = async () => {
      const [ub, rev, si] = await Promise.all([
        api.get('/admin/billing/user-billing'),
        api.get('/admin/billing/revenue-analytics'),
        api.get('/admin/billing/stripe-info'),
      ]);
      setUserBilling(ub.data);
      setRevenue(rev.data);
      setStripeInfo(si.data);
    };
    fetch();
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">Subscriptions / Billing</h1>
      <div className="rounded-2xl bg-[#06170a] border border-green-950 p-4">
        <h2 className="text-xl font-semibold text-white mb-4">User Billing</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-[#0b1f10] border-b border-green-900">
              <tr><th className="px-4 py-3 text-left text-green-300">Farmer</th><th className="px-4 py-3 text-left text-green-300">Plan</th><th className="px-4 py-3 text-left text-green-300">Amount</th><th className="px-4 py-3 text-left text-green-300">Renewal</th><th className="px-4 py-3 text-left text-green-300">Status</th></tr></thead>
            <tbody>{userBilling.map((u,i) => <tr key={i} className="border-t border-green-900"><td className="px-4 py-2 text-white">{u.farmer_name}</td><td className="px-4 py-2 text-green-300">{u.plan_type}</td><td className="px-4 py-2 text-green-300">${u.amount}</td><td className="px-4 py-2 text-green-300">{u.renewal_date}</td><td className="px-4 py-2 text-green-300">{u.payment_status}</td></tr>)}</tbody>
          </table>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-[#06170a] border border-green-950 p-4">
          <h2 className="text-xl font-semibold text-white mb-2">Revenue Analytics</h2>
          <p className="text-green-100"><span className="text-green-300">Monthly Revenue:</span> ₹{revenue.monthly_revenue}</p>
          <p className="text-green-100"><span className="text-green-300">Total Subscribers:</span> {revenue.total_subscribers}</p>
          <p className="text-green-100"><span className="text-green-300">Failed Payments:</span> {revenue.failed_payments}</p>
        </div>
        <div className="rounded-2xl bg-[#06170a] border border-green-950 p-4">
          <h2 className="text-xl font-semibold text-white mb-2">Stripe Information</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-[#0b1f10] border-b border-green-900"><tr><th className="px-4 py-3 text-left text-green-300">Customer ID</th><th className="px-4 py-3 text-left text-green-300">Subscription ID</th><th className="px-4 py-3 text-left text-green-300">Status</th></tr></thead>
              <tbody>{stripeInfo.map((s,i) => <tr key={i} className="border-t border-green-900"><td className="px-4 py-2 text-white">{s.stripe_customer_id}</td><td className="px-4 py-2 text-green-300">{s.subscription_id}</td><td className="px-4 py-2 text-green-300">{s.billing_status}</td></tr>)}</tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}