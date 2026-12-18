import type { Columns, DocType, LangId } from '../types'

/** Labels printed on the document itself, in every supported language. */
export interface Strings {
  docs: Record<DocType, string>
  billTo: string
  preparedFor: string
  vendor: string
  from: string
  number: string
  issueDate: string
  dueDate: string
  validUntil: string
  paymentDate: string
  deliveryDate: string
  description: string
  qty: string
  rate: string
  hours: string
  hourlyRate: string
  days: string
  dayRate: string
  unitPrice: string
  amount: string
  subtotal: string
  discount: string
  tax: string
  shipping: string
  total: string
  amountPaid: string
  balanceDue: string
  totalCredit: string
  paymentDetails: string
  notes: string
  terms: string
  taxId: string
  paid: string
  accepted: string
  signature: string
  empty: string
  payOnline: string
  scanToPay: string
  deposit: string
}

export const LANGUAGES: { id: LangId; name: string; locale: string }[] = [
  { id: 'en', name: 'English', locale: 'en-US' },
  { id: 'es', name: 'Español', locale: 'es-ES' },
  { id: 'fr', name: 'Français', locale: 'fr-FR' },
  { id: 'de', name: 'Deutsch', locale: 'de-DE' },
  { id: 'it', name: 'Italiano', locale: 'it-IT' },
  { id: 'pt', name: 'Português', locale: 'pt-BR' },
  { id: 'nl', name: 'Nederlands', locale: 'nl-NL' },
  { id: 'sv', name: 'Svenska', locale: 'sv-SE' },
  { id: 'pl', name: 'Polski', locale: 'pl-PL' },
  { id: 'tr', name: 'Türkçe', locale: 'tr-TR' },
  { id: 'id', name: 'Bahasa Indonesia', locale: 'id-ID' },
  { id: 'ja', name: '日本語', locale: 'ja-JP' },
  { id: 'zh', name: '中文 (简体)', locale: 'zh-CN' },
  { id: 'ko', name: '한국어', locale: 'ko-KR' },
  { id: 'hi', name: 'हिन्दी', locale: 'hi-IN' },
  { id: 'ru', name: 'Русский', locale: 'ru-RU' },
]

const en: Strings = {
  docs: { invoice: 'Invoice', quote: 'Quote', estimate: 'Estimate', proforma: 'Proforma Invoice', receipt: 'Receipt', credit: 'Credit Note', po: 'Purchase Order' },
  billTo: 'Bill to', preparedFor: 'Prepared for', vendor: 'Vendor', from: 'From', number: 'Number',
  issueDate: 'Issue date', dueDate: 'Due date', validUntil: 'Valid until', paymentDate: 'Payment date', deliveryDate: 'Delivery date',
  description: 'Description', qty: 'Qty', rate: 'Rate', hours: 'Hours', hourlyRate: 'Hourly rate', days: 'Days', dayRate: 'Day rate',
  unitPrice: 'Unit price', amount: 'Amount', subtotal: 'Subtotal', discount: 'Discount', tax: 'Tax', shipping: 'Shipping',
  total: 'Total', amountPaid: 'Amount paid', balanceDue: 'Balance due', totalCredit: 'Total credit',
  paymentDetails: 'Payment details', notes: 'Notes', terms: 'Terms & conditions', taxId: 'Tax ID',
  paid: 'PAID', accepted: 'ACCEPTED', signature: 'Authorized signature', empty: 'Add line items to see them here',
  payOnline: 'Pay online', scanToPay: 'Scan to pay', deposit: 'Deposit required',
}

