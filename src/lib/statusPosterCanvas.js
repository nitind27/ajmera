export const STATUS_THEMES = {
  'Wedding Couture': { bgTop: '#0b162c', bgBot: '#4c0519', accent: '#fde68a', chipBg: '#b91c24', tag: 'WEDDING EXCLUSIVE' },
  'Diwali Royal': { bgTop: '#1e1b4b', bgBot: '#7c2d12', accent: '#fcd34d', chipBg: '#d97706', tag: 'DIWALI FESTIVE DROP' },
  'Festive Emerald': { bgTop: '#064e3b', bgBot: '#0b162c', accent: '#a7f3d0', chipBg: '#059669', tag: 'EID & FESTIVE EDIT' },
  'Boutique Ivory': { bgTop: '#faf7f2', bgBot: '#f3ede2', accent: '#b91c24', chipBg: '#0b162c', tag: 'NEW ARRIVAL', darkText: true },
};

/**
 * Generates and downloads a 1080x1920 (9:16) WhatsApp Status / IG Story HD PNG
 * completely white-labeled for the reseller / shopkeeper.
 */
export function downloadStatusStoryPng({
  product,
  brandName = 'Designer Boutique',
  whatsappPhone = '',
  displayPriceInr,
  themeKey = 'Wedding Couture',
}) {
  return new Promise((resolve) => {
    const theme = STATUS_THEMES[themeKey] || STATUS_THEMES['Wedding Couture'];
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext('2d');

    // Background Gradient
    const grad = ctx.createLinearGradient(0, 0, 0, 1920);
    grad.addColorStop(0, theme.bgTop);
    grad.addColorStop(1, theme.bgBot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1920);

    // Subtle Gold Perimeter Border
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 4;
    ctx.strokeRect(36, 36, 1008, 1848);

    // Top Brand Header
    ctx.fillStyle = theme.chipBg;
    ctx.fillRect(80, 88, 360, 52);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(theme.tag, 104, 122);

    ctx.fillStyle = theme.darkText ? '#0b162c' : '#ffffff';
    ctx.font = 'bold 54px serif';
    ctx.fillText(String(brandName).slice(0, 26), 80, 215);

    ctx.fillStyle = theme.accent;
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText(`${product.fabric || 'Premium Designer'} • ${product.color_name || 'Assorted Shades'}`, 80, 268);

    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      // Framed Photo Card
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(74, 308, 932, 1140);
      ctx.drawImage(img, 90, 324, 900, 1108);

      // Product Title & Custom Retail Price Box
      ctx.fillStyle = theme.darkText ? '#0b162c' : '#ffffff';
      ctx.font = 'bold 46px serif';
      ctx.fillText(String(product.title || 'New Launch').slice(0, 32), 80, 1545);

      ctx.fillStyle = theme.accent;
      ctx.font = 'bold 72px sans-serif';
      const priceText = `₹${Number(displayPriceInr || product.suggested_mrp_inr || 799).toLocaleString('en-IN')}`;
      ctx.fillText(priceText, 80, 1650);

      ctx.fillStyle = theme.darkText ? '#475569' : '#e2e8f0';
      ctx.font = 'bold 30px sans-serif';
      ctx.fillText('/ Pc  •  Ready Stock Dispatch', 80 + ctx.measureText(priceText).width + 20, 1642);

      // WhatsApp Callout Footer
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(80, 1715, 920, 108);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 34px sans-serif';
      ctx.fillText(
        `DM / WhatsApp to Order: ${whatsappPhone || 'Message Us Now'}`,
        118,
        1782
      );

      const link = document.createElement('a');
      link.download = `status-${String(product.sku || 'design').toLowerCase()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      resolve(true);
    };
    img.onerror = () => resolve(false);
    img.src = product.image_url || '/images/products/af-saree-1.jpg';
  });
}
