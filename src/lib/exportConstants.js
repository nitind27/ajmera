export const INCOTERMS_GUIDE = [
  {
    code: 'EXW',
    title: 'Ex-Works (Surat Mill / Warehouse)',
    hindi: 'Buyer khud Surat factory se maal uthayega; shipping/customs buyer ka.',
    sellerRisk: 'Lowest (Factory Gate)',
  },
  {
    code: 'FOB',
    title: 'Free On Board (Nhava Sheva / Mumbai Air)',
    hindi: 'Surat se India port/customs clearance (Shipping Bill/LEO) hamara; sea/air freight buyer ka.',
    sellerRisk: 'Till Indian Port Ship Rail',
  },
  {
    code: 'CFR',
    title: 'Cost & Freight',
    hindi: 'FOB + Sea/Air Freight hamara; Transit Insurance buyer karwayega.',
    sellerRisk: 'Freight Paid, Risk Passes at Origin',
  },
  {
    code: 'CIF',
    title: 'Cost, Insurance & Freight',
    hindi: 'Sabse popular B2B Export term: Maal + Sea/Air Freight + Marine Insurance destination port tak hamara.',
    sellerRisk: 'Covers Freight + Insurance to Buyer Port',
  },
  {
    code: 'CIP',
    title: 'Carriage & Insurance Paid To (Air Cargo)',
    hindi: 'Air courier/cargo shipments ke liye CIF ka equivalent.',
    sellerRisk: 'Covers Air Freight + All-Risk Insurance',
  },
  {
    code: 'DDP',
    title: 'Delivered Duty Paid (Doorstep)',
    hindi: 'VIP Boutique Doorstep delivery: Freight + Destination Import Duty sab hum pay karke shop tak pahunchate hain.',
    sellerRisk: 'Highest (Full Doorstep Delivery)',
  },
];

export const HSN_TEXTILE_GUIDE = [
  { hsn: '5407', item: 'Synthetic / Viscose / Georgette / Banarasi Sarees', gstLut: '0% under LUT', rodtep: '2.8%', dbk: '1.7%' },
  { hsn: '5007', item: 'Pure Silk / Kanjivaram Silk Sarees', gstLut: '0% under LUT', rodtep: '3.1%', dbk: '1.9%' },
  { hsn: '5208', item: 'Cotton / Chanderi Printed Sarees & Dress Material', gstLut: '0% under LUT', rodtep: '2.6%', dbk: '1.6%' },
  { hsn: '6204', item: 'Women Salwar Suits, Kurtis, Lehengas (Woven)', gstLut: '0% under LUT', rodtep: '2.9%', dbk: '1.8%' },
  { hsn: '6209', item: 'Kids Ethnic Wear (Little Wings Export Lots)', gstLut: '0% under LUT', rodtep: '2.8%', dbk: '1.7%' },
  { hsn: '6211', item: 'Bridal Lehenga Choli Sets / Dupatta Ensembles', gstLut: '0% under LUT', rodtep: '3.0%', dbk: '1.8%' },
];