const es: Strings = {
  docs: { invoice: 'Factura', quote: 'Presupuesto', estimate: 'Estimación', proforma: 'Factura Proforma', receipt: 'Recibo', credit: 'Nota de Crédito', po: 'Orden de Compra' },
  billTo: 'Facturar a', preparedFor: 'Preparado para', vendor: 'Proveedor', from: 'De', number: 'Número',
  issueDate: 'Fecha de emisión', dueDate: 'Fecha de vencimiento', validUntil: 'Válido hasta', paymentDate: 'Fecha de pago', deliveryDate: 'Fecha de entrega',
  description: 'Descripción', qty: 'Cant.', rate: 'Precio', hours: 'Horas', hourlyRate: 'Precio/hora', days: 'Días', dayRate: 'Precio/día',
  unitPrice: 'Precio unitario', amount: 'Importe', subtotal: 'Subtotal', discount: 'Descuento', tax: 'Impuesto', shipping: 'Envío',
  total: 'Total', amountPaid: 'Importe pagado', balanceDue: 'Saldo pendiente', totalCredit: 'Total del crédito',
  paymentDetails: 'Datos de pago', notes: 'Notas', terms: 'Términos y condiciones', taxId: 'NIF',
  paid: 'PAGADO', accepted: 'ACEPTADO', signature: 'Firma autorizada', empty: 'Añade conceptos para verlos aquí',
  payOnline: 'Pagar en línea', scanToPay: 'Escanea para pagar', deposit: 'Anticipo requerido',
}

const fr: Strings = {
  docs: { invoice: 'Facture', quote: 'Devis', estimate: 'Estimation', proforma: 'Facture Proforma', receipt: 'Reçu', credit: 'Avoir', po: 'Bon de Commande' },
  billTo: 'Facturé à', preparedFor: 'Préparé pour', vendor: 'Fournisseur', from: 'De', number: 'Numéro',
  issueDate: "Date d'émission", dueDate: "Date d'échéance", validUntil: "Valable jusqu'au", paymentDate: 'Date de paiement', deliveryDate: 'Date de livraison',
  description: 'Description', qty: 'Qté', rate: 'Prix', hours: 'Heures', hourlyRate: 'Taux horaire', days: 'Jours', dayRate: 'Tarif journalier',
  unitPrice: 'Prix unitaire', amount: 'Montant', subtotal: 'Sous-total', discount: 'Remise', tax: 'Taxe', shipping: 'Livraison',
  total: 'Total', amountPaid: 'Montant payé', balanceDue: 'Solde dû', totalCredit: "Total de l'avoir",
  paymentDetails: 'Coordonnées de paiement', notes: 'Notes', terms: 'Conditions générales', taxId: 'N° TVA',
  paid: 'PAYÉ', accepted: 'ACCEPTÉ', signature: 'Signature autorisée', empty: 'Ajoutez des lignes pour les voir ici',
  payOnline: 'Payer en ligne', scanToPay: 'Scannez pour payer', deposit: 'Acompte demandé',
}

const de: Strings = {
  docs: { invoice: 'Rechnung', quote: 'Angebot', estimate: 'Kostenvoranschlag', proforma: 'Proformarechnung', receipt: 'Quittung', credit: 'Gutschrift', po: 'Bestellung' },
  billTo: 'Rechnung an', preparedFor: 'Erstellt für', vendor: 'Lieferant', from: 'Von', number: 'Nummer',
  issueDate: 'Rechnungsdatum', dueDate: 'Fälligkeitsdatum', validUntil: 'Gültig bis', paymentDate: 'Zahlungsdatum', deliveryDate: 'Lieferdatum',
  description: 'Beschreibung', qty: 'Menge', rate: 'Preis', hours: 'Stunden', hourlyRate: 'Stundensatz', days: 'Tage', dayRate: 'Tagessatz',
  unitPrice: 'Einzelpreis', amount: 'Betrag', subtotal: 'Zwischensumme', discount: 'Rabatt', tax: 'Steuer', shipping: 'Versand',
  total: 'Gesamt', amountPaid: 'Bezahlter Betrag', balanceDue: 'Offener Betrag', totalCredit: 'Gutschriftsbetrag',
  paymentDetails: 'Zahlungsinformationen', notes: 'Hinweise', terms: 'Geschäftsbedingungen', taxId: 'USt-IdNr.',
  paid: 'BEZAHLT', accepted: 'ANGENOMMEN', signature: 'Unterschrift', empty: 'Fügen Sie Positionen hinzu',
  payOnline: 'Online bezahlen', scanToPay: 'Zum Bezahlen scannen', deposit: 'Anzahlung',
}

