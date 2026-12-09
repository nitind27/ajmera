'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  LayoutDashboard,
  Receipt,
  FileText,
  Boxes,
  Scissors,
  Truck,
  Wallet,
  Building2,
  ScanBarcode,
  Plus,
  Minus,
  Trash2,
  Printer,
  MessageCircle,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Search,
  Menu,
  X,
  IndianRupee,
  PauseCircle,
  ArrowLeftRight,
  UserCheck,
  RotateCcw,
  Download,
  Calculator,
  ArrowRight,
  ClipboardCheck,
  Image as ImageIcon,
  Globe,
  LogOut,
} from 'lucide-react';
import { formatMoney } from '@/lib/siteData';
import { ERP_LANGS } from '@/lib/erpI18n';
import {
  ErpA4TaxInvoice,
  ErpThermalReceipt,
  ErpBarcodeHangTag,
  ErpBiltyParcelSticker,
} from './ErpPrintEngine';
import {
  ErpDesignStudioTab,
  ErpSalesOrdersTab,
  ErpRawAndJobworkTab,
  ErpAiAnalyticsTab,
  ErpStaffRolesTab,
} from './ErpAdvancedModules';

const SIZES = ['Free Size', 'S', 'M', 'L', 'XL', 'XXL', 'Set (4 Pcs)', '5.5 Mtr Cut'];