const it: Strings = {
  docs: { invoice: 'Fattura', quote: 'Preventivo', estimate: 'Stima', proforma: 'Fattura Proforma', receipt: 'Ricevuta', credit: 'Nota di Credito', po: "Ordine d'Acquisto" },
  billTo: 'Fatturare a', preparedFor: 'Preparato per', vendor: 'Fornitore', from: 'Da', number: 'Numero',
  issueDate: 'Data di emissione', dueDate: 'Data di scadenza', validUntil: 'Valido fino al', paymentDate: 'Data di pagamento', deliveryDate: 'Data di consegna',
  description: 'Descrizione', qty: 'Qtà', rate: 'Prezzo', hours: 'Ore', hourlyRate: 'Tariffa oraria', days: 'Giorni', dayRate: 'Tariffa giornaliera',
  unitPrice: 'Prezzo unitario', amount: 'Importo', subtotal: 'Subtotale', discount: 'Sconto', tax: 'Imposta', shipping: 'Spedizione',
  total: 'Totale', amountPaid: 'Importo pagato', balanceDue: 'Saldo dovuto', totalCredit: 'Totale credito',
  paymentDetails: 'Dati di pagamento', notes: 'Note', terms: 'Termini e condizioni', taxId: 'P. IVA',
  paid: 'PAGATO', accepted: 'ACCETTATO', signature: 'Firma autorizzata', empty: 'Aggiungi voci per vederle qui',
  payOnline: 'Paga online', scanToPay: 'Scansiona per pagare', deposit: 'Acconto richiesto',
}

const pt: Strings = {
  docs: { invoice: 'Fatura', quote: 'Orçamento', estimate: 'Estimativa', proforma: 'Fatura Proforma', receipt: 'Recibo', credit: 'Nota de Crédito', po: 'Pedido de Compra' },
  billTo: 'Faturar para', preparedFor: 'Preparado para', vendor: 'Fornecedor', from: 'De', number: 'Número',
  issueDate: 'Data de emissão', dueDate: 'Data de vencimento', validUntil: 'Válido até', paymentDate: 'Data de pagamento', deliveryDate: 'Data de entrega',
  description: 'Descrição', qty: 'Qtd.', rate: 'Preço', hours: 'Horas', hourlyRate: 'Valor/hora', days: 'Dias', dayRate: 'Valor/dia',
  unitPrice: 'Preço unitário', amount: 'Valor', subtotal: 'Subtotal', discount: 'Desconto', tax: 'Imposto', shipping: 'Frete',
  total: 'Total', amountPaid: 'Valor pago', balanceDue: 'Saldo devedor', totalCredit: 'Total do crédito',
  paymentDetails: 'Dados de pagamento', notes: 'Observações', terms: 'Termos e condições', taxId: 'CNPJ/CPF',
  paid: 'PAGO', accepted: 'ACEITO', signature: 'Assinatura autorizada', empty: 'Adicione itens para vê-los aqui',
  payOnline: 'Pagar online', scanToPay: 'Escaneie para pagar', deposit: 'Sinal necessário',
}

const nl: Strings = {
  docs: { invoice: 'Factuur', quote: 'Offerte', estimate: 'Kostenraming', proforma: 'Proformafactuur', receipt: 'Kwitantie', credit: 'Creditnota', po: 'Inkooporder' },
  billTo: 'Factuur aan', preparedFor: 'Opgesteld voor', vendor: 'Leverancier', from: 'Van', number: 'Nummer',
  issueDate: 'Factuurdatum', dueDate: 'Vervaldatum', validUntil: 'Geldig tot', paymentDate: 'Betaaldatum', deliveryDate: 'Leverdatum',
  description: 'Omschrijving', qty: 'Aantal', rate: 'Prijs', hours: 'Uren', hourlyRate: 'Uurtarief', days: 'Dagen', dayRate: 'Dagtarief',
  unitPrice: 'Stukprijs', amount: 'Bedrag', subtotal: 'Subtotaal', discount: 'Korting', tax: 'Btw', shipping: 'Verzending',
  total: 'Totaal', amountPaid: 'Betaald bedrag', balanceDue: 'Openstaand bedrag', totalCredit: 'Totaal credit',
  paymentDetails: 'Betaalgegevens', notes: 'Opmerkingen', terms: 'Algemene voorwaarden', taxId: 'Btw-nummer',
  paid: 'BETAALD', accepted: 'GEACCEPTEERD', signature: 'Handtekening', empty: 'Voeg regels toe om ze hier te zien',
  payOnline: 'Online betalen', scanToPay: 'Scan om te betalen', deposit: 'Vereiste aanbetaling',
}

const sv: Strings = {
  docs: { invoice: 'Faktura', quote: 'Offert', estimate: 'Kostnadsförslag', proforma: 'Proformafaktura', receipt: 'Kvitto', credit: 'Kreditnota', po: 'Inköpsorder' },
  billTo: 'Faktureras till', preparedFor: 'Upprättad för', vendor: 'Leverantör', from: 'Från', number: 'Nummer',
  issueDate: 'Fakturadatum', dueDate: 'Förfallodatum', validUntil: 'Giltig till', paymentDate: 'Betaldatum', deliveryDate: 'Leveransdatum',
  description: 'Beskrivning', qty: 'Antal', rate: 'Pris', hours: 'Timmar', hourlyRate: 'Timpris', days: 'Dagar', dayRate: 'Dagpris',
  unitPrice: 'Á-pris', amount: 'Belopp', subtotal: 'Delsumma', discount: 'Rabatt', tax: 'Moms', shipping: 'Frakt',
  total: 'Totalt', amountPaid: 'Betalt belopp', balanceDue: 'Att betala', totalCredit: 'Total kredit',
  paymentDetails: 'Betalningsuppgifter', notes: 'Anteckningar', terms: 'Villkor', taxId: 'Momsreg.nr',
  paid: 'BETALD', accepted: 'ACCEPTERAD', signature: 'Underskrift', empty: 'Lägg till rader för att se dem här',
  payOnline: 'Betala online', scanToPay: 'Skanna för att betala', deposit: 'Handpenning',
}

const pl: Strings = {
  docs: { invoice: 'Faktura', quote: 'Oferta', estimate: 'Kosztorys', proforma: 'Faktura Proforma', receipt: 'Pokwitowanie', credit: 'Faktura Korygująca', po: 'Zamówienie' },
  billTo: 'Nabywca', preparedFor: 'Przygotowano dla', vendor: 'Dostawca', from: 'Sprzedawca', number: 'Numer',
  issueDate: 'Data wystawienia', dueDate: 'Termin płatności', validUntil: 'Ważna do', paymentDate: 'Data płatności', deliveryDate: 'Data dostawy',
  description: 'Opis', qty: 'Ilość', rate: 'Cena', hours: 'Godziny', hourlyRate: 'Stawka godz.', days: 'Dni', dayRate: 'Stawka dzienna',
  unitPrice: 'Cena jedn.', amount: 'Wartość', subtotal: 'Suma częściowa', discount: 'Rabat', tax: 'Podatek', shipping: 'Wysyłka',
  total: 'Razem', amountPaid: 'Zapłacono', balanceDue: 'Do zapłaty', totalCredit: 'Kwota korekty',
  paymentDetails: 'Dane do płatności', notes: 'Uwagi', terms: 'Warunki', taxId: 'NIP',
  paid: 'ZAPŁACONO', accepted: 'ZAAKCEPTOWANO', signature: 'Podpis', empty: 'Dodaj pozycje, aby je tu zobaczyć',
  payOnline: 'Zapłać online', scanToPay: 'Zeskanuj, aby zapłacić', deposit: 'Wymagana zaliczka',
}