function triggerCsv(filename, rows) {
  if (!rows || rows.length === 0) return;
  const keys = Object.keys(rows[0]);
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = [keys.join(','), ...rows.map((r) => keys.map((k) => esc(r[k])).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ErpBillingClient({ initialData, currentUser }) {
  const [tab, setTab] = useState('pos');

  const handleLogout = async () => {
    await fetch('/api/admin/auth', { method: 'DELETE' });
    window.location.reload();
  };
  const [lang, setLang] = useState('en');
  const tr = ERP_LANGS[lang] || ERP_LANGS.en;
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [loadingBranch, setLoadingBranch] = useState(false);
  const scanRef = useRef(null);

  const [branches, setBranches] = useState(initialData.branches || []);
  const [activeBranch, setActiveBranch] = useState(initialData.activeBranch || initialData.branches?.[0]);
  const [customers, setCustomers] = useState(initialData.customers || []);
  const [inventory, setInventory] = useState(initialData.inventory || []);
  const [invoices, setInvoices] = useState(initialData.invoices || []);
  const [payments, setPayments] = useState(initialData.payments || []);
  const [purchases, setPurchases] = useState(initialData.purchases || []);
  const [jobwork, setJobwork] = useState(initialData.jobwork || []);
  const [expenses, setExpenses] = useState(initialData.expenses || []);
  const [agents, setAgents] = useState(initialData.agents || []);
  const [transfers, setTransfers] = useState(initialData.transfers || []);
  const [eodClosings, setEodClosings] = useState(initialData.eodClosings || []);
  const [rawMaterials, setRawMaterials] = useState(initialData.rawMaterials || []);
  const [salesOrders, setSalesOrders] = useState(initialData.salesOrders || []);
  const [staffRoles, setStaffRoles] = useState(initialData.staffRoles || []);

  // Petpooja POS Billing State + Hold Bills
  const [scanTerm, setScanTerm] = useState('');
  const [posCat, setPosCat] = useState('All');
  const [billItems, setBillItems] = useState([]);
  const [heldBills, setHeldBills] = useState([]);
  const [docType, setDocType] = useState('Tax Invoice');
  const [taxMode, setTaxMode] = useState('Exclusive');
  const [custName, setCustName] = useState('Walk-In Retail Customer');
  const [custPhone, setCustPhone] = useState('');
  const [custGstin, setCustGstin] = useState('');
  const [custState, setCustState] = useState(initialData.activeBranch?.state || 'Gujarat');
  const [salesAgent, setSalesAgent] = useState(initialData.agents?.[0]?.agent_name || 'Direct Counter');
  const [paymentMode, setPaymentMode] = useState('UPI / QR');
  const [cashSplit, setCashSplit] = useState('');
  const [upiSplit, setUpiSplit] = useState('');
  const [cashTendered, setCashTendered] = useState('');
  const [ewayNo, setEwayNo] = useState('');
  const [transportName, setTransportName] = useState('');
  const [lrNumber, setLrNumber] = useState('');
  const [submittingBill, setSubmittingBill] = useState(false);

  // Invoice filter & Print Engine State
  const [invDocFilter, setInvDocFilter] = useState('All');
  const [previewInvoice, setPreviewInvoice] = useState(null);
  const [printFormat, setPrintFormat] = useState('a4'); // 'a4' | 'thermal'
  const [tagItem, setTagItem] = useState(null);
  const [printJob, setPrintJob] = useState(null); // Dedicated @media print sheet

  // Forms State
  const [collectAmounts, setCollectAmounts] = useState({});
  const [newSkuForm, setNewSkuForm] = useState({
    sku: '',
    title: '',
    variant_size: 'Free Size',
    color_shade: 'Assorted',
    hsn_code: '5407',
    category_name: 'saree',
    cost_price_inr: 450,
    selling_price_inr: 899,
    mrp_inr: 1299,
    gst_pct: 5,
    stock_qty: 30,
    min_alert_qty: 8,
    location_rack: 'RACK-B1',
  });
  const [newBranchForm, setNewBranchForm] = useState({
    branch_code: '',
    branch_name: '',
    brand_type: 'Ajmera Trends',
    owner_name: '',
    gstin: '',
    city: '',
    state: 'Maharashtra',
    phone: '',
    address: '',
  });
  const [poForm, setPoForm] = useState({
    supplier_name: 'Ajmera Fashion Central Depot',
    supplier_gstin: '24AABCA9876M1Z2',
    total_pcs: 100,
    total_inr: 52000,
    notes: 'Monthly Showroom Replenishment Lot',
  });
  const [custForm, setCustForm] = useState({
    name: '',
    phone: '',
    gstin: '',
    party_type: 'Wholesale Party',
    city: '',
    state: 'Gujarat',
  });
  const [expForm, setExpForm] = useState({
    expense_head: 'Transport / Freight',
    amount_inr: 1500,
    notes: '',
    expense_date: new Date().toISOString().slice(0, 10),
  });
  const [agentForm, setAgentForm] = useState({ agent_name: '', phone: '', city: 'Surat', commission_pct: 2 });
  const [trfForm, setTrfForm] = useState({ to_branch: 'TRENDS-PURNIA', sku: '', qty: 10 });
  const [eodForm, setEodForm] = useState({ opening_cash_inr: 5000, actual_cash_inr: '', closed_by: 'Counter Cashier', notes: '' });

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  // Petpooja Keyboard Shortcuts (F2 Barcode, F9 Hold Bill)
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'F2') {
        e.preventDefault();
        setTab('pos');
        setTimeout(() => scanRef.current?.focus(), 40);
      } else if (e.key === 'F9' && tab === 'pos' && billItems.length > 0) {
        e.preventDefault();
        holdCurrentBill();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [tab, billItems]);

  const fireNativePrint = (type, data) => {
    setPrintJob({ type, data });
    setTimeout(() => {
      window.print();
    }, 140);
  };

  const switchBranch = async (branchCode) => {
    setLoadingBranch(true);
    try {
      const res = await fetch(`/api/erp/bootstrap?branch=${encodeURIComponent(branchCode)}`);
      const d = await res.json();
      if (!res.ok) return notify(d.error || 'Could not switch branch.');
      setBranches(d.branches || []);
      setActiveBranch(d.activeBranch);
      setCustomers(d.customers || []);
      setInventory(d.inventory || []);
      setInvoices(d.invoices || []);
      setPayments(d.payments || []);
      setPurchases(d.purchases || []);
      setJobwork(d.jobwork || []);
      setExpenses(d.expenses || []);
      setAgents(d.agents || []);
      setTransfers(d.transfers || []);
      setEodClosings(d.eodClosings || []);
      setRawMaterials(d.rawMaterials || []);
      setSalesOrders(d.salesOrders || []);
      setStaffRoles(d.staffRoles || []);
      setBillItems([]);
      setCustState(d.activeBranch?.state || 'Gujarat');
      setSalesAgent(d.agents?.[0]?.agent_name || 'Direct Counter');
      notify(`Switched ERP Store to ${d.activeBranch?.branch_name}`);
    } finally {
      setLoadingBranch(false);
    }
  };

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(inventory.map((i) => i.category_name).filter(Boolean)))],
    [inventory]
  );

  const kpis = useMemo(() => {
    const validBills = invoices.filter((i) => i.doc_type !== 'Estimate');
    const totalSales = validBills.reduce((s, i) => s + Number(i.grand_total_inr || 0), 0);
    const totalPaid = validBills.reduce((s, i) => s + Number(i.paid_inr || 0), 0);
    const totalDue = validBills.reduce((s, i) => s + Number(i.due_inr || 0), 0);
    const totalTax = validBills.reduce(
      (s, i) => s + Number(i.cgst_inr || 0) + Number(i.sgst_inr || 0) + Number(i.igst_inr || 0),
      0
    );
    const stockValue = inventory.reduce(
      (s, it) => s + Number(it.cost_price_inr || 0) * Number(it.stock_qty || 0),
      0
    );
    const totalExpenses =
      expenses.reduce((s, e) => s + Number(e.amount_inr || 0), 0) +
      jobwork.reduce((s, j) => s + Number(j.total_job_cost || 0), 0);
    const lowStock = inventory.filter((it) => Number(it.stock_qty) <= Number(it.min_alert_qty));

    // Today's EOD figures
    const todayStr = new Date().toISOString().slice(0, 10);
    const todaysInvoices = validBills.filter((i) => String(i.created_at || '').slice(0, 10) === todayStr);
    const todayCash = todaysInvoices.reduce(
      (s, i) => s + (i.cash_split_inr > 0 ? Number(i.cash_split_inr) : i.payment_mode === 'Cash' ? Number(i.paid_inr) : 0),
      0
    );
    const todayDigital = todaysInvoices.reduce(
      (s, i) => s + (i.upi_split_inr > 0 ? Number(i.upi_split_inr) : i.payment_mode !== 'Cash' && i.payment_mode !== 'Credit Udhaar' ? Number(i.paid_inr) : 0),
      0
    );
    const todayCredit = todaysInvoices.reduce((s, i) => s + Number(i.due_inr || 0), 0);
    const todayExpenses = expenses
      .filter((e) => String(e.expense_date || '').slice(0, 10) === todayStr)
      .reduce((s, e) => s + Number(e.amount_inr || 0), 0);

    return {
      totalSales,
      totalPaid,
      totalDue,
      totalTax,
      stockValue,
      totalExpenses,
      lowStock,
      todayCash,
      todayDigital,
      todayCredit,
      todayExpenses,
    };
  }, [invoices, inventory, expenses, jobwork]);

  const filteredInventory = useMemo(() => {
    const q = scanTerm.trim().toLowerCase();
    return inventory.filter((it) => {
      const catOk = posCat === 'All' || it.category_name === posCat;
      const qOk = !q || `${it.sku} ${it.barcode} ${it.title} ${it.category_name}`.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [inventory, scanTerm, posCat]);

  const addItemToBill = (invItem) => {
    setBillItems((prev) => {
      const existing = prev.find((x) => x.sku === invItem.sku);
      if (existing) {
        return prev.map((x) => (x.sku === invItem.sku ? { ...x, qty: x.qty + 1 } : x));
      }
      return [
        ...prev,
        {
          sku: invItem.sku,
          barcode: invItem.barcode,
          title: invItem.title,
          variant_size: invItem.variant_size || 'Free Size',
          color_shade: invItem.color_shade || 'Assorted',
          mrp_inr: Number(invItem.mrp_inr || invItem.selling_price_inr),
          hsn_code: invItem.hsn_code || '5407',
          qty: 1,
          unit_price_inr: Number(invItem.selling_price_inr),
          discount_pct: 0,
          gst_pct: Number(invItem.gst_pct) || 5,
        },
      ];
    });
  };

  const handleScanEnter = (e) => {
    if (e.key === 'Enter' && scanTerm.trim()) {
      e.preventDefault();
      const q = scanTerm.trim().toLowerCase();
      const exact = inventory.find((it) => it.barcode.toLowerCase() === q || it.sku.toLowerCase() === q);
      if (exact) {
        addItemToBill(exact);
        setScanTerm('');
        notify(`Scanned ${exact.sku} +1`);
      } else if (filteredInventory.length === 1) {
        addItemToBill(filteredInventory[0]);
        setScanTerm('');
      }
    }
  };

  const holdCurrentBill = () => {
    if (billItems.length === 0) return;
    setHeldBills((prev) => [
      ...prev,
      {
        id: Date.now(),
        label: `${custName.split(' ')[0]} (${billItems.reduce((s, i) => s + i.qty, 0)} pcs)`,
        custName,
        custPhone,
        custState,
        items: billItems,
      },
    ]);
    setBillItems([]);
    setCustName('Walk-In Retail Customer');
    setCustPhone('');
    notify('Current bill parked in Hold Queue!');
  };

  const resumeHeldBill = (held) => {
    setBillItems(held.items);
    setCustName(held.custName);
    setCustPhone(held.custPhone);
    setCustState(held.custState);
    setHeldBills((prev) => prev.filter((h) => h.id !== held.id));
    notify(`Resumed parked bill for ${held.custName}`);
  };

  const billSummary = useMemo(() => {
    const isInterstate =
      docType !== 'Delivery Challan' &&
      (activeBranch?.state || 'Gujarat').toLowerCase() !== custState.toLowerCase();
    let taxableSum = 0;
    let discount = 0;
    let taxSum = 0;
    let netSum = 0;

    for (const it of billItems) {
      const g = Number(it.qty) * Number(it.unit_price_inr);
      const d = (g * Number(it.discount_pct || 0)) / 100;
      const afterDisc = g - d;
      const tRate = docType === 'Delivery Challan' ? 0 : Number(it.gst_pct || 5);
      let taxable = afterDisc;
      let t = 0;
      let lineNet = afterDisc;
      if (taxMode === 'Inclusive' && tRate > 0) {
        taxable = afterDisc / (1 + tRate / 100);
        t = afterDisc - taxable;
      } else {
        t = (taxable * tRate) / 100;
        lineNet = taxable + t;
      }
      taxableSum += taxable;
      discount += d;
      taxSum += t;
      netSum += lineNet;
    }

    const grandTotal = Math.round(netSum);
    const totalTaxInt = Math.round(taxSum);
    return {
      isInterstate,
      taxable: Math.round(taxableSum),
      discount: Math.round(discount),
      cgst: isInterstate ? 0 : Math.round(totalTaxInt / 2),
      sgst: isInterstate ? 0 : totalTaxInt - Math.round(totalTaxInt / 2),
      igst: isInterstate ? totalTaxInt : 0,
      grandTotal,
    };
  }, [billItems, docType, taxMode, custState, activeBranch]);

  const handleGenerateBill = async (e) => {
    e.preventDefault();
    if (billItems.length === 0) return notify('Add items before billing.');
    setSubmittingBill(true);
    try {
      const selectedAg = agents.find((a) => a.agent_name === salesAgent);
      const cashVal = Number(cashSplit) || 0;
      const upiVal = Number(upiSplit) || 0;
      const paidVal =
        paymentMode === 'Credit Udhaar'
          ? 0
          : cashVal + upiVal > 0
            ? cashVal + upiVal
            : docType === 'Estimate'
              ? 0
              : billSummary.grandTotal;

      const res = await fetch('/api/erp/invoices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          branch_code: activeBranch?.branch_code,
          doc_type: docType,
          tax_mode: taxMode,
          customer_name: custName,
          customer_phone: custPhone,
          customer_gstin: custGstin,
          customer_state: custState,
          sales_agent: salesAgent,
          agent_comm_pct: selectedAg?.commission_pct || 0,
          payment_mode: paymentMode,
          cash_split_inr: cashVal,
          upi_split_inr: upiVal,
          paid_inr: paidVal,
          eway_bill_no: ewayNo,
          transport_name: transportName,
          lr_number: lrNumber,
          items: billItems,
        }),
      });
      const data = await res.json();
      if (!res.ok) return notify(data.error || 'Bill generation failed.');

      setInvoices((prev) => [data.invoice, ...prev]);
      if (docType !== 'Estimate') {
        setInventory((prev) =>
          prev.map((inv) => {
            const matched = billItems.find((b) => b.sku === inv.sku);
            if (!matched) return inv;
            return {
              ...inv,
              stock_qty:
                docType === 'Credit Note'
                  ? inv.stock_qty + matched.qty
                  : Math.max(0, inv.stock_qty - matched.qty),
            };
          })
        );
      }
      setPreviewInvoice(data.invoice);
      setPrintFormat(docType === 'POS Cash Bill' ? 'thermal' : 'a4');
      setBillItems([]);
      setCashSplit('');
      setUpiSplit('');
      setCashTendered('');
      setEwayNo('');
      setLrNumber('');
      notify(`Created ${data.invoice.invoice_number} cleanly!`);
    } finally {
      setSubmittingBill(false);
    }
  };

  const handleConvertEstimate = async (inv) => {
    const res = await fetch('/api/erp/invoices', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'convert_estimate', id: inv.id }),
    });
    const data = await res.json();
    if (!res.ok) return notify(data.error || 'Convert failed.');
    setInvoices((prev) => prev.map((x) => (x.id === inv.id ? data.invoice : x)));
    notify(`Converted Estimate into Tax Invoice ${data.invoice.invoice_number}!`);
  };

  const handleReturnToPos = (inv) => {
    setDocType('Credit Note');
    setCustName(inv.customer_name);
    setCustPhone(inv.customer_phone || '');
    setCustGstin(inv.customer_gstin || '');
    setCustState(inv.customer_state || 'Gujarat');
    setBillItems(
      (inv.items || []).map((it) => ({
        sku: it.sku,
        barcode: it.barcode,
        title: it.title,
        variant_size: it.variant_size || 'Free Size',
        color_shade: it.color_shade || 'Assorted',
        mrp_inr: it.mrp_inr || it.unit_price_inr,
        hsn_code: it.hsn_code,
        qty: it.qty,
        unit_price_inr: it.unit_price_inr,
        discount_pct: it.discount_pct || 0,
        gst_pct: it.gst_pct || 5,
      }))
    );
    setTab('pos');
    notify(`Loaded ${inv.invoice_number} items for Sales Return (Credit Note).`);
  };

  const handleCollectDue = async (inv) => {
    const amt = Number(collectAmounts[inv.id] || inv.due_inr);
    const res = await fetch('/api/erp/invoices', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'collect_payment', id: inv.id, amount_inr: amt, mode: 'UPI / QR' }),
    });
    const data = await res.json();
    if (!res.ok) return notify(data.error || 'Collection failed.');
    setInvoices((prev) => prev.map((i) => (i.id === inv.id ? data.invoice : i)));
    notify(`Collected ₹${amt.toLocaleString('en-IN')} against ${inv.invoice_number}!`);
  };

  const handleAdjustStock = async (item, delta) => {
    const res = await fetch('/api/erp/inventory', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: item.id, delta }),
    });
    const data = await res.json();
    if (!res.ok) return notify('Stock update failed.');
    setInventory((prev) => prev.map((x) => (x.id === item.id ? data.item : x)));
    notify(`Updated ${item.sku} stock to ${data.item.stock_qty} pcs.`);
  };

  const handleAddSku = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/erp/inventory', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...newSkuForm, branch_code: activeBranch?.branch_code }),
    });
    const data = await res.json();
    if (!res.ok) return notify(data.error || 'Could not add SKU.');
    setInventory((prev) => [data.item, ...prev]);
    setNewSkuForm({
      sku: '',
      title: '',
      variant_size: 'Free Size',
      color_shade: 'Assorted',
      hsn_code: '5407',
      category_name: 'saree',
      cost_price_inr: 450,
      selling_price_inr: 899,
      mrp_inr: 1299,
      gst_pct: 5,
      stock_qty: 30,
      min_alert_qty: 8,
      location_rack: 'RACK-B1',
    });
    notify(`Added SKU ${data.item.sku} with Barcode ${data.item.barcode}!`);
  };

  const handleProvisionBranch = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/erp/operations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'create_branch', ...newBranchForm }),
    });
    const data = await res.json();
    if (!res.ok) return notify(data.error || 'Provisioning failed.');
    notify(`Provisioned ERP for "${data.branch.branch_name}"!`);
    setNewBranchForm({
      branch_code: '',
      branch_name: '',
      brand_type: 'Ajmera Trends',
      owner_name: '',
      gstin: '',
      city: '',
      state: 'Maharashtra',
      phone: '',
      address: '',
    });
    await switchBranch(data.branch.branch_code);
    setTab('pos');
  };

  const runOp = async (payload, onSuccess) => {
    const res = await fetch('/api/erp/operations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...payload, branch_code: activeBranch?.branch_code }),
    });
    const data = await res.json();
    if (!res.ok) return notify(data.error || 'Operation failed.');
    onSuccess(data);
  };

  const filteredInvoices = useMemo(
    () => (invDocFilter === 'All' ? invoices : invoices.filter((i) => i.doc_type === invDocFilter)),
    [invoices, invDocFilter]
  );

  const ERP_NAV = [
    { key: 'pos', label: tr.nav.pos, icon: Receipt },
    { key: 'sales_orders', label: tr.nav.sales_orders, icon: ClipboardCheck, count: salesOrders.length },
    { key: 'dashboard', label: tr.nav.dashboard, icon: LayoutDashboard },
    { key: 'invoices', label: tr.nav.invoices, icon: FileText, count: invoices.length },
    { key: 'designs', label: tr.nav.designs, icon: ImageIcon, count: inventory.length },
    { key: 'inventory', label: tr.nav.inventory, icon: Boxes, count: inventory.length },
    { key: 'jobwork', label: tr.nav.jobwork, icon: Scissors, count: jobwork.length },
    { key: 'transfers', label: tr.nav.transfers, icon: ArrowLeftRight, count: transfers.length },
    { key: 'purchases', label: tr.nav.purchases, icon: Truck, count: purchases.length },
    { key: 'agents', label: tr.nav.agents, icon: UserCheck, count: agents.length },
    { key: 'khata', label: tr.nav.khata, icon: Wallet },
    { key: 'provision', label: tr.nav.provision, icon: Building2, count: branches.length },
  ];

  const changeReturn = Math.max(0, (Number(cashTendered) || 0) - billSummary.grandTotal);

  return (
    <div className={printJob ? 'erp-wrapper-printing' : ''}>
      {/* ===================== DEDICATED COMMERCIAL PRINT ENGINE ===================== */}
      <div className="erp-print-only">
        {printJob?.type === 'a4' && <ErpA4TaxInvoice invoice={printJob.data} branch={activeBranch} />}
        {printJob?.type === 'thermal' && <ErpThermalReceipt invoice={printJob.data} branch={activeBranch} />}
        {printJob?.type === 'bilty' && <ErpBiltyParcelSticker invoice={printJob.data} branch={activeBranch} />}
        {printJob?.type === 'tag' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '18px', padding: '10px' }}>
            {[0, 1, 2, 3].map((i) => (
              <ErpBarcodeHangTag key={i} item={printJob.data} branch={activeBranch} />
            ))}
          </div>
        )}
      </div>

      {/* ===================== INTERACTIVE SAAS ERP WORKSPACE ===================== */}
      <div className="adm-shell">
        <aside className={`adm-sidebar ${sidebarOpen ? 'open' : ''}`}>
          <div className="adm-brand">
            <div className="adm-brand-badge" style={{ background: 'linear-gradient(135deg, #10b981, #059669)', color: '#fff' }}>
              ERP
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: '15px', lineHeight: 1.15 }}>{tr.appTitle}</div>
              <div style={{ fontSize: '11px', color: '#a7f3d0', fontWeight: 600 }}>{tr.appSub}</div>
            </div>
          </div>

          <div style={{ padding: '0 6px' }}>
            <div className="adm-nav-group-label" style={{ paddingLeft: '4px' }}>{tr.activeBranch}</div>
            <select
              value={activeBranch?.branch_code || ''}
              onChange={(e) => switchBranch(e.target.value)}
              disabled={loadingBranch}
              style={{ width: '100%', padding: '9px 10px', borderRadius: '10px', background: 'rgba(255,255,255,0.1)', color: '#fff', border: '1px solid rgba(255,255,255,0.2)', fontWeight: 700, fontSize: '12.5px' }}
            >
              {branches.map((b) => (
                <option key={b.branch_code} value={b.branch_code} style={{ color: '#0f172a' }}>
                  {b.branch_code} ({b.brand_type})
                </option>
              ))}
            </select>
          </div>

          <div className="adm-nav-list">
            {ERP_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.key}
                  type="button"
                  className={`adm-nav-item ${tab === item.key ? 'active' : ''}`}
                  onClick={() => {
                    setTab(item.key);
                    setSidebarOpen(false);
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '9px' }}>
                    <Icon size={15} />
                    {item.label}
                  </span>
                  {item.count !== undefined && <span className="adm-nav-count">{item.count}</span>}
                </button>
              );
            })}
          </div>

          <div style={{ marginTop: 'auto', borderTop: '1px solid rgba(255,255,255,0.12)', paddingTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <Link href="/staff-erp" target="_blank" rel="noopener noreferrer" className="btn btn-sm" style={{ width: '100%', background: '#d97706', color: '#fff', fontWeight: 700 }}>
              Staff HR &amp; Salary ERP <ExternalLink size={13} />
            </Link>
            <Link href="/export-erp" target="_blank" rel="noopener noreferrer" className="btn btn-sm" style={{ width: '100%', background: '#0284c7', color: '#fff', fontWeight: 700 }}>
              Global Export ERP <ExternalLink size={13} />
            </Link>
            <Link href="/admin" target="_blank" rel="noopener noreferrer" className="btn btn-gold btn-sm" style={{ width: '100%' }}>
              Master Admin Panel <ExternalLink size={13} />
            </Link>
            <Link href="/" target="_blank" className="adm-nav-item" style={{ background: 'rgba(255,255,255,0.06)' }}>
              <span>Website Storefront</span>
              <ExternalLink size={14} />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="btn btn-sm"
              style={{ width: '100%', background: '#991b1b', color: '#fff', fontWeight: 800, border: '1px solid rgba(255,255,255,0.18)' }}
            >
              <LogOut size={14} /> Logout ERP
            </button>
          </div>
        </aside>

        <div className="adm-workspace">
          <header className="adm-topbar no-print">
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <button type="button" className="adm-mobile-toggle" onClick={() => setSidebarOpen((p) => !p)}>
                {sidebarOpen ? <X size={18} /> : <Menu size={18} />} ERP
              </button>
              <div>
                <div style={{ fontSize: '11px', fontWeight: 700, color: '#059669', textTransform: 'uppercase' }}>
                  {activeBranch?.branch_name} • GSTIN: {activeBranch?.gstin || 'PROVISIONAL'}
                </div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '18px' }}>
                  {ERP_NAV.find((n) => n.key === tab)?.label}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              {heldBills.map((hb) => (
                <button key={hb.id} type="button" className="adm-pill adm-pill-amber" style={{ border: 'none', cursor: 'pointer' }} onClick={() => { setTab('pos'); resumeHeldBill(hb); }}>
                  Resume: {hb.label}
                </button>
              ))}
              {kpis.lowStock.length > 0 && (
                <button type="button" className="adm-pill adm-pill-red" style={{ border: 'none', cursor: 'pointer' }} onClick={() => setTab('inventory')}>
                  <AlertTriangle size={12} /> {kpis.lowStock.length} Low Stock
                </button>
              )}
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '999px', padding: '4px 10px' }}>
                <Globe size={13} color="#13294b" />
                <select
                  value={lang}
                  onChange={(e) => setLang(e.target.value)}
                  aria-label="ERP Language"
                  style={{ border: 'none', background: 'transparent', fontSize: '12px', fontWeight: 700, color: '#13294b' }}
                >
                  {Object.values(ERP_LANGS).map((l) => (
                    <option key={l.code} value={l.code}>{l.label}</option>
                  ))}
                </select>
              </div>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setTab('khata')}>
                <Calculator size={14} /> Day-End EOD Close
              </button>
              {currentUser?.username && (
                <span className="adm-pill adm-pill-purple">
                  {currentUser.username} • {currentUser.role}
                </span>
              )}
              <button type="button" className="adm-btn-icon adm-btn-danger" onClick={handleLogout} title="Logout">
                <LogOut size={13} /> Logout
              </button>
            </div>
          </header>

          <main className="adm-main">
            {toast && (
              <div className="alert-success no-print" style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: 0 }}>
                <CheckCircle2 size={18} />
                <strong>{toast}</strong>
              </div>
            )}

            {/* ===================== 1. PETPOOJA-SPEED CLOTH POS COUNTER ===================== */}
            {tab === 'pos' && (
              <div className="erp-pos-grid no-print">
                <div className="adm-panel">
                  <div className="adm-panel-head" style={{ gap: '10px' }}>
                    <h3><ScanBarcode size={18} style={{ verticalAlign: 'middle', marginRight: '6px' }} /> Touch &amp; Scan Counter</h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#f8fafc', border: '1.5px solid #cbd5e1', borderRadius: '999px', padding: '7px 14px', minWidth: '240px', flex: 1 }}>
                      <Search size={15} color="#64748b" />
                      <input
                        ref={scanRef}
                        value={scanTerm}
                        onChange={(e) => setScanTerm(e.target.value)}
                        onKeyDown={handleScanEnter}
                        placeholder="[F2] Scan barcode or type SKU (press Enter)"
                        style={{ border: 'none', background: 'transparent', outline: 'none', fontSize: '13px', width: '100%' }}
                      />
                    </div>
                  </div>

                  {/* Category Quick Touch Strip */}
                  <div className="tabs-bar" style={{ marginBottom: '14px' }}>
                    {categories.map((c) => (
                      <button
                        key={c}
                        type="button"
                        className={`tab-pill ${posCat === c ? 'active' : ''}`}
                        style={{ padding: '5px 12px', fontSize: '12px' }}
                        onClick={() => setPosCat(c)}
                      >
                        {c}
                      </button>
                    ))}
                  </div>

                  <div className="erp-sku-grid">
                    {filteredInventory.map((it) => (
                      <button key={it.id} type="button" className="erp-sku-tile" onClick={() => addItemToBill(it)}>
                        <img src={it.image_url} alt={it.title} />
                        <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', fontSize: '10px', fontWeight: 700, color: '#64748b' }}>
                          <span>{it.sku}</span>
                          <span style={{ color: it.stock_qty <= it.min_alert_qty ? '#be123c' : '#059669' }}>{it.stock_qty} pcs</span>
                        </div>
                        <div style={{ fontSize: '12px', fontWeight: 700, color: '#0f172a', lineHeight: 1.25 }}>{it.title}</div>
                        <div style={{ fontSize: '10.5px', color: '#64748b' }}>{it.variant_size} • {it.color_shade}</div>
                        <div style={{ fontSize: '14px', fontWeight: 800, color: '#b91c24', marginTop: 'auto' }}>
                          ₹{it.selling_price_inr} <span style={{ fontSize: '10.5px', color: '#94a3b8', fontWeight: 500 }}>MRP ₹{it.mrp_inr}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Right Billing Sheet Panel */}
                <div className="adm-panel" style={{ position: 'sticky', top: '78px' }}>
                  <div className="adm-panel-head" style={{ gap: '8px' }}>
                    <h3>Bill ({billItems.reduce((s, i) => s + i.qty, 0)} Pcs)</h3>
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      {billItems.length > 0 && (
                        <button type="button" className="adm-btn-icon" onClick={holdCurrentBill} title="Park Bill [F9]">
                          <PauseCircle size={13} /> Hold [F9]
                        </button>
                      )}
                      <select value={taxMode} onChange={(e) => setTaxMode(e.target.value)} style={{ padding: '5px 8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px', fontWeight: 700 }}>
                        <option value="Exclusive">Excl. GST</option>
                        <option value="Inclusive">MRP Incl. GST</option>
                      </select>
                      <select value={docType} onChange={(e) => setDocType(e.target.value)} style={{ padding: '5px 8px', borderRadius: '8px', border: '1px solid #b91c24', color: '#b91c24', fontWeight: 800, fontSize: '12px' }}>
                        <option value="Tax Invoice">GST Tax Invoice</option>
                        <option value="POS Cash Bill">POS Thermal Bill</option>
                        <option value="Estimate">Estimate / Quote</option>
                        <option value="Delivery Challan">Delivery Challan</option>
                        <option value="Credit Note">Sales Return (CN)</option>
                      </select>
                    </div>
                  </div>

                  <form onSubmit={handleGenerateBill} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div className="form-grid" style={{ gap: '8px' }}>
                      <div className="form-field">
                        <label>Saved Party</label>
                        <select
                          onChange={(e) => {
                            const c = customers.find((x) => x.name === e.target.value);
                            if (c) {
                              setCustName(c.name);
                              setCustPhone(c.phone || '');
                              setCustGstin(c.gstin || '');
                              setCustState(c.state || 'Gujarat');
                            }
                          }}
                        >
                          <option value="">-- Walk-In / Custom --</option>
                          {customers.map((c) => (
                            <option key={c.id} value={c.name}>{c.name} ({c.city})</option>
                          ))}
                        </select>
                      </div>
                      <div className="form-field">
                        <label>Salesman / Agent</label>
                        <select value={salesAgent} onChange={(e) => setSalesAgent(e.target.value)}>
                          {agents.map((a) => (
                            <option key={a.id} value={a.agent_name}>{a.agent_name} ({a.commission_pct}%)</option>
                          ))}
                        </select>
                      </div>
                      <div className="form-field"><label>Customer Name *</label><input required value={custName} onChange={(e) => setCustName(e.target.value)} /></div>
                      <div className="form-field"><label>Phone &amp; State *</label><div style={{ display: 'flex', gap: '6px' }}><input placeholder="Phone" value={custPhone} onChange={(e) => setCustPhone(e.target.value)} style={{ width: '52%' }} /><input placeholder="State" value={custState} onChange={(e) => setCustState(e.target.value)} style={{ width: '48%' }} /></div></div>
                    </div>

                    {/* Editable POS Cart Items (Qty, Rate, Size, Disc%) */}
                    <div style={{ maxHeight: '215px', overflowY: 'auto', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '6px' }}>
                      {billItems.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '22px 8px', fontSize: '12.5px', color: '#94a3b8' }}>
                          Scan barcode or tap garment cards to start billing.
                        </div>
                      ) : (
                        billItems.map((it) => (
                          <div key={it.sku} style={{ padding: '6px', borderBottom: '1px solid #f1f5f9', fontSize: '12px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                              <strong>{it.title}</strong>
                              <button type="button" style={{ border: 'none', background: 'none', color: '#be123c', cursor: 'pointer' }} onClick={() => setBillItems((p) => p.filter((x) => x.sku !== it.sku))}>
                                <Trash2 size={13} />
                              </button>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginTop: '4px', flexWrap: 'wrap' }}>
                              <select
                                value={it.variant_size}
                                onChange={(e) => setBillItems((p) => p.map((x) => x.sku === it.sku ? { ...x, variant_size: e.target.value } : x))}
                                style={{ padding: '2px 4px', fontSize: '11px', borderRadius: '5px', border: '1px solid #cbd5e1' }}
                              >
                                {SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
                              </select>
                              <button type="button" className="adm-btn-icon" style={{ padding: '1px 5px' }} onClick={() => setBillItems((p) => p.map((x) => x.sku === it.sku ? { ...x, qty: Math.max(1, x.qty - 1) } : x))}><Minus size={10} /></button>
                              <strong>{it.qty}</strong>
                              <button type="button" className="adm-btn-icon" style={{ padding: '1px 5px' }} onClick={() => setBillItems((p) => p.map((x) => x.sku === it.sku ? { ...x, qty: x.qty + 1 } : x))}><Plus size={10} /></button>
                              <span>₹</span>
                              <input
                                type="number"
                                value={it.unit_price_inr}
                                onChange={(e) => setBillItems((p) => p.map((x) => x.sku === it.sku ? { ...x, unit_price_inr: Number(e.target.value) || 0 } : x))}
                                style={{ width: '58px', padding: '2px 4px', fontSize: '11.5px', borderRadius: '5px', border: '1px solid #cbd5e1' }}
                                title="Unit Rate"
                              />
                              <input
                                type="number"
                                value={it.discount_pct}
                                onChange={(e) => setBillItems((p) => p.map((x) => x.sku === it.sku ? { ...x, discount_pct: Math.min(80, Math.max(0, Number(e.target.value) || 0)) } : x))}
                                style={{ width: '42px', padding: '2px 4px', fontSize: '11.5px', borderRadius: '5px', border: '1px solid #cbd5e1' }}
                                title="Discount %"
                              />
                              <span>%</span>
                              <strong style={{ marginLeft: 'auto', color: '#13294b' }}>₹{Math.round(it.qty * it.unit_price_inr * (1 - (it.discount_pct || 0) / 100))}</strong>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    {/* Live GST Breakup */}
                    <div style={{ background: '#f8fafc', padding: '10px 12px', borderRadius: '10px', fontSize: '12.5px', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Taxable Value:</span><span>{formatMoney(billSummary.taxable, 'INR')}</span></div>
                      {billSummary.discount > 0 && <div style={{ display: 'flex', justifyContent: 'space-between', color: '#059669' }}><span>Item Discount:</span><span>-{formatMoney(billSummary.discount, 'INR')}</span></div>}
                      {billSummary.isInterstate ? (
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>IGST ({custState}):</span><span>₹{billSummary.igst}</span></div>
                      ) : (
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>CGST ₹{billSummary.cgst} + SGST ₹{billSummary.sgst}:</span><span>₹{billSummary.cgst + billSummary.sgst}</span></div>
                      )}
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '18px', fontWeight: 900, color: '#13294b', borderTop: '1px solid #cbd5e1', paddingTop: '5px' }}>
                        <span>GRAND TOTAL:</span>
                        <span style={{ color: '#b91c24' }}>{formatMoney(billSummary.grandTotal, 'INR')}</span>
                      </div>
                    </div>

                    {/* Split Pay + Tender Calculator */}
                    <div className="form-grid" style={{ gap: '8px' }}>
                      <div className="form-field">
                        <label>Payment Mode</label>
                        <select value={paymentMode} onChange={(e) => setPaymentMode(e.target.value)}>
                          <option value="UPI / QR">UPI / QR</option>
                          <option value="Cash">Cash Counter</option>
                          <option value="Card">Debit / Credit Card</option>
                          <option value="Split Cash+UPI">Split (Cash + UPI)</option>
                          <option value="Credit Udhaar">Credit Account (Due)</option>
                        </select>
                      </div>
                      {paymentMode === 'Split Cash+UPI' ? (
                        <div className="form-field"><label>Cash ₹ / UPI ₹</label><div style={{ display: 'flex', gap: '5px' }}><input type="number" placeholder="Cash" value={cashSplit} onChange={(e) => setCashSplit(e.target.value)} style={{ width: '50%' }} /><input type="number" placeholder="UPI" value={upiSplit} onChange={(e) => setUpiSplit(e.target.value)} style={{ width: '50%' }} /></div></div>
                      ) : (
                        <div className="form-field">
                          <label>Cash Tendered {cashTendered ? `(Return ₹${changeReturn})` : ''}</label>
                          <input type="number" placeholder="Optional change calc" value={cashTendered} onChange={(e) => setCashTendered(e.target.value)} />
                        </div>
                      )}
                    </div>

                    {grandShowDispatch(docType) && (
                      <div className="form-grid" style={{ gap: '8px' }}>
                        <div className="form-field"><label>Transport / LR #</label><input placeholder="VRL / LR-8812" value={lrNumber} onChange={(e) => setLrNumber(e.target.value)} /></div>
                        <div className="form-field"><label>E-Way Bill No.</label><input placeholder="12-digit E-Way" value={ewayNo} onChange={(e) => setEwayNo(e.target.value)} /></div>
                      </div>
                    )}

                    <button type="submit" className="btn btn-primary" disabled={submittingBill || billItems.length === 0}>
                      <Receipt size={16} /> {submittingBill ? 'Saving & Generating...' : `Save & Preview ${docType}`}
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* ===================== SALES ORDERS & QR DISPATCH VERIFIER ===================== */}
            {tab === 'sales_orders' && (
              <ErpSalesOrdersTab
                salesOrders={salesOrders}
                setSalesOrders={setSalesOrders}
                inventory={inventory}
                activeBranch={activeBranch}
                onInvoiceCreated={(inv) => {
                  setInvoices((p) => [inv, ...p]);
                  setPreviewInvoice(inv);
                  setPrintFormat('a4');
                }}
                notify={notify}
              />
            )}

            {/* ===================== DESIGN CATALOG JPEG STUDIO & ONLINE STORE ===================== */}
            {tab === 'designs' && (
              <ErpDesignStudioTab
                inventory={inventory}
                activeBranch={activeBranch}
                notify={notify}
              />
            )}

            {/* ===================== 2. P&L & TALLY GSTR-1 EXPORT ===================== */}
            {tab === 'dashboard' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }} className="no-print">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                  <h3>Live Accounting &amp; Compliance Summary</h3>
                  <button
                    type="button"
                    className="btn btn-royal btn-sm"
                    onClick={() =>
                      triggerCsv(
                        `gstr1-tally-${activeBranch?.branch_code}.csv`,
                        invoices.map((i) => ({
                          InvoiceNo: i.invoice_number,
                          Type: i.doc_type,
                          Date: String(i.created_at).slice(0, 10),
                          Customer: i.customer_name,
                          GSTIN: i.customer_gstin || 'URD',
                          State: i.customer_state,
                          Taxable: i.subtotal_inr,
                          CGST: i.cgst_inr,
                          SGST: i.sgst_inr,
                          IGST: i.igst_inr,
                          GrandTotal: i.grand_total_inr,
                          Paid: i.paid_inr,
                          Due: i.due_inr,
                        }))
                      )
                    }
                  >
                    <Download size={14} /> Export Tally / Busy GSTR-1 CSV
                  </button>
                </div>

                <div className="adm-kpi-grid">
                  <div className="adm-kpi-card"><div className="adm-kpi-top"><span>Net Sales</span><IndianRupee size={15} color="#059669" /></div><div className="adm-kpi-val">{formatMoney(kpis.totalSales, 'INR')}</div><div className="adm-kpi-sub">{invoices.length} documents issued</div></div>
                  <div className="adm-kpi-card"><div className="adm-kpi-top"><span>Cash &amp; Digital</span><Wallet size={15} color="#13294b" /></div><div className="adm-kpi-val">{formatMoney(kpis.totalPaid, 'INR')}</div><div className="adm-kpi-sub">{payments.length} receipts logged</div></div>
                  <div className="adm-kpi-card"><div className="adm-kpi-top"><span>Party Dues (Udhaar)</span><AlertTriangle size={15} color="#b91c24" /></div><div className="adm-kpi-val">{formatMoney(kpis.totalDue, 'INR')}</div><div className="adm-kpi-sub">Collect in Invoices tab</div></div>
                  <div className="adm-kpi-card"><div className="adm-kpi-top"><span>GST Collected</span><FileText size={15} color="#7c3aed" /></div><div className="adm-kpi-val">{formatMoney(kpis.totalTax, 'INR')}</div><div className="adm-kpi-sub">Ready for GSTR-1 filing</div></div>
                  <div className="adm-kpi-card"><div className="adm-kpi-top"><span>Stock Valuation</span><Boxes size={15} color="#0284c7" /></div><div className="adm-kpi-val">{formatMoney(kpis.stockValue, 'INR')}</div><div className="adm-kpi-sub">{inventory.reduce((s, i) => s + Number(i.stock_qty), 0)} total pcs</div></div>
                  <div className="adm-kpi-card"><div className="adm-kpi-top"><span>Expenses &amp; Wages</span><Scissors size={15} color="#d97706" /></div><div className="adm-kpi-val">{formatMoney(kpis.totalExpenses, 'INR')}</div><div className="adm-kpi-sub">Store ops + Karigar pay</div></div>
                </div>

                <ErpAiAnalyticsTab
                  kpis={kpis}
                  invoices={invoices}
                  inventory={inventory}
                  jobwork={jobwork}
                  salesOrders={salesOrders}
                  activeBranch={activeBranch}
                  notify={notify}
                />
              </div>
            )}

            {/* ===================== 3. BILLS, ESTIMATES, RETURNS & PRINT ===================== */}
            {tab === 'invoices' && (
              <div className="adm-panel no-print">
                <div className="adm-panel-head">
                  <h3>Invoices, Estimates, Challans &amp; Credit Notes ({filteredInvoices.length})</h3>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {['All', 'Tax Invoice', 'POS Cash Bill', 'Estimate', 'Delivery Challan', 'Credit Note'].map((f) => (
                      <button key={f} type="button" className={`tab-pill ${invDocFilter === f ? 'active' : ''}`} style={{ padding: '5px 11px', fontSize: '11.5px' }} onClick={() => setInvDocFilter(f)}>
                        {f}
                      </button>
                    ))}
                  </div>
                </div>
                {kpis.totalDue > 0 && (
                  <div style={{ padding: '10px 14px', borderRadius: '12px', background: '#fff7ed', border: '1px solid #fed7aa', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '12px', fontSize: '12.5px' }}>
                    <span>
                      <strong style={{ color: '#9a3412' }}>Udhari &amp; Credit Recovery Alert:</strong> Total pending party dues <strong>{formatMoney(kpis.totalDue, 'INR')}</strong> across {invoices.filter((x) => Number(x.due_inr) > 0).length} bills.
                    </span>
                    <span className="adm-pill adm-pill-amber">Click WA Due Reminder on any due bill</span>
                  </div>
                )}
                <div className="adm-table-wrap">
                  <table className="adm-table">
                    <thead><tr><th>Doc # &amp; Type</th><th>Party &amp; Agent</th><th>Total &amp; GST</th><th>Due / Collect</th><th>Convert / Return</th><th>Print Format</th></tr></thead>
                    <tbody>
                      {filteredInvoices.map((inv) => (
                        <tr key={inv.id}>
                          <td><strong>{inv.invoice_number}</strong><div style={{ fontSize: '11px', color: '#64748b' }}>{inv.doc_type}</div></td>
                          <td><strong>{inv.customer_name}</strong><div style={{ fontSize: '11px', color: '#64748b' }}>{inv.sales_agent} • {inv.payment_mode}</div></td>
                          <td><strong>{formatMoney(inv.grand_total_inr, 'INR')}</strong><div style={{ fontSize: '11px', color: '#64748b' }}>GST ₹{inv.cgst_inr + inv.sgst_inr + inv.igst_inr}</div></td>
                          <td>
                            {inv.due_inr === 0 ? (
                              <span className="adm-pill adm-pill-green">{inv.payment_status}</span>
                            ) : (
                              <div style={{ display: 'flex', gap: '5px', alignItems: 'center', flexWrap: 'wrap' }}>
                                <span className="adm-pill adm-pill-amber">Due ₹{inv.due_inr}</span>
                                <input type="number" placeholder="Amt" value={collectAmounts[inv.id] ?? ''} onChange={(e) => setCollectAmounts({ ...collectAmounts, [inv.id]: e.target.value })} style={{ width: '64px', padding: '3px 5px', borderRadius: '5px', border: '1px solid #cbd5e1', fontSize: '11.5px' }} />
                                <button type="button" className="adm-btn-icon" onClick={() => handleCollectDue(inv)}>Pay</button>
                                <a
                                  href={`https://api.whatsapp.com/send?phone=${String(inv.customer_phone || '').replace(/\D/g, '')}&text=${encodeURIComponent(
                                    `Namaste ${inv.customer_name}, friendly payment reminder from ${activeBranch?.branch_name || 'Ajmera Fashion'}: Invoice ${inv.invoice_number} (Total ₹${inv.grand_total_inr}) has pending balance of ₹${inv.due_inr}. Kindly arrange RTGS/UPI settlement. Thank you!`
                                  )}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="adm-btn-icon"
                                  title="Send WhatsApp Udhari Reminder"
                                >
                                  <MessageCircle size={12} color="#16a34a" />
                                </a>
                              </div>
                            )}
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                              {inv.doc_type === 'Estimate' && (
                                <button type="button" className="btn btn-gold btn-sm" style={{ padding: '4px 8px', fontSize: '11px' }} onClick={() => handleConvertEstimate(inv)}>
                                  Convert to GST Inv <ArrowRight size={11} />
                                </button>
                              )}
                              {inv.doc_type === 'Tax Invoice' && (
                                <button type="button" className="adm-btn-icon" onClick={() => handleReturnToPos(inv)}>
                                  <RotateCcw size={12} /> Return
                                </button>
                              )}
                            </div>
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                              <button type="button" className="adm-btn-icon" onClick={() => fireNativePrint('a4', inv)}><Printer size={12} /> A4</button>
                              <button type="button" className="adm-btn-icon" onClick={() => fireNativePrint('thermal', inv)}><Receipt size={12} /> 80mm</button>
                              <button type="button" className="adm-btn-icon" onClick={() => fireNativePrint('bilty', inv)} title="Print Transport Parcel Sticker"><Truck size={12} /> Bilty</button>
                              <button type="button" className="adm-btn-icon" onClick={() => { setPreviewInvoice(inv); setPrintFormat('a4'); }}>View</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ===================== 4. BARCODE INVENTORY & HANG-TAGS ===================== */}
            {tab === 'inventory' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }} className="no-print">
                <div className="adm-panel">
                  <div className="adm-panel-head"><h3>Inventory Stock, Size/Color Matrix &amp; Barcode Hang-Tags ({inventory.length})</h3></div>
                  <div className="adm-table-wrap">
                    <table className="adm-table">
                      <thead><tr><th>SKU &amp; Barcode</th><th>Garment &amp; Size/Color</th><th>HSN</th><th>MRP / Sell Rate</th><th>Stock Qty</th><th>Adjust</th><th>Hang-Tag</th></tr></thead>
                      <tbody>
                        {inventory.map((it) => (
                          <tr key={it.id}>
                            <td><strong>{it.sku}</strong><div style={{ fontSize: '11px', color: '#64748b' }}>BAR: {it.barcode}</div></td>
                            <td><strong>{it.title}</strong><div style={{ fontSize: '11px', color: '#64748b' }}>{it.variant_size} • {it.color_shade} • {it.location_rack}</div></td>
                            <td>{it.hsn_code} ({it.gst_pct}%)</td>
                            <td>₹{it.mrp_inr} / <strong>₹{it.selling_price_inr}</strong></td>
                            <td><span className={it.stock_qty <= it.min_alert_qty ? 'adm-pill adm-pill-red' : 'adm-pill adm-pill-green'}>{it.stock_qty} pcs</span></td>
                            <td style={{ display: 'flex', gap: '4px' }}>
                              <button type="button" className="adm-btn-icon" onClick={() => handleAdjustStock(it, 10)}>+10</button>
                              <button type="button" className="adm-btn-icon" onClick={() => handleAdjustStock(it, -1)}>-1</button>
                            </td>
                            <td><button type="button" className="adm-btn-icon" onClick={() => setTagItem(it)}><ScanBarcode size={13} /> Tag</button></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="adm-panel">
                  <div className="adm-panel-head"><h3>+ Add New Garment SKU with Size, Shade &amp; Barcode</h3></div>
                  <form onSubmit={handleAddSku} className="form-grid">
                    <div className="form-field"><label>SKU Code *</label><input required value={newSkuForm.sku} onChange={(e) => setNewSkuForm({ ...newSkuForm, sku: e.target.value.toUpperCase() })} /></div>
                    <div className="form-field"><label>Item Name *</label><input required value={newSkuForm.title} onChange={(e) => setNewSkuForm({ ...newSkuForm, title: e.target.value })} /></div>
                    <div className="form-field"><label>Size / Cut</label><select value={newSkuForm.variant_size} onChange={(e) => setNewSkuForm({ ...newSkuForm, variant_size: e.target.value })}>{SIZES.map((s) => <option key={s} value={s}>{s}</option>)}</select></div>
                    <div className="form-field"><label>Color Shade</label><input value={newSkuForm.color_shade} onChange={(e) => setNewSkuForm({ ...newSkuForm, color_shade: e.target.value })} /></div>
                    <div className="form-field"><label>Cost ₹</label><input type="number" value={newSkuForm.cost_price_inr} onChange={(e) => setNewSkuForm({ ...newSkuForm, cost_price_inr: e.target.value })} /></div>
                    <div className="form-field"><label>Selling Rate ₹</label><input type="number" value={newSkuForm.selling_price_inr} onChange={(e) => setNewSkuForm({ ...newSkuForm, selling_price_inr: e.target.value })} /></div>
                    <div className="form-field"><label>Tag MRP ₹</label><input type="number" value={newSkuForm.mrp_inr} onChange={(e) => setNewSkuForm({ ...newSkuForm, mrp_inr: e.target.value })} /></div>
                    <div className="form-field"><label>Opening Qty</label><input type="number" value={newSkuForm.stock_qty} onChange={(e) => setNewSkuForm({ ...newSkuForm, stock_qty: e.target.value })} /></div>
                    <div className="form-field-full"><button type="submit" className="btn btn-primary">Save SKU &amp; Generate Barcode</button></div>
                  </form>
                </div>
              </div>
            )}

            {/* ===================== 5. MULTI-LOCATION STOCK TRANSFERS ===================== */}
            {tab === 'transfers' && (
              <div className="founder-grid no-print" style={{ alignItems: 'start' }}>
                <div className="adm-panel">
                  <div className="adm-panel-head"><h3>Branch-to-Branch QR Stock Transfers ({transfers.length})</h3></div>
                  <table className="adm-table">
                    <thead><tr><th>Transfer #</th><th>Route</th><th>SKU &amp; Qty</th><th>Status</th><th>Receive</th></tr></thead>
                    <tbody>
                      {transfers.map((t) => (
                        <tr key={t.id}>
                          <td><strong>{t.transfer_no}</strong></td>
                          <td>{t.from_branch} → <strong>{t.to_branch}</strong></td>
                          <td>{t.sku} (<strong>{t.qty} pcs</strong>)</td>
                          <td><span className={t.status === 'Received' ? 'adm-pill adm-pill-green' : 'adm-pill adm-pill-amber'}>{t.status}</span></td>
                          <td>
                            {t.status !== 'Received' && (
                              <button
                                type="button"
                                className="adm-btn-icon"
                                onClick={async () => {
                                  const r = await fetch('/api/erp/operations', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'receive_transfer', id: t.id }) });
                                  const d = await r.json();
                                  if (r.ok) {
                                    setTransfers((p) => p.map((x) => x.id === t.id ? d.transfer : x));
                                    notify(`Transfer ${t.transfer_no} credited into ${t.to_branch} stock!`);
                                  }
                                }}
                              >
                                Confirm Receipt
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="adm-panel">
                  <div className="adm-panel-head"><h3>Dispatch Stock to Franchise Showroom</h3></div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      runOp({ action: 'create_transfer', from_branch: activeBranch?.branch_code, ...trfForm }, (d) => {
                        setTransfers((p) => [d.transfer, ...p]);
                        setInventory((p) => p.map((i) => i.sku === trfForm.sku ? { ...i, stock_qty: Math.max(0, i.stock_qty - Number(trfForm.qty)) } : i));
                        notify(`Created Transfer ${d.transfer.transfer_no}!`);
                      });
                    }}
                    className="form-grid"
                  >
                    <div className="form-field form-field-full">
                      <label>Select Garment SKU from {activeBranch?.branch_code} *</label>
                      <select required value={trfForm.sku} onChange={(e) => setTrfForm({ ...trfForm, sku: e.target.value })}>
                        <option value="">-- Choose SKU --</option>
                        {inventory.map((i) => <option key={i.id} value={i.sku}>{i.sku} — {i.title} ({i.stock_qty} avail)</option>)}
                      </select>
                    </div>
                    <div className="form-field">
                      <label>Destination Franchise Branch *</label>
                      <select value={trfForm.to_branch} onChange={(e) => setTrfForm({ ...trfForm, to_branch: e.target.value })}>
                        {branches.filter((b) => b.branch_code !== activeBranch?.branch_code).map((b) => (
                          <option key={b.branch_code} value={b.branch_code}>{b.branch_code} ({b.city})</option>
                        ))}
                      </select>
                    </div>
                    <div className="form-field"><label>Dispatch Qty *</label><input type="number" required value={trfForm.qty} onChange={(e) => setTrfForm({ ...trfForm, qty: e.target.value })} /></div>
                    <div className="form-field-full"><button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Create Stock Transfer Challan</button></div>
                  </form>
                </div>
              </div>
            )}

            {/* ===================== 6. RAW MATERIALS & DIGITAL BOM KARIGAR JOBWORK ===================== */}
            {tab === 'jobwork' && (
              <ErpRawAndJobworkTab
                rawMaterials={rawMaterials}
                setRawMaterials={setRawMaterials}
                jobwork={jobwork}
                setJobwork={setJobwork}
                inventory={inventory}
                runOp={runOp}
                notify={notify}
              />
            )}

            {/* ===================== 7. PURCHASE INWARDS ===================== */}
            {tab === 'purchases' && (
              <div className="founder-grid no-print" style={{ alignItems: 'start' }}>
                <div className="adm-panel">
                  <div className="adm-panel-head"><h3>Purchase Orders &amp; Inwards ({purchases.length})</h3></div>
                  <table className="adm-table">
                    <thead><tr><th>PO #</th><th>Supplier</th><th>Pcs</th><th>Amount</th><th>Status</th><th>Action</th></tr></thead>
                    <tbody>
                      {purchases.map((po) => (
                        <tr key={po.id}>
                          <td><strong>{po.po_number}</strong></td>
                          <td>{po.supplier_name}</td>
                          <td>{po.total_pcs}</td>
                          <td><strong>{formatMoney(po.total_inr, 'INR')}</strong></td>
                          <td><span className={po.inward_status === 'Inward Received' ? 'adm-pill adm-pill-green' : 'adm-pill adm-pill-amber'}>{po.inward_status}</span></td>
                          <td>
                            {po.inward_status === 'Ordered' && (
                              <button
                                type="button"
                                className="adm-btn-icon"
                                onClick={async () => {
                                  const r = await fetch('/api/erp/operations', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'receive_purchase', id: po.id }) });
                                  const d = await r.json();
                                  if (r.ok) {
                                    setPurchases((p) => p.map((x) => x.id === po.id ? d.purchase : x));
                                    notify(`PO ${po.po_number} Received!`);
                                  }
                                }}
                              >
                                Receive
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="adm-panel">
                  <div className="adm-panel-head"><h3>+ Create Purchase Order</h3></div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      runOp({ action: 'create_purchase', ...poForm }, (d) => {
                        setPurchases((p) => [d.purchase, ...p]);
                        notify(`Created ${d.purchase.po_number}!`);
                      });
                    }}
                    className="form-grid"
                  >
                    <div className="form-field form-field-full"><label>Mill / Depot Supplier *</label><input required value={poForm.supplier_name} onChange={(e) => setPoForm({ ...poForm, supplier_name: e.target.value })} /></div>
                    <div className="form-field"><label>Total Pcs</label><input type="number" value={poForm.total_pcs} onChange={(e) => setPoForm({ ...poForm, total_pcs: e.target.value })} /></div>
                    <div className="form-field"><label>Bill Total ₹</label><input type="number" value={poForm.total_inr} onChange={(e) => setPoForm({ ...poForm, total_inr: e.target.value })} /></div>
                    <div className="form-field-full"><button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Raise PO</button></div>
                  </form>
                </div>
              </div>
            )}

            {/* ===================== 8. VASTRA FOR AGENTS, BROKERS & DALALI LEDGER ===================== */}
            {tab === 'agents' && (
              <div className="founder-grid no-print" style={{ alignItems: 'start' }}>
                <div className="adm-panel">
                  <div className="adm-panel-head">
                    <div>
                      <h3>Surat Brokers, Adat &amp; Dalali Commission Ledger ({agents.length})</h3>
                      <p style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>Live billed turnover + calculated Dalali commission per textile broker/agent.</p>
                    </div>
                  </div>
                  <table className="adm-table">
                    <thead><tr><th>Agent / Broker</th><th>Rate</th><th>Total Billed</th><th>Dalali Earned</th><th>Statement</th></tr></thead>
                    <tbody>
                      {agents.map((a) => {
                        const liveBilled = Math.max(
                          Number(a.total_sales_inr || 0),
                          invoices
                            .filter((inv) => String(inv.sales_agent || '').toLowerCase() === String(a.agent_name || '').toLowerCase())
                            .reduce((s, inv) => s + Number(inv.grand_total_inr || 0), 0)
                        );
                        const earned = Math.max(
                          Number(a.commission_earned_inr || 0),
                          Math.round((liveBilled * Number(a.commission_pct || 0)) / 100)
                        );
                        return (
                          <tr key={a.id}>
                            <td><strong>{a.agent_name}</strong><div style={{ fontSize: '11px', color: '#64748b' }}>{a.phone} • {a.city}</div></td>
                            <td><span className="adm-pill adm-pill-purple">{a.commission_pct}%</span></td>
                            <td>{formatMoney(liveBilled, 'INR')}</td>
                            <td><strong style={{ color: '#059669' }}>{formatMoney(earned, 'INR')}</strong></td>
                            <td>
                              <a
                                href={`https://api.whatsapp.com/send?phone=${String(a.phone || '').replace(/\D/g, '')}&text=${encodeURIComponent(
                                  `Namaste ${a.agent_name}, Dalali / Agent Statement from ${activeBranch?.branch_name}: Billed Turnover ₹${liveBilled} @ ${a.commission_pct}% = Total Dalali Commission ₹${earned}.`
                                )}`}
                                target="_blank"
                                rel="noreferrer"
                                className="adm-btn-icon"
                              >
                                <MessageCircle size={12} /> Send Slip
                              </a>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="adm-panel">
                  <div className="adm-panel-head"><h3>+ Add Sales Agent / Broker</h3></div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      runOp({ action: 'create_agent', ...agentForm }, (d) => {
                        setAgents((p) => [...p, d.agent]);
                        setAgentForm({ agent_name: '', phone: '', city: 'Surat', commission_pct: 2 });
                        notify(`Added agent ${d.agent.agent_name}!`);
                      });
                    }}
                    className="form-grid"
                  >
                    <div className="form-field"><label>Agent / Staff Name *</label><input required value={agentForm.agent_name} onChange={(e) => setAgentForm({ ...agentForm, agent_name: e.target.value })} /></div>
                    <div className="form-field"><label>Commission %</label><input type="number" step="0.5" value={agentForm.commission_pct} onChange={(e) => setAgentForm({ ...agentForm, commission_pct: e.target.value })} /></div>
                    <div className="form-field"><label>Phone</label><input value={agentForm.phone} onChange={(e) => setAgentForm({ ...agentForm, phone: e.target.value })} /></div>
                    <div className="form-field"><label>City</label><input value={agentForm.city} onChange={(e) => setAgentForm({ ...agentForm, city: e.target.value })} /></div>
                    <div className="form-field-full"><button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Save Agent Profile</button></div>
                  </form>
                </div>
              </div>
            )}

            {/* ===================== 9. KHATA, EXPENSES & DAY-END EOD CLOSE ===================== */}
            {tab === 'khata' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }} className="no-print">
                <div className="adm-panel" style={{ borderColor: '#cbd5e1', background: 'linear-gradient(135deg, #f8fafc, #ecfdf5)' }}>
                  <div className="adm-panel-head">
                    <div>
                      <h3><Calculator size={18} style={{ verticalAlign: 'middle', marginRight: '6px' }} /> Petpooja-Style Day-End Cash Register Closing (EOD)</h3>
                      <p style={{ fontSize: '12.5px', color: '#475569', marginTop: '3px' }}>
                        Today: Cash Sales <strong>₹{kpis.todayCash}</strong> • Digital UPI/Card <strong>₹{kpis.todayDigital}</strong> • Credit <strong>₹{kpis.todayCredit}</strong> • Expenses <strong>₹{kpis.todayExpenses}</strong>
                      </p>
                    </div>
                  </div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      runOp(
                        {
                          action: 'close_day',
                          opening_cash_inr: eodForm.opening_cash_inr,
                          cash_sales_inr: kpis.todayCash,
                          digital_sales_inr: kpis.todayDigital,
                          credit_sales_inr: kpis.todayCredit,
                          expenses_inr: kpis.todayExpenses,
                          actual_cash_inr: eodForm.actual_cash_inr || (Number(eodForm.opening_cash_inr) + kpis.todayCash - kpis.todayExpenses),
                          closed_by: eodForm.closed_by,
                          notes: eodForm.notes,
                        },
                        (d) => {
                          setEodClosings((p) => [d.closing, ...p]);
                          notify(`Day Register Closed! Drawer Variance: ₹${d.closing.variance_inr}`);
                        }
                      );
                    }}
                    className="form-grid"
                  >
                    <div className="form-field"><label>Opening Drawer Cash (₹)</label><input type="number" value={eodForm.opening_cash_inr} onChange={(e) => setEodForm({ ...eodForm, opening_cash_inr: e.target.value })} /></div>
                    <div className="form-field"><label>Actual Cash Counted (₹)</label><input type="number" required value={eodForm.actual_cash_inr} onChange={(e) => setEodForm({ ...eodForm, actual_cash_inr: e.target.value })} /></div>
                    <div className="form-field"><label>Closed By Cashier</label><input value={eodForm.closed_by} onChange={(e) => setEodForm({ ...eodForm, closed_by: e.target.value })} /></div>
                    <div className="form-field" style={{ justifyContent: 'flex-end' }}><button type="submit" className="btn btn-primary">Close Today&apos;s Register</button></div>
                  </form>

                  {eodClosings.length > 0 && (
                    <table className="adm-table" style={{ marginTop: '14px' }}>
                      <thead><tr><th>Date</th><th>Expected Cash</th><th>Actual Cash</th><th>Variance</th><th>Cashier</th></tr></thead>
                      <tbody>
                        {eodClosings.slice(0, 5).map((eod) => (
                          <tr key={eod.id}>
                            <td>{String(eod.closing_date).slice(0, 10)}</td>
                            <td>₹{eod.expected_cash_inr}</td>
                            <td><strong>₹{eod.actual_cash_inr}</strong></td>
                            <td><span className={eod.variance_inr === 0 ? 'adm-pill adm-pill-green' : 'adm-pill adm-pill-amber'}>₹{eod.variance_inr}</span></td>
                            <td>{eod.closed_by}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>

                <div className="founder-grid" style={{ alignItems: 'start' }}>
                  <div className="adm-panel">
                    <div className="adm-panel-head"><h3>Party Khata Ledger ({customers.length})</h3></div>
                    <table className="adm-table" style={{ marginBottom: '16px' }}>
                      <thead><tr><th>Party</th><th>City/State</th><th>Balance Due</th><th>Reminder</th></tr></thead>
                      <tbody>
                        {customers.map((c) => (
                          <tr key={c.id}>
                            <td><strong>{c.name}</strong><div style={{ fontSize: '11px', color: '#64748b' }}>{c.phone}</div></td>
                            <td>{c.city}, {c.state}</td>
                            <td><strong style={{ color: c.outstanding_balance_inr > 0 ? '#b91c24' : '#059669' }}>{formatMoney(c.outstanding_balance_inr, 'INR')}</strong></td>
                            <td>
                              {c.outstanding_balance_inr > 0 && c.phone && (
                                <a
                                  href={`https://api.whatsapp.com/send?phone=${String(c.phone).replace(/\D/g, '')}&text=${encodeURIComponent(
                                    `Namaste ${c.name} ji, gentle payment reminder from ${activeBranch?.branch_name}: pending balance is ₹${c.outstanding_balance_inr.toLocaleString('en-IN')}. Please share payment confirmation via UPI/NEFT.`
                                  )}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="adm-btn-icon"
                                >
                                  <MessageCircle size={12} /> Remind
                                </a>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <form onSubmit={(e) => { e.preventDefault(); runOp({ action: 'create_customer', ...custForm }, (d) => { setCustomers((p) => [d.customer, ...p]); setCustForm({ name: '', phone: '', gstin: '', party_type: 'Wholesale Party', city: '', state: 'Gujarat' }); notify(`Added party ${d.customer.name}!`); }); }} className="form-grid">
                      <div className="form-field"><label>Party Name *</label><input required value={custForm.name} onChange={(e) => setCustForm({ ...custForm, name: e.target.value })} /></div>
                      <div className="form-field"><label>Phone *</label><input required value={custForm.phone} onChange={(e) => setCustForm({ ...custForm, phone: e.target.value })} /></div>
                      <div className="form-field"><label>State</label><input value={custForm.state} onChange={(e) => setCustForm({ ...custForm, state: e.target.value })} /></div>
                      <div className="form-field" style={{ justifyContent: 'flex-end' }}><button type="submit" className="btn btn-royal btn-sm">Add Party</button></div>
                    </form>
                  </div>

                  <div className="adm-panel">
                    <div className="adm-panel-head"><h3>Store Daily Expenses ({expenses.length})</h3></div>
                    <table className="adm-table" style={{ marginBottom: '16px' }}>
                      <thead><tr><th>Head</th><th>Notes</th><th>Amount</th></tr></thead>
                      <tbody>
                        {expenses.map((ex) => (
                          <tr key={ex.id}><td><strong>{ex.expense_head}</strong></td><td>{ex.notes || '-'}</td><td><strong>{formatMoney(ex.amount_inr, 'INR')}</strong></td></tr>
                        ))}
                      </tbody>
                    </table>
                    <form onSubmit={(e) => { e.preventDefault(); runOp({ action: 'create_expense', ...expForm }, (d) => { setExpenses((p) => [d.expense, ...p]); notify(`Logged ₹${d.expense.amount_inr}!`); }); }} className="form-grid">
                      <div className="form-field"><label>Head</label><select value={expForm.expense_head} onChange={(e) => setExpForm({ ...expForm, expense_head: e.target.value })}><option value="Transport / Freight">Transport / Freight</option><option value="Store Rent">Store Rent</option><option value="Staff Salary">Staff Salary</option><option value="Electricity">Electricity</option><option value="Hospitality">Hospitality</option><option value="Marketing">Marketing</option></select></div>
                      <div className="form-field"><label>Amount ₹</label><input type="number" required value={expForm.amount_inr} onChange={(e) => setExpForm({ ...expForm, amount_inr: e.target.value })} /></div>
                      <div className="form-field form-field-full"><button type="submit" className="btn btn-primary btn-sm">Log Expense</button></div>
                    </form>
                  </div>
                </div>
              </div>
            )}

            {/* ===================== 10. STAFF ROLES, SUPPORT & LAUNCH FRANCHISE STORE ERP ===================== */}
            {tab === 'provision' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }} className="no-print">
                <ErpStaffRolesTab
                  staffRoles={staffRoles}
                  setStaffRoles={setStaffRoles}
                  runOp={runOp}
                  notify={notify}
                />

                <div className="adm-panel" style={{ maxWidth: '760px' }}>
                  <div className="adm-panel-head">
                    <div>
                      <h3>Provision Complete ERP System for a New Franchise Showroom</h3>
                      <p style={{ fontSize: '13px', color: '#64748b', marginTop: '3px' }}>
                        One click provisions isolated GST billing, Petpooja POS counter, barcode hang-tags, stock &amp; khata for any new showroom!
                      </p>
                    </div>
                  </div>
                  <form onSubmit={handleProvisionBranch} className="form-grid">
                    <div className="form-field"><label>Branch Code * (e.g. TRENDS-INDORE)</label><input required value={newBranchForm.branch_code} onChange={(e) => setNewBranchForm({ ...newBranchForm, branch_code: e.target.value.toUpperCase() })} /></div>
                    <div className="form-field"><label>Brand *</label><select value={newBranchForm.brand_type} onChange={(e) => setNewBranchForm({ ...newBranchForm, brand_type: e.target.value })}><option value="Ajmera Trends">Ajmera Trends Franchise</option><option value="Little Wings">Little Wings Kids Store</option><option value="Ajmera HQ">Ajmera Warehouse Hub</option></select></div>
                    <div className="form-field form-field-full"><label>Showroom Name *</label><input required value={newBranchForm.branch_name} onChange={(e) => setNewBranchForm({ ...newBranchForm, branch_name: e.target.value })} /></div>
                    <div className="form-field"><label>Owner Name *</label><input required value={newBranchForm.owner_name} onChange={(e) => setNewBranchForm({ ...newBranchForm, owner_name: e.target.value })} /></div>
                    <div className="form-field"><label>GSTIN</label><input value={newBranchForm.gstin} onChange={(e) => setNewBranchForm({ ...newBranchForm, gstin: e.target.value.toUpperCase() })} /></div>
                    <div className="form-field"><label>City *</label><input required value={newBranchForm.city} onChange={(e) => setNewBranchForm({ ...newBranchForm, city: e.target.value })} /></div>
                    <div className="form-field"><label>State *</label><input required value={newBranchForm.state} onChange={(e) => setNewBranchForm({ ...newBranchForm, state: e.target.value })} /></div>
                    <div className="form-field"><label>Phone *</label><input required value={newBranchForm.phone} onChange={(e) => setNewBranchForm({ ...newBranchForm, phone: e.target.value })} /></div>
                    <div className="form-field"><label>Address</label><input value={newBranchForm.address} onChange={(e) => setNewBranchForm({ ...newBranchForm, address: e.target.value })} /></div>
                    <div className="form-field-full"><button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Create Store ERP &amp; Auto-Load Inventory</button></div>
                  </form>
                </div>
              </div>
            )}
          </main>
        </div>

        {/* ===================== PREVIEW MODAL WITH TRUE FULL-PAGE PRINT TRIGGER ===================== */}
        {previewInvoice && (
          <div className="modal-backdrop no-print" onClick={() => setPreviewInvoice(null)}>
            <div className="modal-card" style={{ maxWidth: printFormat === 'thermal' ? '400px' : '820px' }} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
              <div className="modal-head">
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <button type="button" className={`tab-pill ${printFormat === 'a4' ? 'active' : ''}`} onClick={() => setPrintFormat('a4')} style={{ fontSize: '12px', padding: '5px 12px' }}>A4 GST Tax Invoice</button>
                  <button type="button" className={`tab-pill ${printFormat === 'thermal' ? 'active' : ''}`} onClick={() => setPrintFormat('thermal')} style={{ fontSize: '12px', padding: '5px 12px' }}>80mm Thermal POS</button>
                </div>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <a
                    href={`https://api.whatsapp.com/send?phone=${String(previewInvoice.customer_phone || '').replace(/\D/g, '')}&text=${encodeURIComponent(
                      `Namaste ${previewInvoice.customer_name}, Invoice ${previewInvoice.invoice_number} (${previewInvoice.doc_type}) from ${activeBranch?.branch_name}: Grand Total ₹${previewInvoice.grand_total_inr} | Paid ₹${previewInvoice.paid_inr} | Due ₹${previewInvoice.due_inr}.`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-outline btn-sm"
                    style={{ background: 'rgba(255,255,255,0.1)', color: '#a7f3d0', borderColor: 'rgba(167,243,208,0.4)' }}
                  >
                    <MessageCircle size={14} /> WhatsApp Bill
                  </a>
                  <button type="button" className="btn btn-gold btn-sm" onClick={() => fireNativePrint(printFormat, previewInvoice)}>
                    <Printer size={14} /> Print Full {printFormat === 'thermal' ? 'Receipt' : 'A4 Bill'}
                  </button>
                  <button type="button" className="modal-close" onClick={() => setPreviewInvoice(null)}><X size={18} /></button>
                </div>
              </div>
              <div className="modal-body" style={{ maxHeight: '80vh', overflowY: 'auto' }}>
                {printFormat === 'thermal' ? (
                  <ErpThermalReceipt invoice={previewInvoice} branch={activeBranch} />
                ) : (
                  <ErpA4TaxInvoice invoice={previewInvoice} branch={activeBranch} />
                )}
              </div>
            </div>
          </div>
        )}

        {/* ===================== BARCODE HANG-TAG PREVIEW MODAL ===================== */}
        {tagItem && (
          <div className="modal-backdrop no-print" onClick={() => setTagItem(null)}>
            <div className="modal-card" style={{ maxWidth: '340px' }} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
              <div className="modal-head">
                <h3>Garment Hang-Tag</h3>
                <button type="button" className="modal-close" onClick={() => setTagItem(null)}><X size={18} /></button>
              </div>
              <div className="modal-body" style={{ textAlign: 'center' }}>
                <ErpBarcodeHangTag item={tagItem} branch={activeBranch} />
                <button type="button" className="btn btn-primary btn-sm" style={{ marginTop: '14px', width: '100%' }} onClick={() => fireNativePrint('tag', tagItem)}>
                  <Printer size={14} /> Print 4-Up A4 Hang-Tag Sheet
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function grandShowDispatch(docType) {
  return docType === 'Tax Invoice' || docType === 'Delivery Challan';
}