const tr: Strings = {
  docs: { invoice: 'Fatura', quote: 'Teklif', estimate: 'Maliyet Tahmini', proforma: 'Proforma Fatura', receipt: 'Makbuz', credit: 'İade Faturası', po: 'Satın Alma Siparişi' },
  billTo: 'Fatura edilen', preparedFor: 'Hazırlanan', vendor: 'Tedarikçi', from: 'Gönderen', number: 'Numara',
  issueDate: 'Düzenleme tarihi', dueDate: 'Son ödeme tarihi', validUntil: 'Geçerlilik tarihi', paymentDate: 'Ödeme tarihi', deliveryDate: 'Teslim tarihi',
  description: 'Açıklama', qty: 'Miktar', rate: 'Fiyat', hours: 'Saat', hourlyRate: 'Saatlik ücret', days: 'Gün', dayRate: 'Günlük ücret',
  unitPrice: 'Birim fiyat', amount: 'Tutar', subtotal: 'Ara toplam', discount: 'İndirim', tax: 'Vergi', shipping: 'Kargo',
  total: 'Toplam', amountPaid: 'Ödenen tutar', balanceDue: 'Kalan bakiye', totalCredit: 'Toplam iade',
  paymentDetails: 'Ödeme bilgileri', notes: 'Notlar', terms: 'Şartlar ve koşullar', taxId: 'Vergi No',
  paid: 'ÖDENDİ', accepted: 'KABUL EDİLDİ', signature: 'Yetkili imza', empty: 'Görmek için kalem ekleyin',
  payOnline: 'Çevrimiçi öde', scanToPay: 'Ödemek için tarayın', deposit: 'Gerekli ön ödeme',
}

const id: Strings = {
  docs: { invoice: 'Faktur', quote: 'Penawaran', estimate: 'Estimasi', proforma: 'Faktur Proforma', receipt: 'Kuitansi', credit: 'Nota Kredit', po: 'Pesanan Pembelian' },
  billTo: 'Ditagihkan kepada', preparedFor: 'Disiapkan untuk', vendor: 'Pemasok', from: 'Dari', number: 'Nomor',
  issueDate: 'Tanggal terbit', dueDate: 'Jatuh tempo', validUntil: 'Berlaku hingga', paymentDate: 'Tanggal pembayaran', deliveryDate: 'Tanggal pengiriman',
  description: 'Deskripsi', qty: 'Jml', rate: 'Harga', hours: 'Jam', hourlyRate: 'Tarif per jam', days: 'Hari', dayRate: 'Tarif harian',
  unitPrice: 'Harga satuan', amount: 'Jumlah', subtotal: 'Subtotal', discount: 'Diskon', tax: 'Pajak', shipping: 'Ongkos kirim',
  total: 'Total', amountPaid: 'Jumlah dibayar', balanceDue: 'Sisa tagihan', totalCredit: 'Total kredit',
  paymentDetails: 'Info pembayaran', notes: 'Catatan', terms: 'Syarat & ketentuan', taxId: 'NPWP',
  paid: 'LUNAS', accepted: 'DITERIMA', signature: 'Tanda tangan', empty: 'Tambahkan item untuk melihatnya di sini',
  payOnline: 'Bayar online', scanToPay: 'Pindai untuk membayar', deposit: 'Uang muka',
}

const ja: Strings = {
  docs: { invoice: '請求書', quote: '見積書', estimate: '概算見積書', proforma: 'プロフォーマ請求書', receipt: '領収書', credit: 'クレジットノート', po: '発注書' },
  billTo: '請求先', preparedFor: '宛先', vendor: '発注先', from: '発行者', number: '番号',
  issueDate: '発行日', dueDate: 'お支払期限', validUntil: '有効期限', paymentDate: 'お支払日', deliveryDate: '納期',
  description: '品目', qty: '数量', rate: '単価', hours: '時間', hourlyRate: '時間単価', days: '日数', dayRate: '日額',
  unitPrice: '単価', amount: '金額', subtotal: '小計', discount: '値引き', tax: '消費税', shipping: '送料',
  total: '合計', amountPaid: 'お支払済み', balanceDue: 'ご請求額', totalCredit: '返金額合計',
  paymentDetails: 'お振込先', notes: '備考', terms: '取引条件', taxId: '登録番号',
  paid: '支払済', accepted: '承認済', signature: '署名', empty: '品目を追加するとここに表示されます',
  payOnline: 'オンライン決済', scanToPay: 'スキャンしてお支払い', deposit: '前払い金',
}


const zh: Strings = {
  docs: { invoice: '发票', quote: '报价单', estimate: '估价单', proforma: '形式发票', receipt: '收据', credit: '贷项通知单', po: '采购订单' },
  billTo: '收票方', preparedFor: '致', vendor: '供应商', from: '开票方', number: '编号',
  issueDate: '开票日期', dueDate: '付款截止日期', validUntil: '有效期至', paymentDate: '付款日期', deliveryDate: '交货日期',
  description: '描述', qty: '数量', rate: '单价', hours: '小时', hourlyRate: '每小时费率', days: '天数', dayRate: '日费率',
  unitPrice: '单价', amount: '金额', subtotal: '小计', discount: '折扣', tax: '税', shipping: '运费',
  total: '合计', amountPaid: '已付金额', balanceDue: '应付余额', totalCredit: '贷项总额',
  paymentDetails: '付款信息', notes: '备注', terms: '条款与条件', taxId: '税号',
  paid: '已付款', accepted: '已接受', signature: '授权签名', empty: '添加项目后将显示在此处',
  payOnline: '在线支付', scanToPay: '扫码支付', deposit: '所需定金',
}

const ko: Strings = {
  docs: { invoice: '청구서', quote: '견적서', estimate: '개산 견적서', proforma: '견적 송장', receipt: '영수증', credit: '대변표', po: '구매 주문서' },
  billTo: '청구 대상', preparedFor: '수신', vendor: '공급업체', from: '발행인', number: '번호',
  issueDate: '발행일', dueDate: '지불 기한', validUntil: '유효 기간', paymentDate: '결제일', deliveryDate: '납품일',
  description: '내역', qty: '수량', rate: '단가', hours: '시간', hourlyRate: '시간당 요금', days: '일수', dayRate: '일당 요금',
  unitPrice: '단가', amount: '금액', subtotal: '소계', discount: '할인', tax: '세금', shipping: '배송비',
  total: '합계', amountPaid: '결제 금액', balanceDue: '미결제 잔액', totalCredit: '총 환급액',
  paymentDetails: '결제 정보', notes: '비고', terms: '이용 약관', taxId: '사업자등록번호',
  paid: '결제 완료', accepted: '승인됨', signature: '서명', empty: '항목을 추가하면 여기에 표시됩니다',
  payOnline: '온라인 결제', scanToPay: '스캔하여 결제', deposit: '선금',
}

const hi: Strings = {
  docs: { invoice: 'चालान', quote: 'कोटेशन', estimate: 'अनुमान', proforma: 'प्रोफ़ॉर्मा चालान', receipt: 'रसीद', credit: 'क्रेडिट नोट', po: 'क्रय आदेश' },
  billTo: 'बिल प्राप्तकर्ता', preparedFor: 'के लिए तैयार', vendor: 'विक्रेता', from: 'प्रेषक', number: 'संख्या',
  issueDate: 'जारी करने की तिथि', dueDate: 'देय तिथि', validUntil: 'तक मान्य', paymentDate: 'भुगतान तिथि', deliveryDate: 'डिलीवरी तिथि',
  description: 'विवरण', qty: 'मात्रा', rate: 'दर', hours: 'घंटे', hourlyRate: 'प्रति घंटा दर', days: 'दिन', dayRate: 'प्रति दिन दर',
  unitPrice: 'इकाई मूल्य', amount: 'राशि', subtotal: 'उप-योग', discount: 'छूट', tax: 'कर', shipping: 'शिपिंग',
  total: 'कुल', amountPaid: 'भुगतान की गई राशि', balanceDue: 'शेष देय राशि', totalCredit: 'कुल क्रेडिट',
  paymentDetails: 'भुगतान विवरण', notes: 'टिप्पणियाँ', terms: 'नियम और शर्तें', taxId: 'GSTIN',
  paid: 'भुगतान हो गया', accepted: 'स्वीकृत', signature: 'अधिकृत हस्ताक्षर', empty: 'यहाँ देखने के लिए आइटम जोड़ें',
  payOnline: 'ऑनलाइन भुगतान करें', scanToPay: 'भुगतान के लिए स्कैन करें', deposit: 'अग्रिम भुगतान',
}

const ru: Strings = {
  docs: { invoice: 'Счёт', quote: 'Коммерческое предложение', estimate: 'Смета', proforma: 'Счёт-проформа', receipt: 'Квитанция', credit: 'Кредит-нота', po: 'Заказ на покупку' },
  billTo: 'Плательщик', preparedFor: 'Для', vendor: 'Поставщик', from: 'Исполнитель', number: 'Номер',
  issueDate: 'Дата выставления', dueDate: 'Срок оплаты', validUntil: 'Действительно до', paymentDate: 'Дата оплаты', deliveryDate: 'Дата поставки',
  description: 'Описание', qty: 'Кол-во', rate: 'Цена', hours: 'Часы', hourlyRate: 'Ставка в час', days: 'Дни', dayRate: 'Ставка в день',
  unitPrice: 'Цена за ед.', amount: 'Сумма', subtotal: 'Промежуточный итог', discount: 'Скидка', tax: 'Налог', shipping: 'Доставка',
  total: 'Итого', amountPaid: 'Оплачено', balanceDue: 'К оплате', totalCredit: 'Сумма возврата',
  paymentDetails: 'Платёжные реквизиты', notes: 'Примечания', terms: 'Условия', taxId: 'ИНН',
  paid: 'ОПЛАЧЕНО', accepted: 'ПРИНЯТО', signature: 'Подпись', empty: 'Добавьте позиции, чтобы увидеть их здесь',
  payOnline: 'Оплатить онлайн', scanToPay: 'Сканируйте для оплаты', deposit: 'Предоплата',
}

const ALL: Record<LangId, Strings> = { en, es, fr, de, it, pt, nl, sv, pl, tr, id, ja, zh, ko, hi, ru }

export const strings = (lang: LangId | undefined) => ALL[lang ?? 'en'] ?? en

export function columnLabels(s: Strings, c: Columns | undefined): [string, string] {
  switch (c) {
    case 'hourly':
      return [s.hours, s.hourlyRate]
    case 'daily':
      return [s.days, s.dayRate]
    case 'products':
      return [s.qty, s.unitPrice]
    default:
      return [s.qty, s.rate]
  }
}

export const COLUMN_OPTIONS: { id: Columns; label: string }[] = [
  { id: 'standard', label: 'Qty × Rate' },
  { id: 'hourly', label: 'Hours × Hourly rate' },
  { id: 'daily', label: 'Days × Day rate' },
  { id: 'products', label: 'Qty × Unit price' },
]
